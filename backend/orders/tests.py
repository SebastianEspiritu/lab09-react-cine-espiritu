from decimal import Decimal

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken

from catalog.models import Category, Product

from .models import Order

URL = '/api/orders/'


class OrderApiTests(APITestCase):

    def setUp(self):
        users = get_user_model().objects
        self.ana = users.create_user('ana', password='x-test-only-1')
        self.luis = users.create_user('luis', password='x-test-only-2')
        snacks = Category.objects.create(name='Snacks', slug='snacks')
        self.popcorn = Product.objects.create(category=snacks, name='Large Popcorn', price=Decimal('18.50'), stock=10)
        self.shirt = Product.objects.create(category=snacks, name='T-Shirt', price=Decimal('45.00'), stock=1)
        self.login(self.ana)

    def login(self, user):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {AccessToken.for_user(user)}')

    def order(self, *lines):
        items = [{'product_id': product.id, 'quantity': quantity} for product, quantity in lines]
        return self.client.post(URL, {'items': items}, format='json')

    def test_orders_require_identity(self):
        self.client.credentials()
        self.assertEqual(self.client.get(URL).status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertEqual(self.order((self.popcorn, 1)).status_code, status.HTTP_401_UNAUTHORIZED)

    def test_server_calculates_total_and_subtracts_stock(self):
        response = self.client.post(URL, {'items': [
            {'product_id': self.popcorn.id, 'quantity': 2, 'price': '0.01'},  # a price sent by the client is ignored
        ]}, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'pending')
        self.assertEqual(response.data['total'], '37.00')
        self.assertEqual(response.data['items'][0]['unit_price'], '18.50')
        self.popcorn.refresh_from_db()
        self.assertEqual(self.popcorn.stock, 8)

    def test_manipulated_total_and_prices_are_ignored(self):
        # Lab 15, step 8: a client that sends its own total and prices.
        response = self.client.post(URL, {
            'total': '0.01',
            'status': 'paid',
            'items': [{'product_id': self.popcorn.id, 'quantity': 3, 'unit_price': '0.01', 'price': '0.01'}],
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        order = Order.objects.get(pk=response.data['id'])
        self.assertEqual(order.total, Decimal('55.50'))  # 3 × 18.50 from the database
        self.assertEqual(order.status, 'pending')
        self.assertEqual(order.items.get().unit_price, Decimal('18.50'))

    def test_unit_price_is_kept_when_the_product_price_changes(self):
        response = self.order((self.popcorn, 1))
        self.popcorn.price = Decimal('25.00')
        self.popcorn.save()
        order = self.client.get(f'{URL}{response.data["id"]}/')
        self.assertEqual(order.data['items'][0]['unit_price'], '18.50')
        self.assertEqual(order.data['total'], '18.50')

    def test_repeated_products_are_merged(self):
        response = self.order((self.popcorn, 1), (self.popcorn, 2))
        self.assertEqual(len(response.data['items']), 1)
        self.assertEqual(response.data['items'][0]['quantity'], 3)

    def test_last_unit_second_order_gets_409(self):
        first = self.order((self.shirt, 1))
        self.login(self.luis)
        second = self.order((self.shirt, 1))
        self.assertEqual(first.status_code, status.HTTP_201_CREATED)
        self.assertEqual(second.status_code, status.HTTP_409_CONFLICT)
        self.assertEqual(second.data['unavailable'], [
            {'product_id': self.shirt.id, 'name': 'T-Shirt', 'requested': 1, 'available': 0},
        ])
        self.shirt.refresh_from_db()
        self.assertEqual(self.shirt.stock, 0)
        self.assertEqual(Order.objects.count(), 1)

    def test_failed_order_rolls_back_every_line(self):
        response = self.order((self.popcorn, 2), (self.shirt, 5))
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.popcorn.refresh_from_db()
        self.assertEqual(self.popcorn.stock, 10)  # the popcorn line was undone too
        self.assertFalse(Order.objects.exists())

    def test_invalid_lines_return_400(self):
        self.assertEqual(self.client.post(URL, {'items': []}, format='json').status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(self.order((self.popcorn, 0)).status_code, status.HTTP_400_BAD_REQUEST)
        missing = self.client.post(URL, {'items': [{'product_id': 999, 'quantity': 1}]}, format='json')
        self.assertEqual(missing.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('999', str(missing.data))

    def test_each_user_only_sees_their_orders(self):
        mine = self.order((self.popcorn, 1)).data['id']
        self.login(self.luis)
        self.order((self.popcorn, 1))
        response = self.client.get(URL)
        self.assertEqual(len(response.data), 1)
        self.assertNotEqual(response.data[0]['id'], mine)
        self.assertEqual(self.client.get(f'{URL}{mine}/').status_code, status.HTTP_404_NOT_FOUND)

    def test_my_orders_list_uses_constant_queries(self):
        for _ in range(3):
            self.order((self.popcorn, 1))
        with self.assertNumQueries(3):  # user of the JWT, orders, lines with their products
            self.client.get(URL)
