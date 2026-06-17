from rest_framework import serializers

from .models import FlashSale, Product, Purchase


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ('id', 'name', 'description', 'original_price', 'image_url', 'created_at')


class FlashSaleSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), source='product', write_only=True
    )
    status = serializers.ReadOnlyField()
    sale_price = serializers.ReadOnlyField()
    sold_count = serializers.SerializerMethodField()

    class Meta:
        model = FlashSale
        fields = (
            'id', 'product', 'product_id', 'discount_percent',
            'start_time', 'end_time', 'stock_limit', 'stock_remaining',
            'status', 'sale_price', 'sold_count', 'created_at',
        )
        read_only_fields = ('stock_remaining', 'created_at')

    def get_sold_count(self, obj):
        return obj.stock_limit - obj.stock_remaining


class PurchaseSerializer(serializers.ModelSerializer):
    flash_sale_id = serializers.PrimaryKeyRelatedField(
        queryset=FlashSale.objects.all(), source='flash_sale', write_only=True
    )
    quantity = serializers.IntegerField(min_value=1, default=1)
    username = serializers.CharField(source='user.username', read_only=True)
    product_name = serializers.CharField(source='flash_sale.product.name', read_only=True)

    class Meta:
        model = Purchase
        fields = (
            'id', 'flash_sale_id', 'quantity', 'unit_price',
            'total_price', 'purchased_at', 'username', 'product_name',
        )
        read_only_fields = ('unit_price', 'total_price', 'purchased_at')
