
from rest_framework import serializers

from .models import Conversation, Message


class MessageSerializer(serializers.ModelSerializer):

    sender_username = serializers.CharField(
        source='sender.username',
        read_only=True
    )

    class Meta:
        model = Message

        fields = [
            'id',
            'conversation',
            'sender',
            'sender_username',
            'body',
            'created_at',
            'is_read'
        ]

        read_only_fields = [
            'id',
            'conversation',
            'sender',
            'sender_username',
            'created_at',
            'is_read'
        ]

    def validate_body(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Message cannot be empty."
            )

        return value


class ConversationSerializer(serializers.ModelSerializer):

    listing_title = serializers.CharField(
        source='item_request.listing.title',
        read_only=True
    )

    item_request_id = serializers.IntegerField(
        source='item_request.id',
        read_only=True
    )

    other_student = serializers.SerializerMethodField()

    class Meta:
        model = Conversation

        fields = [
            'id',
            'item_request_id',
            'listing_title',
            'other_student',
            'created_at'
        ]

    def get_other_student(self, obj):

        user = self.context['request'].user

        item_request = obj.item_request
        owner = item_request.listing.owner
        requester = item_request.requester

        if user.id == owner.id:
            return requester.username

        return owner.username
