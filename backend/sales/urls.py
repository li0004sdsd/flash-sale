from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import FlashSaleViewSet, MyPurchasesView, ProductViewSet, PurchaseView

router = DefaultRouter()
router.register(r'products', ProductViewSet, basename='product')
router.register(r'sales', FlashSaleViewSet, basename='flashsale')

urlpatterns = [
    path('', include(router.urls)),
    path('purchases/', PurchaseView.as_view(), name='purchase'),
    path('my-purchases/', MyPurchasesView.as_view(), name='my-purchases'),
]
