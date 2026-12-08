
from django.urls import path

from .views import (
    ListingListCreateView,
    ListingDetailView,
    MyListingsView
)

urlpatterns = [
    path('', ListingListCreateView.as_view()),
    path('mine/', MyListingsView.as_view()),
    path('<int:pk>/', ListingDetailView.as_view()),
]
