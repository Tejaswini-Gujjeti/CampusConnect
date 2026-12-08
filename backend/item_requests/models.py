
from django.db import models
from django.contrib.auth.models import User
from django.db.models import Q

from listings.models import Listing


class ItemRequest(models.Model):

    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('ACCEPTED', 'Accepted'),
        ('REJECTED', 'Rejected'),
        ('CANCELLED', 'Cancelled'),
        ('HANDED_OVER', 'Handed Over'),
        ('RETURNED', 'Returned'),
    ]

    listing = models.ForeignKey(
        Listing,
        on_delete=models.CASCADE,
        related_name='item_requests'
    )

    requester = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_requests'
    )

    message = models.TextField(blank=True)

    status = models.CharField(
        max_length=15,
        choices=STATUS_CHOICES,
        default='PENDING'
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

        constraints = [
            models.UniqueConstraint(
                fields=['listing', 'requester'],
                condition=Q(
                    status__in=['PENDING', 'ACCEPTED', 'HANDED_OVER']
                ),
                name='unique_active_student_listing_request'
            )
        ]

    def __str__(self):
        return f"{self.requester.username} - {self.listing.title}"
