from django.contrib.auth.models import User
from django.db.models import Q, Count, Max
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Place, Tour, TourAddon, Booking, BookingAddon, ChatMessage, BlogPost
from .serializers import (
    RegisterSerializer, UserSerializer, LoginSerializer,
    PlaceListSerializer, PlaceDetailSerializer, PlaceCreateUpdateSerializer,
    TourListSerializer, TourDetailSerializer, TourCreateUpdateSerializer,
    TourAddonSerializer, TourAddonCreateSerializer,
    BookingCreateSerializer, BookingListSerializer, BookingDetailSerializer,
    BookingStatusUpdateSerializer,
    ChatMessageSerializer, ChatMessageCreateSerializer, ChatInboxItemSerializer,
    BlogPostListSerializer, BlogPostDetailSerializer, BlogPostCreateUpdateSerializer,
)
from .permissions import IsAdminRole, IsTouristRole


class RegisterView(generics.CreateAPIView):
    """
    POST /api/auth/register/
    Creates a new tourist account. Role is always 'tourist'.
    Admin accounts must be created via Django Admin.
    """
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
        }, status=status.HTTP_201_CREATED)


class CustomTokenObtainPairView(TokenObtainPairView):
    """
    POST /api/auth/login/
    Returns access + refresh tokens plus user info.
    """
    serializer_class = LoginSerializer

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        username = serializer.validated_data['username']
        password = serializer.validated_data['password']

        from django.contrib.auth import authenticate
        user = authenticate(username=username, password=password)

        if user is None:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            },
        })


class MeView(generics.RetrieveAPIView):
    """
    GET /api/auth/me/
    Returns the current logged-in user's info (requires valid token).
    """
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


# ──────────────────────────────────────────────
# PLACE VIEWS
# ──────────────────────────────────────────────
class PlaceListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/places/      → Public list of all active places
    POST /api/places/      → Admin only: create a new place
    """
    def get_queryset(self):
        return Place.objects.filter(is_active=True)

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return PlaceCreateUpdateSerializer
        return PlaceListSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsAdminRole()]


class PlaceDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/places/<id>/  → Public: place detail with nested tours
    PUT    /api/places/<id>/  → Admin only
    DELETE /api/places/<id>/  → Admin only
    """
    queryset = Place.objects.all()

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return PlaceCreateUpdateSerializer
        return PlaceDetailSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsAdminRole()]


# ──────────────────────────────────────────────
# TOUR VIEWS
# ──────────────────────────────────────────────
class TourListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/tours/           → Public list of all active tours
    GET  /api/tours/?place=<id> → Filter tours by place
    POST /api/tours/           → Admin only: create a new tour
    """
    def get_queryset(self):
        queryset = Tour.objects.filter(status='active')
        place_id = self.request.query_params.get('place')
        if place_id:
            queryset = queryset.filter(place_id=place_id)
        return queryset

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return TourCreateUpdateSerializer
        return TourListSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsAdminRole()]


class TourDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/tours/<id>/  → Public: tour detail with nested Place & Addons
    PUT    /api/tours/<id>/  → Admin only
    DELETE /api/tours/<id>/  → Admin only
    """
    queryset = Tour.objects.all()

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return TourCreateUpdateSerializer
        return TourDetailSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsAdminRole()]


# ──────────────────────────────────────────────
# TOUR ADDON VIEWS
# ──────────────────────────────────────────────
class TourAddonListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/tours/<tour_id>/addons/  → Public list addons for a tour
    POST /api/tours/<tour_id>/addons/  → Admin only: add an addon
    """
    def get_queryset(self):
        return TourAddon.objects.filter(tour_id=self.kwargs['tour_pk'])

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return TourAddonCreateSerializer
        return TourAddonSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsAdminRole()]

    def perform_create(self, serializer):
        serializer.save(tour_id=self.kwargs['tour_pk'])


class TourAddonDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/tours/<tour_id>/addons/<id>/  → Public
    PUT    /api/tours/<tour_id>/addons/<id>/  → Admin only
    DELETE /api/tours/<tour_id>/addons/<id>/  → Admin only
    """
    serializer_class = TourAddonSerializer

    def get_queryset(self):
        return TourAddon.objects.filter(tour_id=self.kwargs['tour_pk'])

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsAdminRole()]


# ──────────────────────────────────────────────
# BOOKING VIEWS
# ──────────────────────────────────────────────
class BookingCreateView(generics.CreateAPIView):
    """
    POST /api/bookings/
    Tourist only: create a new booking.
    Automatically sets user = request.user, status = 'pending'.
    Calculates total_price from tour + addon prices.
    """
    serializer_class = BookingCreateSerializer
    permission_classes = [permissions.IsAuthenticated, IsTouristRole]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = serializer.save()
        return Response(
            BookingDetailSerializer(booking).data,
            status=status.HTTP_201_CREATED,
        )


class MyBookingsView(generics.ListAPIView):
    """
    GET /api/bookings/my/
    Tourist only: list current user's bookings with nested tour & addon details.
    """
    serializer_class = BookingListSerializer
    permission_classes = [permissions.IsAuthenticated, IsTouristRole]

    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)


class AdminBookingListView(generics.ListAPIView):
    """
    GET /api/bookings/
    Admin only: list ALL bookings with tourist info, tour info, addons.
    Supports ?status= filter.
    """
    serializer_class = BookingDetailSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminRole]

    def get_queryset(self):
        queryset = Booking.objects.all()
        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        return queryset


class AdminBookingStatusUpdateView(generics.UpdateAPIView):
    """
    PATCH /api/bookings/<id>/status/
    Admin only: update the status of a booking.
    """
    serializer_class = BookingStatusUpdateSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminRole]
    queryset = Booking.objects.all()

    def partial_update(self, request, *args, **kwargs):
        booking = self.get_object()
        serializer = self.get_serializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        booking.status = serializer.validated_data['status']
        booking.save()
        return Response(BookingDetailSerializer(booking).data)


# ──────────────────────────────────────────────
# CHAT VIEWS
# ──────────────────────────────────────────────
class ChatMessageListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/chat/<booking_id>/messages/  → list all messages (oldest first)
    POST /api/chat/<booking_id>/messages/  → send a message

    Access: tourist who owns the booking, OR any admin.
    GET marks messages sent by the other party as read.
    """
    serializer_class = ChatMessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def _check_access(self, user, booking):
        """Allow if user is admin OR user owns the booking."""
        if hasattr(user, 'profile') and user.profile.role == 'admin':
            return True
        return booking.user == user

    def get_queryset(self):
        booking = generics.get_object_or_404(Booking, pk=self.kwargs['booking_pk'])
        if not self._check_access(self.request.user, booking):
            return ChatMessage.objects.none()
        return ChatMessage.objects.filter(booking=booking)

    def list(self, request, *args, **kwargs):
        booking = generics.get_object_or_404(Booking, pk=self.kwargs['booking_pk'])
        if not self._check_access(request.user, booking):
            return Response(
                {'detail': 'You do not have access to this conversation.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Mark unread messages sent by the other party as read
        if hasattr(request.user, 'profile') and request.user.profile.role == 'admin':
            # Admin reading: mark tourist messages as read
            ChatMessage.objects.filter(
                booking=booking, is_read=False
            ).exclude(sender=request.user).update(is_read=True)
        else:
            # Tourist reading: mark admin messages as read
            ChatMessage.objects.filter(
                booking=booking, is_read=False
            ).exclude(sender=request.user).update(is_read=True)

        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        booking = generics.get_object_or_404(Booking, pk=self.kwargs['booking_pk'])
        if not self._check_access(request.user, booking):
            return Response(
                {'detail': 'You do not have access to this conversation.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ChatMessageCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        message = ChatMessage.objects.create(
            booking=booking,
            sender=request.user,
            message=serializer.validated_data['message'],
        )

        return Response(
            ChatMessageSerializer(message).data,
            status=status.HTTP_201_CREATED,
        )


class ChatInboxView(generics.ListAPIView):
    """
    GET /api/chat/inbox/
    Admin only: list bookings with unread message counts and last message preview.
    """
    serializer_class = ChatInboxItemSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminRole]

    def get_queryset(self):
        return Booking.objects.filter(
            messages__isnull=False
        ).distinct().order_by('-created_at')


# ──────────────────────────────────────────────
# BLOG POST VIEWS
# ──────────────────────────────────────────────
class BlogPostListCreateView(generics.ListCreateAPIView):
    """
    GET  /api/blog/  → Public list of published posts; supports ?search=
    POST /api/blog/  → Admin only: create a new post
    """
    def get_queryset(self):
        qs = BlogPost.objects.filter(status='published')
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(title__icontains=search) | Q(content__icontains=search))
        return qs

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return BlogPostCreateUpdateSerializer
        return BlogPostListSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsAdminRole()]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class BlogPostDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/blog/<id>/  → Public: published post detail
    PUT    /api/blog/<id>/  → Admin only
    PATCH  /api/blog/<id>/  → Admin only
    DELETE /api/blog/<id>/  → Admin only
    """
    queryset = BlogPost.objects.all()

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return BlogPostCreateUpdateSerializer
        return BlogPostDetailSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated(), IsAdminRole()]

    def get_object(self):
        obj = generics.get_object_or_404(BlogPost, pk=self.kwargs['pk'])
        if self.request.method == 'GET' and obj.status != 'published':
            from rest_framework.exceptions import NotFound
            raise NotFound
        return obj
