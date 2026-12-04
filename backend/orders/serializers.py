from collections import OrderedDict

from django.db import transaction
from django.db.models import F
from rest_framework import serializers

from catalog.models import Product

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    """A line as the client reads it: the product summary travels nested."""

    product = serializers.SerializerMethodField()
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'quantity', 'unit_price', 'subtotal']

    def get_product(self, item):
        request = self.context.get('request')
        image = item.product.image.url if item.product.image else None
        if image and request is not None:
            image = request.build_absolute_uri(image)
        return {'id': item.product_id, 'name': item.product.name, 'image': image}


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_label = serializers.CharField(source='get_status_display', read_only=True)
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ['id', 'created_at', 'status', 'status_label', 'total', 'item_count', 'items']
        read_only_fields = fields

    def get_item_count(self, order):
        return sum(item.quantity for item in order.items.all())


class OrderLineInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=99)


class OutOfStock(Exception):
    """Raised inside the transaction so every stock change is rolled back."""

    def __init__(self, unavailable):
        super().__init__('Not enough stock')
        self.unavailable = unavailable


class OrderCreateSerializer(serializers.Serializer):
    """
    The client only sends what it wants: [{"product_id", "quantity"}].
    Prices, total and stock are decided here, never by the browser.
    """

    items = OrderLineInputSerializer(many=True, allow_empty=False)

    def validate_items(self, lines):
        # Merge repeated products: two lines of the same product become one.
        merged = OrderedDict()
        for line in lines:
            merged[line['product_id']] = merged.get(line['product_id'], 0) + line['quantity']

        products = Product.objects.in_bulk(list(merged))
        missing = [product_id for product_id in merged if product_id not in products]
        if missing:
            raise serializers.ValidationError(f'These products do not exist: {", ".join(map(str, missing))}.')

        return [{'product': products[pid], 'quantity': quantity} for pid, quantity in merged.items()]

    def create(self, validated_data):
        user = self.context['request'].user
        lines = validated_data['items']

        with transaction.atomic():
            unavailable = []
            for line in lines:
                product = line['product']
                # Conditional UPDATE: the database only subtracts if enough stock is
                # left at this exact moment. Two orders racing for the last unit
                # can't both succeed, because the second one updates 0 rows.
                updated = Product.objects.filter(pk=product.pk, stock__gte=line['quantity']).update(
                    stock=F('stock') - line['quantity']
                )
                if not updated:
                    available = Product.objects.values_list('stock', flat=True).get(pk=product.pk)
                    unavailable.append({
                        'product_id': product.pk,
                        'name': product.name,
                        'requested': line['quantity'],
                        'available': available,
                    })
            if unavailable:
                raise OutOfStock(unavailable)  # rolls back the stock already subtracted

            order = Order.objects.create(user=user)
            items = [
                OrderItem(order=order, product=line['product'], quantity=line['quantity'], unit_price=line['product'].price)
                for line in lines
            ]
            OrderItem.objects.bulk_create(items)
            order.total = sum((item.subtotal for item in items), start=0)
            order.save(update_fields=['total'])

        return order
