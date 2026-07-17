"""
Zanzibar Tourism Advertisement System - Data Models

CHOICE: We use Django's built-in User model + a UserProfile model with a
'role' field rather than creating a custom User from AbstractUser.

WHY: This is simpler for beginners because:
1. We don't need to set AUTH_USER_MODEL (which can cause migration issues
   if done wrong).
2. We can still add any extra fields to UserProfile later.
3. Django's auth, admin, and permissions work out of the box.
4. The UserProfile is linked via a OneToOneField, so we can access
   user.profile.role easily.
"""

from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


# ──────────────────────────────────────────────
# USER PROFILE
# ──────────────────────────────────────────────
class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('tourist', 'Tourist'),
        ('admin', 'Admin'),
    ]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='tourist')
    phone = models.CharField(max_length=20, blank=True, default='')
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, default='')

    def __str__(self):
        return f"{self.user.username} ({self.get_role_display()})"


# ──────────────────────────────────────────────
# PLACE  (tourist destination / attraction)
# ──────────────────────────────────────────────
class Place(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    location = models.CharField(max_length=255)
    image = models.ImageField(upload_to='places/', blank=True, default='')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


# ──────────────────────────────────────────────
# TOUR  (a bookable tour at a place)
# ──────────────────────────────────────────────
class Tour(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]

    place = models.ForeignKey(Place, on_delete=models.CASCADE, related_name='tours')
    title = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    duration_hours = models.PositiveIntegerField(help_text='Duration in hours')
    max_participants = models.PositiveIntegerField(default=10)
    image = models.ImageField(upload_to='tours/', blank=True, default='')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} @ {self.place.name}"


# ──────────────────────────────────────────────
# TOUR ADD-ON  (extra service attached to a tour)
# ──────────────────────────────────────────────
class TourAddon(models.Model):
    tour = models.ForeignKey(Tour, on_delete=models.CASCADE, related_name='addons')
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True, default='')
    price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return f"{self.name} ({self.tour.title})"


# ──────────────────────────────────────────────
# BOOKING  (a tourist's reservation for a tour)
# ──────────────────────────────────────────────
class Booking(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('cancelled', 'Cancelled'),
        ('completed', 'Completed'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='bookings')
    tour = models.ForeignKey(Tour, on_delete=models.CASCADE, related_name='bookings')
    booking_date = models.DateField(default=timezone.now)
    num_participants = models.PositiveIntegerField(default=1)
    pickup_time = models.TimeField(null=True, blank=True)
    total_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    addons = models.ManyToManyField(TourAddon, through='BookingAddon', blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Booking #{self.pk} - {self.user.username} for {self.tour.title}"


# ──────────────────────────────────────────────
# BOOKING ADD-ON  (M2M through table)
# ──────────────────────────────────────────────
class BookingAddon(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='booking_addons')
    addon = models.ForeignKey(TourAddon, on_delete=models.CASCADE, related_name='booking_addons')
    price = models.DecimalField(max_digits=10, decimal_places=2, help_text='Price at time of booking')

    def __str__(self):
        return f"{self.addon.name} for Booking #{self.booking.pk}"


# ──────────────────────────────────────────────
# CHAT MESSAGE  (simple messaging between users, per booking)
# ──────────────────────────────────────────────
class ChatMessage(models.Model):
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ['timestamp']

    def __str__(self):
        return f"Booking #{self.booking.pk} - {self.sender.username} ({self.timestamp:%Y-%m-%d %H:%M})"


# ──────────────────────────────────────────────
# BLOG POST  (tourism articles / news)
# ──────────────────────────────────────────────
class BlogPost(models.Model):
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('published', 'Published'),
    ]

    author = models.ForeignKey(User, on_delete=models.CASCADE, related_name='blog_posts')
    title = models.CharField(max_length=250)
    slug = models.SlugField(unique=True)
    content = models.TextField()
    image = models.ImageField(upload_to='blog/', blank=True, default='')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='draft')
    published_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-published_at', '-created_at']

    def __str__(self):
        return self.title
