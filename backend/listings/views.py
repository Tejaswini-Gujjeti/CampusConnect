
from django.db.models import Q
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.filters import SearchFilter
from django_filters.rest_framework import DjangoFilterBackend

from .models import Listing
from .serializers import ListingSerializer


class ListingListCreateView(generics.ListCreateAPIView):
    serializer_class = ListingSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [DjangoFilterBackend, SearchFilter]

    filterset_fields = [
        'category',
        'listing_type',
        'condition'
    ]

    search_fields = [
        'title',
        'description',
        'category'
    ]

    def get_queryset(self):
        return Listing.objects.filter(
            is_available=True
        ).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class MyListingsView(generics.ListAPIView):
    serializer_class = ListingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Listing.objects.filter(
            owner=self.request.user
        ).order_by('-created_at')


class ListingDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ListingSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if self.request.method in ['GET', 'HEAD', 'OPTIONS']:
            return Listing.objects.filter(
                Q(is_available=True) | Q(owner=user)
            )

        return Listing.objects.filter(owner=user)
