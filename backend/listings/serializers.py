
from rest_framework import serializers
from .models import Listing


class ListingSerializer(serializers.ModelSerializer):

    owner_username = serializers.CharField(
        source='owner.username',
        read_only=True
    )

    class Meta:
        model = Listing
        fields = [
            'id',
            'owner',
            'owner_username',
            'title',
            'description',
            'category',
            'listing_type',
            'condition',
            'price',
            'is_available',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'owner',
            'owner_username',
            'created_at',
            'updated_at'
        ]
