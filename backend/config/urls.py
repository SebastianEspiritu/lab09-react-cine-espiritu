"""URL configuration for the Cinema Espiritu API."""
import os

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from catalog.views import CategoryViewSet, ProductViewSet
from movies.views import MovieViewSet
from orders.views import OrderViewSet

# One router for the whole API, so /api/ lists every resource.
router = DefaultRouter()
router.register('movies', MovieViewSet, basename='movie')
router.register('categories', CategoryViewSet, basename='category')
router.register('products', ProductViewSet, basename='product')
router.register('orders', OrderViewSet, basename='order')

urlpatterns = [
    # Lab 15: the admin address can be changed per environment (less obvious target).
    path(os.environ.get('DJANGO_ADMIN_URL', 'admin/'), admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include(router.urls)),
]

if settings.DEBUG:
    # Product images uploaded from the admin or the React form.
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
