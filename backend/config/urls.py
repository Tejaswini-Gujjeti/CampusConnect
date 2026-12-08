
from django.contrib import admin
from django.urls import path, include


urlpatterns = [

    path('admin/', admin.site.urls),

    path('api/accounts/', include('accounts.urls')),

    path('api/listings/', include('listings.urls')),

    path('api/item-requests/', include('item_requests.urls')),

    path('api/chat/', include('chat.urls')),

]
