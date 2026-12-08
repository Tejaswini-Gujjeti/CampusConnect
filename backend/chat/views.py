
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from item_requests.models import ItemRequest

from .models import Conversation, Message
from .serializers import (
    ConversationSerializer,
    MessageSerializer
)


# Create a conversation and view all conversations
class ConversationListCreateView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        conversations = Conversation.objects.filter(
            item_request__requester=request.user
        ) | Conversation.objects.filter(
            item_request__listing__owner=request.user
        )

        conversations = conversations.select_related(
            'item_request',
            'item_request__listing',
            'item_request__requester',
            'item_request__listing__owner'
        ).order_by('-created_at')

        serializer = ConversationSerializer(
            conversations,
            many=True,
            context={'request': request}
        )

        return Response(serializer.data)

    def post(self, request):

        item_request_id = request.data.get('item_request_id')

        if not item_request_id:
            return Response(
                {"error": "item_request_id is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        item_request = get_object_or_404(
            ItemRequest.objects.select_related(
                'listing',
                'requester',
                'listing__owner'
            ),
            pk=item_request_id
        )

        is_participant = (
            item_request.requester_id == request.user.id
            or item_request.listing.owner_id == request.user.id
        )

        if not is_participant:
            return Response(
                {"error": "You cannot access this conversation."},
                status=status.HTTP_403_FORBIDDEN
            )

        if item_request.status not in [
            'ACCEPTED',
            'HANDED_OVER',
            'RETURNED'
        ]:
            return Response(
                {
                    "error": (
                        "Chat is available only after "
                        "the item request is accepted."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        conversation, created = Conversation.objects.get_or_create(
            item_request=item_request
        )

        serializer = ConversationSerializer(
            conversation,
            context={'request': request}
        )

        return Response(
            serializer.data,
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            )
        )


# View and send messages in a conversation
class ConversationMessagesView(APIView):

    permission_classes = [IsAuthenticated]

    def get_conversation(self, request, pk):

        conversation = get_object_or_404(
            Conversation.objects.select_related(
                'item_request',
                'item_request__listing',
                'item_request__requester'
            ),
            pk=pk
        )

        item_request = conversation.item_request

        is_participant = (
            item_request.requester_id == request.user.id
            or item_request.listing.owner_id == request.user.id
        )

        if not is_participant:
            return None

        return conversation

    def get(self, request, pk):

        conversation = self.get_conversation(request, pk)

        if conversation is None:
            return Response(
                {"error": "You cannot access this conversation."},
                status=status.HTTP_403_FORBIDDEN
            )

        messages = conversation.messages.select_related(
            'sender'
        ).all()

        serializer = MessageSerializer(
            messages,
            many=True
        )

        return Response(serializer.data)

    def post(self, request, pk):

        conversation = self.get_conversation(request, pk)

        if conversation is None:
            return Response(
                {"error": "You cannot access this conversation."},
                status=status.HTTP_403_FORBIDDEN
            )

        serializer = MessageSerializer(data=request.data)

        if serializer.is_valid():

            message = serializer.save(
                conversation=conversation,
                sender=request.user
            )

            return Response(
                MessageSerializer(message).data,
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )
