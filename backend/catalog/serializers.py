from django.conf import settings
from rest_framework import serializers

from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    """Category with how many products it has (annotated in the view)."""

    product_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'product_count']


class CategorySummarySerializer(serializers.ModelSerializer):
    """The part of the category that travels inside each product."""

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description']


class ProductSerializer(serializers.ModelSerializer):
    """
    Product with its category nested, so the catalog needs a single request.

    Reading: `category` is the nested object.
    Writing: the client sends `category_id` (the nested object is read-only).
    """

    category = CategorySummarySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(), source='category', write_only=True
    )
    is_available = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id',
            'name',
            'description',
            'price',
            'stock',
            'is_available',
            'image',
            'category',
            'category_id',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['created_at', 'updated_at']

    def validate_name(self, value):
        name = value.strip()
        if len(name) < 2:
            raise serializers.ValidationError('The name must have at least 2 characters.')
        return name

    def validate_image(self, image):
        # Lab 15: limit uploads (Pillow already rejects files that aren't images).
        limit_mb = settings.MAX_PRODUCT_IMAGE_MB
        if image and image.size > limit_mb * 1024 * 1024:
            raise serializers.ValidationError(f'The image must be {limit_mb} MB or smaller.')
        return image
