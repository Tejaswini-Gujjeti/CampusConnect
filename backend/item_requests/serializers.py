
from rest_framework import serializers

from .models import ItemRequest
from listings.models import Listing


class ItemRequestSerializer(serializers.ModelSerializer):

    requester_username = serializers.CharField(
        source='requester.username',
        read_only=True
    )

    listing_title = serializers.CharField(
        source='listing.title',
        read_only=True
    )

    owner_username = serializers.CharField(
        source='listing.owner.username',
        read_only=True
    )

    listing = serializers.PrimaryKeyRelatedField(
        queryset=Listing.objects.all()
    )

    class Meta:
        model = ItemRequest

        fields = [
            'id',
            'listing',
            'listing_title',
            'requester',
            'requester_username',
            'owner_username',
            'message',
            'status',
            'created_at',
            'updated_at'
        ]

        read_only_fields = [
            'id',
            'requester',
            'requester_username',
            'listing_title',
            'owner_username',
            'status',
            'created_at',
            'updated_at'
        ]

    def validate_listing(self, value):

        user = self.context['request'].user

        if value.owner == user:
            raise serializers.ValidationError(
                "You cannot request your own listing."
            )

        if not value.is_available:
            raise serializers.ValidationError(
                "This item is currently unavailable."
            )

        existing_request = ItemRequest.objects.filter(
            listing=value,
            requester=user,
            status__in=['PENDING', 'ACCEPTED', 'HANDED_OVER']
        ).exists()

        if existing_request:
            raise serializers.ValidationError(
                "You already have an active request for this item."
            )

        return value
