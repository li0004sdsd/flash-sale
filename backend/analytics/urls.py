from django.urls import path

from .views import OverallAnalyticsView, SaleAnalyticsView

urlpatterns = [
    path('sales/<int:sale_id>/', SaleAnalyticsView.as_view(), name='sale-analytics'),
    path('overview/', OverallAnalyticsView.as_view(), name='overall-analytics'),
]
