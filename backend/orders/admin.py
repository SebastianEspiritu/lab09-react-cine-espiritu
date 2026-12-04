from django.contrib import admin

from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    """The order lines, shown as a block inside the order form."""

    model = OrderItem
    extra = 0
    fields = ('product', 'quantity', 'unit_price', 'subtotal')
    readonly_fields = ('subtotal',)
    autocomplete_fields = ('product',)

    @admin.display(description='Subtotal')
    def subtotal(self, item):
        return item.subtotal if item.pk else '—'


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'created_at', 'status', 'item_count', 'total')
    list_display_links = ('id', 'user')
    list_editable = ('status',)
    list_filter = ('status', 'created_at')
    search_fields = ('user__username', 'user__email', 'id')
    date_hierarchy = 'created_at'
    readonly_fields = ('created_at', 'total')
    fields = ('user', 'status', 'created_at', 'total')
    inlines = [OrderItemInline]
    list_select_related = ('user',)

    def get_queryset(self, request):
        return super().get_queryset(request).prefetch_related('items')

    @admin.display(description='Units')
    def item_count(self, order):
        return sum(item.quantity for item in order.items.all())
