from django.db.models import Prefetch
from rest_framework import mixins, status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Order, OrderItem
from .serializers import OrderCreateSerializer, OrderSerializer, OutOfStock


class OrderViewSet(mixins.CreateModelMixin, mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """
    GET  /api/orders/       → only the orders of the logged-in user ("my orders")
    GET  /api/orders/{id}/  → one of those orders (404 if it belongs to someone else)
    POST /api/orders/       → create an order from the cart lines
    IsAuthenticated protects the server: hiding a screen in React is not enough.
    """

    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer

    def get_queryset(self):
        items = Prefetch('items', queryset=OrderItem.objects.select_related('product'))
        return Order.objects.filter(user=self.request.user).prefetch_related(items)

    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        try:
            order = serializer.save()
        except OutOfStock as error:
            names = ', '.join(f'“{line["name"]}” (asked {line["requested"]}, left {line["available"]})' for line in error.unavailable)
            return Response(
                {'detail': f'Not enough stock for {names}.', 'unavailable': error.unavailable},
                status=status.HTTP_409_CONFLICT,
            )
        order = self.get_queryset().get(pk=order.pk)
        return Response(self.get_serializer(order).data, status=status.HTTP_201_CREATED)
