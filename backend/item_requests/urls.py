
from django.urls import path

from .views import (
    CreateRequestView,
    SentRequestsView,
    ReceivedRequestsView,
    AcceptRequestView,
    RejectRequestView,
    CancelRequestView,
    HandoverRequestView,
    ReturnRequestView
)


urlpatterns = [

    path(
        '',
        CreateRequestView.as_view(),
        name='create-request'
    ),

    path(
        'sent/',
        SentRequestsView.as_view(),
        name='sent-requests'
    ),

    path(
        'received/',
        ReceivedRequestsView.as_view(),
        name='received-requests'
    ),

    path(
        '<int:pk>/accept/',
        AcceptRequestView.as_view(),
        name='accept-request'
    ),

    path(
        '<int:pk>/reject/',
        RejectRequestView.as_view(),
        name='reject-request'
    ),

    path(
        '<int:pk>/cancel/',
        CancelRequestView.as_view(),
        name='cancel-request'
    ),

    path(
        '<int:pk>/handover/',
        HandoverRequestView.as_view(),
        name='handover-request'
    ),

    path(
        '<int:pk>/return/',
        ReturnRequestView.as_view(),
        name='return-request'
    ),
]
