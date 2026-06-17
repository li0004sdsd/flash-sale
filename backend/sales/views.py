from django.db import transaction
from rest_framework import generics, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import FlashSale, Product, Purchase
from .serializers import FlashSaleSerializer, ProductSerializer, PurchaseSerializer


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().order_by('-created_at')
    serializer_class = ProductSerializer

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]


class FlashSaleViewSet(viewsets.ModelViewSet):
    queryset = FlashSale.objects.select_related('product').order_by('-created_at')
    serializer_class = FlashSaleSerializer

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(detail=False, methods=['get'], url_path='active')
    def active_sales(self, request):
        from django.utils import timezone
        now = timezone.now()
        qs = self.get_queryset().filter(start_time__lte=now, end_time__gte=now)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'], url_path='upcoming')
    def upcoming_sales(self, request):
        from django.utils import timezone
        now = timezone.now()
        qs = self.get_queryset().filter(start_time__gt=now)
        serializer = self.get_serializer(qs, many=True)
        return Response(serializer.data)


class PurchaseView(generics.CreateAPIView):
    serializer_class = PurchaseSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        flash_sale = serializer.validated_data['flash_sale']
        quantity = serializer.validated_data.get('quantity', 1)

        if flash_sale.status != FlashSale.STATUS_ACTIVE:
            return Response(
                {'detail': 'This sale is not currently active.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        with transaction.atomic():
            sale = FlashSale.objects.select_for_update().get(pk=flash_sale.pk)
            if sale.stock_remaining < quantity:
                return Response(
                    {'detail': 'Insufficient stock.'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            sale.stock_remaining -= quantity
            sale.save()

            unit_price = sale.sale_price
            purchase = Purchase.objects.create(
                flash_sale=sale,
                user=request.user,
                quantity=quantity,
                unit_price=unit_price,
                total_price=round(unit_price * quantity, 2),
            )

        output = PurchaseSerializer(purchase)
        return Response(output.data, status=status.HTTP_201_CREATED)


class MyPurchasesView(generics.ListAPIView):
    serializer_class = PurchaseSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return Purchase.objects.filter(user=self.request.user).select_related(
            'flash_sale__product', 'user'
        ).order_by('-purchased_at')
