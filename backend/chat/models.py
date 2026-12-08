
from django.db import models
from django.contrib.auth.models import User

from item_requests.models import ItemRequest


class Conversation(models.Model):

    item_request = models.OneToOneField(
        ItemRequest,
        on_delete=models.CASCADE,
        related_name='conversation'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Chat - Request {self.item_request.id}"


class Message(models.Model):

    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name='messages'
    )

    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='sent_messages'
    )

    body = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['created_at']

        indexes = [
            models.Index(
                fields=['conversation', 'created_at'],
                name='chat_conversation_time_idx'
            )
        ]

    def __str__(self):
        return f"{self.sender.username}: {self.body[:30]}"
