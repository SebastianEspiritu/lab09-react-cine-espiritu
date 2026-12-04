"""
Lab 15: who can do what, checked from outside (HTTP), resource by resource.
anonymous = no token · customer = token of a normal user · staff = token of is_staff.
"""
from decimal import Decimal

from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from rest_framework_simplejwt.tokens import AccessToken

from catalog.models import Category, Product
from movies.models import Movie


class PermissionMatrixTests(APITestCase):

    def setUp(self):
        users = get_user_model().objects
        self.customer = users.create_user('customer', password='x-test-only-1')
        self.staff = users.create_user('staff', password='x-test-only-2', is_staff=True)
        self.category = Category.objects.create(name='Snacks', slug='snacks')
        self.product = Product.objects.create(category=self.category, name='Popcorn', price=Decimal('10.00'), stock=5)
        self.movie = Movie.objects.create(name='Beyond Orion', score=80)

    def as_(self, who):
        if who == 'anonymous':
            self.client.credentials()
        else:
            user = self.customer if who == 'customer' else self.staff
            self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {AccessToken.for_user(user)}')

    def status_of(self, who, method, url, data=None):
        self.as_(who)
        return getattr(self.client, method)(url, data or {}, format='json').status_code

    def test_matrix(self):
        product_body = {'name': 'Nachos', 'price': '9.00', 'stock': 3, 'category_id': self.category.id}
        cases = [
            # (who, method, url, body, expected)
            ('anonymous', 'get', '/api/products/', None, 200),
            ('anonymous', 'get', f'/api/products/{self.product.id}/', None, 200),
            ('anonymous', 'get', '/api/categories/', None, 200),
            ('anonymous', 'get', '/api/movies/', None, 200),
            ('anonymous', 'post', '/api/products/', product_body, 401),
            ('customer', 'post', '/api/products/', product_body, 403),
            ('customer', 'patch', f'/api/products/{self.product.id}/', {'price': '0.50'}, 403),
            ('customer', 'delete', f'/api/products/{self.product.id}/', None, 403),
            ('customer', 'post', '/api/categories/', {'name': 'X', 'slug': 'x'}, 403),
            ('customer', 'delete', f'/api/movies/{self.movie.id}/', None, 403),
            ('anonymous', 'delete', f'/api/movies/{self.movie.id}/', None, 401),
            ('staff', 'post', '/api/products/', product_body, 201),
            ('staff', 'patch', f'/api/products/{self.product.id}/', {'price': '11.00'}, 200),
            ('anonymous', 'get', '/api/orders/', None, 401),
            ('anonymous', 'post', '/api/orders/', {'items': [{'product_id': self.product.id, 'quantity': 1}]}, 401),
            ('customer', 'get', '/api/orders/', None, 200),
            ('customer', 'post', '/api/orders/', {'items': [{'product_id': self.product.id, 'quantity': 1}]}, 201),
            ('anonymous', 'get', '/api/auth/me/', None, 401),
            ('customer', 'get', '/api/auth/me/', None, 200),
        ]
        for who, method, url, body, expected in cases:
            with self.subTest(who=who, method=method.upper(), url=url):
                self.assertEqual(self.status_of(who, method, url, body), expected)

    def test_orders_cannot_be_changed_or_deleted_through_the_api(self):
        self.as_('customer')
        order_id = self.client.post('/api/orders/', {'items': [{'product_id': self.product.id, 'quantity': 1}]}, format='json').data['id']
        self.assertEqual(self.client.patch(f'/api/orders/{order_id}/', {'status': 'paid'}, format='json').status_code, 405)
        self.assertEqual(self.client.delete(f'/api/orders/{order_id}/').status_code, 405)
