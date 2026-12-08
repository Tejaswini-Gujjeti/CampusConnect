
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .models import ItemRequest
from .serializers import ItemRequestSerializer
from listings.models import Listing


# Create a new item request
class CreateRequestView(generics.CreateAPIView):

    serializer_class = ItemRequestSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user)


# View requests sent by the logged-in student
class SentRequestsView(generics.ListAPIView):

    serializer_class = ItemRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ItemRequest.objects.filter(
            requester=self.request.user
        ).select_related(
            'listing', 'requester', 'listing__owner'
        )


# View requests received by the listing owner
class ReceivedRequestsView(generics.ListAPIView):

    serializer_class = ItemRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ItemRequest.objects.filter(
            listing__owner=self.request.user
        ).select_related(
            'listing', 'requester', 'listing__owner'
        )


# Accept a request
class AcceptRequestView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        with transaction.atomic():

            item_request = get_object_or_404(
                ItemRequest.objects.select_for_update().select_related('listing'),
                pk=pk
            )

            if item_request.listing.owner_id != request.user.id:
                return Response(
                    {"error": "You are not the owner of this item."},
                    status=status.HTTP_403_FORBIDDEN
                )

            if item_request.status != 'PENDING':
                return Response(
                    {"error": "Only pending requests can be accepted."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            listing = Listing.objects.select_for_update().get(
                pk=item_request.listing_id
            )

            if not listing.is_available:
                return Response(
                    {"error": "This item is no longer available."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            listing.is_available = False
            listing.save(update_fields=['is_available'])

            item_request.status = 'ACCEPTED'
            item_request.save(update_fields=['status', 'updated_at'])

        return Response(
            ItemRequestSerializer(item_request).data,
            status=status.HTTP_200_OK
        )


# Reject a request
class RejectRequestView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        with transaction.atomic():

            item_request = get_object_or_404(
                ItemRequest.objects.select_for_update().select_related('listing'),
                pk=pk
            )

            if item_request.listing.owner_id != request.user.id:
                return Response(
                    {"error": "You are not the owner of this item."},
                    status=status.HTTP_403_FORBIDDEN
                )

            if item_request.status != 'PENDING':
                return Response(
                    {"error": "Only pending requests can be rejected."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            item_request.status = 'REJECTED'
            item_request.save(update_fields=['status', 'updated_at'])

        return Response(
            ItemRequestSerializer(item_request).data,
            status=status.HTTP_200_OK
        )


# Cancel a request
class CancelRequestView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        with transaction.atomic():

            item_request = get_object_or_404(
                ItemRequest.objects.select_for_update(),
                pk=pk
            )

            if item_request.requester_id != request.user.id:
                return Response(
                    {"error": "You cannot cancel another student's request."},
                    status=status.HTTP_403_FORBIDDEN
                )

            if item_request.status != 'PENDING':
                return Response(
                    {"error": "Only pending requests can be cancelled."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            item_request.status = 'CANCELLED'
            item_request.save(update_fields=['status', 'updated_at'])

        return Response(
            ItemRequestSerializer(item_request).data,
            status=status.HTTP_200_OK
        )


# Mark item as handed over
class HandoverRequestView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        with transaction.atomic():

            item_request = get_object_or_404(
                ItemRequest.objects.select_for_update().select_related('listing'),
                pk=pk
            )

            if item_request.listing.owner_id != request.user.id:
                return Response(
                    {"error": "Only the item owner can confirm handover."},
                    status=status.HTTP_403_FORBIDDEN
                )

            if item_request.status != 'ACCEPTED':
                return Response(
                    {"error": "Only accepted requests can be handed over."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            item_request.status = 'HANDED_OVER'
            item_request.save(update_fields=['status', 'updated_at'])

        return Response(
            ItemRequestSerializer(item_request).data,
            status=status.HTTP_200_OK
        )


# Mark borrowed item as returned
class ReturnRequestView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, pk):

        with transaction.atomic():

            item_request = get_object_or_404(
                ItemRequest.objects.select_for_update().select_related('listing'),
                pk=pk
            )

            if item_request.listing.owner_id != request.user.id:
                return Response(
                    {"error": "Only the item owner can confirm the return."},
                    status=status.HTTP_403_FORBIDDEN
                )

            if item_request.listing.listing_type != 'BORROW':
                return Response(
                    {"error": "Only borrowed items can be marked as returned."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if item_request.status != 'HANDED_OVER':
                return Response(
                    {"error": "The item must be handed over before it can be returned."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            listing = Listing.objects.select_for_update().get(
                pk=item_request.listing_id
            )

            item_request.status = 'RETURNED'
            item_request.save(update_fields=['status', 'updated_at'])

            listing.is_available = True
            listing.save(update_fields=['is_available'])

        return Response(
            ItemRequestSerializer(item_request).data,
            status=status.HTTP_200_OK
        )
