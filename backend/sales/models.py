from django.contrib.auth.models import User
from django.db import models
from django.utils import timezone


class Product(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    original_price = models.DecimalField(max_digits=10, decimal_places=2)
    image_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name


class FlashSale(models.Model):
    STATUS_UPCOMING = 'upcoming'
    STATUS_ACTIVE = 'active'
    STATUS_ENDED = 'ended'

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='flash_sales')
    discount_percent = models.DecimalField(max_digits=5, decimal_places=2)
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    stock_limit = models.PositiveIntegerField()
    stock_remaining = models.PositiveIntegerField()
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='created_sales')
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.pk:
            self.stock_remaining = self.stock_limit
        super().save(*args, **kwargs)

    @property
    def status(self):
        now = timezone.now()
        if now < self.start_time:
            return self.STATUS_UPCOMING
        if now > self.end_time:
            return self.STATUS_ENDED
        return self.STATUS_ACTIVE

    @property
    def sale_price(self):
        discount = self.discount_percent / 100
        return round(float(self.product.original_price) * (1 - float(discount)), 2)

    def __str__(self):
        return f"{self.product.name} - {self.discount_percent}% off"


class Purchase(models.Model):
    flash_sale = models.ForeignKey(FlashSale, on_delete=models.CASCADE, related_name='purchases')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='purchases')
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)
    purchased_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.flash_sale} x{self.quantity}"
