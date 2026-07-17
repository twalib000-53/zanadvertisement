from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.utils import timezone
from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import UserProfile, Place, Tour, TourAddon, Booking, BookingAddon, ChatMessage, BlogPost


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        validators=[validate_password],
        style={'input_type': 'password'},
    )
    password2 = serializers.CharField(
        write_only=True,
        style={'input_type': 'password'},
        label='Confirm password',
    )

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'first_name', 'last_name']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        UserProfile.objects.create(user=user, role='tourist')
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['role', 'phone', 'profile_picture']


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name', 'profile']


# ──────────────────────────────────────────────
# PLACE SERIALIZERS
# ──────────────────────────────────────────────
class PlaceListSerializer(serializers.ModelSerializer):
    tour_count = serializers.SerializerMethodField()

    class Meta:
        model = Place
        fields = ['id', 'name', 'description', 'location', 'image', 'is_active', 'created_at', 'tour_count']

    def get_tour_count(self, obj):
        return obj.tours.count()


class PlaceDetailSerializer(serializers.ModelSerializer):
    tours = serializers.SerializerMethodField()

    class Meta:
        model = Place
        fields = ['id', 'name', 'description', 'location', 'image', 'is_active', 'created_at', 'tours']

    def get_tours(self, obj):
        return PlaceListTourSerializer(obj.tours.all(), many=True).data


class PlaceCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Place
        fields = ['name', 'description', 'location', 'image', 'is_active']


# ──────────────────────────────────────────────
# TOUR ADDON SERIALIZER
# ──────────────────────────────────────────────
class TourAddonSerializer(serializers.ModelSerializer):
    class Meta:
        model = TourAddon
        fields = ['id', 'name', 'description', 'price']


class TourAddonCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = TourAddon
        fields = ['id', 'name', 'description', 'price']


# ──────────────────────────────────────────────
# TOUR SERIALIZERS
# ──────────────────────────────────────────────
class PlaceListTourSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tour
        fields = ['id', 'title', 'price', 'status']


class TourListSerializer(serializers.ModelSerializer):
    place_name = serializers.CharField(source='place.name', read_only=True)
    addon_count = serializers.SerializerMethodField()

    class Meta:
        model = Tour
        fields = ['id', 'title', 'place', 'place_name', 'description', 'price', 'duration_hours',
                  'max_participants', 'image', 'status', 'created_at', 'addon_count']

    def get_addon_count(self, obj):
        return obj.addons.count()


class TourDetailSerializer(serializers.ModelSerializer):
    place = PlaceListSerializer(read_only=True)
    place_id = serializers.PrimaryKeyRelatedField(
        queryset=Place.objects.all(), source='place', write_only=True
    )
    addons = TourAddonSerializer(many=True, read_only=True)

    class Meta:
        model = Tour
        fields = ['id', 'title', 'description', 'price', 'duration_hours',
                  'max_participants', 'image', 'status', 'created_at',
                  'place', 'place_id', 'addons']


class TourCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tour
        fields = ['place', 'title', 'description', 'price', 'duration_hours',
                  'max_participants', 'image', 'status']


# ──────────────────────────────────────────────
# BOOKING SERIALIZERS
# ──────────────────────────────────────────────
class BookingAddonReadSerializer(serializers.ModelSerializer):
    addon = TourAddonSerializer(read_only=True)

    class Meta:
        model = BookingAddon
        fields = ['id', 'addon', 'price']


class BookingListSerializer(serializers.ModelSerializer):
    tour_title = serializers.CharField(source='tour.title', read_only=True)
    tour_price = serializers.DecimalField(source='tour.price', max_digits=10, decimal_places=2, read_only=True)
    place_name = serializers.CharField(source='tour.place.name', read_only=True)
    addons = BookingAddonReadSerializer(many=True, read_only=True)

    class Meta:
        model = Booking
        fields = ['id', 'tour', 'tour_title', 'tour_price', 'place_name',
                  'booking_date', 'num_participants', 'pickup_time',
                  'total_price', 'status', 'addons', 'created_at']


class BookingDetailSerializer(serializers.ModelSerializer):
    tour = TourDetailSerializer(read_only=True)
    addons = BookingAddonReadSerializer(many=True, read_only=True)
    user = UserSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = ['id', 'user', 'tour', 'booking_date', 'num_participants',
                  'pickup_time', 'total_price', 'status', 'addons', 'created_at']


class BookingCreateSerializer(serializers.Serializer):
    tour_id = serializers.IntegerField()
    booking_date = serializers.DateField()
    num_participants = serializers.IntegerField(min_value=1)
    pickup_time = serializers.TimeField(required=False, allow_null=True)
    addon_ids = serializers.ListField(
        child=serializers.IntegerField(),
        required=False,
        default=[],
    )

    def validate_tour_id(self, value):
        try:
            tour = Tour.objects.get(pk=value, status='active')
        except Tour.DoesNotExist:
            raise serializers.ValidationError("Tour not found or inactive.")
        return value

    def validate_booking_date(self, value):
        if value < timezone.now().date():
            raise serializers.ValidationError("Booking date cannot be in the past.")
        return value

    def validate(self, attrs):
        tour = Tour.objects.get(pk=attrs['tour_id'])
        if attrs['num_participants'] > tour.max_participants:
            raise serializers.ValidationError({
                'num_participants': f"Cannot exceed {tour.max_participants} participants for this tour."
            })

        # Validate addon_ids belong to this tour
        addon_ids = attrs.get('addon_ids', [])
        if addon_ids:
            valid_addon_ids = set(TourAddon.objects.filter(
                tour=tour, id__in=addon_ids
            ).values_list('id', flat=True))
            invalid = set(addon_ids) - valid_addon_ids
            if invalid:
                raise serializers.ValidationError({
                    'addon_ids': f"Addons {invalid} do not belong to this tour."
                })

        attrs['tour'] = tour
        return attrs

    def create(self, validated_data):
        addon_ids = validated_data.pop('addon_ids', [])
        tour = validated_data.pop('tour')
        user = self.context['request'].user

        # Calculate total price
        total = tour.price * validated_data['num_participants']
        booking_addons = []
        for addon_id in addon_ids:
            addon = TourAddon.objects.get(pk=addon_id)
            total += addon.price * validated_data['num_participants']
            booking_addons.append(addon)

        booking = Booking.objects.create(
            user=user,
            tour=tour,
            total_price=total,
            **validated_data,
        )

        # Create BookingAddon entries
        for addon in booking_addons:
            BookingAddon.objects.create(
                booking=booking,
                addon=addon,
                price=addon.price,
            )

        return booking


class BookingStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Booking.STATUS_CHOICES)


# ──────────────────────────────────────────────
# CHAT SERIALIZERS
# ──────────────────────────────────────────────
class ChatMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.username', read_only=True)

    class Meta:
        model = ChatMessage
        fields = ['id', 'sender', 'sender_name', 'message', 'timestamp', 'is_read']
        read_only_fields = ['id', 'sender', 'timestamp', 'is_read']


class ChatMessageCreateSerializer(serializers.Serializer):
    message = serializers.CharField()

    def validate_message(self, value):
        if not value.strip():
            raise serializers.ValidationError("Message cannot be empty.")
        return value


class ChatInboxItemSerializer(serializers.ModelSerializer):
    booking_id = serializers.IntegerField(source='id')
    tourist_name = serializers.CharField(source='user.username', read_only=True)
    tour_title = serializers.CharField(source='tour.title', read_only=True)
    last_message = serializers.SerializerMethodField()
    last_message_time = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = ['booking_id', 'tourist_name', 'tour_title', 'status',
                  'last_message', 'last_message_time', 'unread_count']

    def get_last_message(self, obj):
        last_msg = obj.messages.order_by('-timestamp').first()
        return last_msg.message if last_msg else None

    def get_last_message_time(self, obj):
        last_msg = obj.messages.order_by('-timestamp').first()
        return last_msg.timestamp if last_msg else None

    def get_unread_count(self, obj):
        return obj.messages.filter(is_read=False).exclude(
            sender__profile__role='admin'
        ).count()


# ──────────────────────────────────────────────
# BLOG POST SERIALIZERS
# ──────────────────────────────────────────────
class BlogPostListSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)

    class Meta:
        model = BlogPost
        fields = ['id', 'title', 'slug', 'author_name', 'image',
                  'status', 'published_at', 'created_at']


class BlogPostDetailSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source='author.username', read_only=True)

    class Meta:
        model = BlogPost
        fields = ['id', 'title', 'slug', 'author_name', 'content', 'image',
                  'status', 'published_at', 'created_at', 'updated_at']


class BlogPostCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPost
        fields = ['title', 'slug', 'content', 'image', 'status', 'published_at']
