"""
URL configuration for zanzibar_system project.
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from core.views import (
    PlaceListCreateView, PlaceDetailView,
    TourListCreateView, TourDetailView,
    TourAddonListCreateView, TourAddonDetailView,
    BookingCreateView, MyBookingsView,
    AdminBookingListView, AdminBookingStatusUpdateView,
    ChatMessageListCreateView, ChatInboxView,
    BlogPostListCreateView, BlogPostDetailView,
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # Auth
    path('api/auth/', include('core.urls')),

    # Places
    path('api/places/', PlaceListCreateView.as_view(), name='place-list-create'),
    path('api/places/<int:pk>/', PlaceDetailView.as_view(), name='place-detail'),

    # Tours
    path('api/tours/', TourListCreateView.as_view(), name='tour-list-create'),
    path('api/tours/<int:pk>/', TourDetailView.as_view(), name='tour-detail'),

    # Tour Addons (nested under tours)
    path('api/tours/<int:tour_pk>/addons/', TourAddonListCreateView.as_view(), name='touraddon-list-create'),
    path('api/tours/<int:tour_pk>/addons/<int:pk>/', TourAddonDetailView.as_view(), name='touraddon-detail'),

    # Bookings
    path('api/bookings/', AdminBookingListView.as_view(), name='admin-booking-list'),
    path('api/bookings/my/', MyBookingsView.as_view(), name='my-bookings'),
    path('api/bookings/create/', BookingCreateView.as_view(), name='booking-create'),
    path('api/bookings/<int:pk>/status/', AdminBookingStatusUpdateView.as_view(), name='admin-booking-status'),

    # Chat
    path('api/chat/inbox/', ChatInboxView.as_view(), name='chat-inbox'),
    path('api/chat/<int:booking_pk>/messages/', ChatMessageListCreateView.as_view(), name='chat-messages'),

    # Blog
    path('api/blog/', BlogPostListCreateView.as_view(), name='blog-list-create'),
    path('api/blog/<int:pk>/', BlogPostDetailView.as_view(), name='blog-detail'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
