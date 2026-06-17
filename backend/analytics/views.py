from collections import defaultdict

from django.db.models import Count, Sum
from django.db.models.functions import TruncHour
from django.utils import timezone
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from sales.models import FlashSale, Purchase


class SaleAnalyticsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, sale_id):
        try:
            sale = FlashSale.objects.select_related('product').get(pk=sale_id)
        except FlashSale.DoesNotExist:
            return Response({'detail': 'Not found.'}, status=404)

        purchases = Purchase.objects.filter(flash_sale=sale)

        total_sold = sale.stock_limit - sale.stock_remaining
        sell_through_rate = round((total_sold / sale.stock_limit) * 100, 2) if sale.stock_limit > 0 else 0

        revenue_data = purchases.aggregate(
            total_revenue=Sum('total_price'),
            total_orders=Count('id'),
        )
        total_revenue = float(revenue_data['total_revenue'] or 0)
        total_orders = revenue_data['total_orders'] or 0

        hourly_qs = (
            purchases
            .annotate(hour=TruncHour('purchased_at'))
            .values('hour')
            .annotate(count=Count('id'), revenue=Sum('total_price'))
            .order_by('hour')
        )

        peak_hour = None
        peak_count = 0
        hourly_data = []
        for row in hourly_qs:
            count = row['count']
            rev = float(row['revenue'] or 0)
            hourly_data.append({
                'hour': row['hour'].strftime('%Y-%m-%d %H:00') if row['hour'] else None,
                'orders': count,
                'revenue': rev,
            })
            if count > peak_count:
                peak_count = count
                peak_hour = row['hour'].strftime('%Y-%m-%d %H:00') if row['hour'] else None

        sale_duration_hours = max(
            (sale.end_time - sale.start_time).total_seconds() / 3600, 1
        )
        inventory_velocity = round(total_sold / sale_duration_hours, 2)

        return Response({
            'sale_id': sale.pk,
            'product_name': sale.product.name,
            'status': sale.status,
            'stock_limit': sale.stock_limit,
            'stock_remaining': sale.stock_remaining,
            'total_sold': total_sold,
            'sell_through_rate': sell_through_rate,
            'total_revenue': total_revenue,
            'total_orders': total_orders,
            'peak_purchase_hour': peak_hour,
            'inventory_velocity': inventory_velocity,
            'hourly_breakdown': hourly_data,
        })


class OverallAnalyticsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        sales = FlashSale.objects.select_related('product').all()
        result = []
        for sale in sales:
            total_sold = sale.stock_limit - sale.stock_remaining
            sell_through = round((total_sold / sale.stock_limit) * 100, 2) if sale.stock_limit > 0 else 0
            revenue = Purchase.objects.filter(flash_sale=sale).aggregate(
                total=Sum('total_price')
            )['total'] or 0
            result.append({
                'sale_id': sale.pk,
                'product_name': sale.product.name,
                'status': sale.status,
                'sell_through_rate': sell_through,
                'total_sold': total_sold,
                'stock_limit': sale.stock_limit,
                'total_revenue': float(revenue),
                'discount_percent': float(sale.discount_percent),
            })
        return Response(result)
