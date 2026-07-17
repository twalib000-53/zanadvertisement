from django.contrib import admin
from .models import (
    UserProfile,
    Place,
    Tour,
    TourAddon,
    Booking,
    BookingAddon,
    ChatMessage,
    BlogPost,
)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'phone')
    list_filter = ('role',)
    search_fields = ('user__username', 'user__email', 'phone')


@admin.register(Place)
class PlaceAdmin(admin.ModelAdmin):
    list_display = ('name', 'location', 'is_active', 'created_at')
    list_filter = ('is_active',)
    search_fields = ('name', 'location')


@admin.register(Tour)
class TourAdmin(admin.ModelAdmin):
    list_display = ('title', 'place', 'price', 'duration_hours', 'status', 'created_at')
    list_filter = ('status', 'place')
    search_fields = ('title', 'place__name')


@admin.register(TourAddon)
class TourAddonAdmin(admin.ModelAdmin):
    list_display = ('name', 'tour', 'price')
    list_filter = ('tour',)
    search_fields = ('name',)


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('pk', 'user', 'tour', 'booking_date', 'num_participants', 'total_price', 'status', 'created_at')
    list_filter = ('status', 'booking_date')
    search_fields = ('user__username', 'tour__title')


@admin.register(BookingAddon)
class BookingAddonAdmin(admin.ModelAdmin):
    list_display = ('booking', 'addon', 'price')
    list_filter = ('addon',)
    search_fields = ('booking__user__username', 'addon__name')


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ('booking', 'sender', 'message', 'timestamp', 'is_read')
    list_filter = ('is_read',)
    search_fields = ('sender__username', 'message')


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'status', 'published_at', 'created_at')
    list_filter = ('status',)
    search_fields = ('title', 'author__username', 'slug')
    prepopulated_fields = {'slug': ('title',)}
