
from django.db import models
from django.contrib.auth.models import User


class Listing(models.Model):

    LISTING_TYPES = [
        ('BORROW', 'Borrow'),
        ('SELL', 'Sell'),
        ('DONATE', 'Donate'),
    ]

    ITEM_CONDITIONS = [
        ('NEW', 'New'),
        ('LIKE_NEW', 'Like New'),
        ('GOOD', 'Good'),
        ('FAIR', 'Fair'),
    ]

    owner = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='listings'
    )

    title = models.CharField(max_length=150)
    description = models.TextField()
    category = models.CharField(max_length=100)

    listing_type = models.CharField(
        max_length=10,
        choices=LISTING_TYPES
    )

    condition = models.CharField(
        max_length=10,
        choices=ITEM_CONDITIONS
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    is_available = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title
