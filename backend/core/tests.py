from django.contrib.auth.models import User
from django.utils import timezone
from datetime import timedelta
from rest_framework import status
from rest_framework.test import APITestCase

from .models import UserProfile, Place, Tour, TourAddon, Booking, BookingAddon, ChatMessage, BlogPost


class AuthTests(APITestCase):
    """Tests for the authentication endpoints."""

    def test_register_success(self):
        """POST /api/auth/register/ creates a tourist account and returns tokens."""
        data = {
            'username': 'tourist1',
            'email': 'tourist1@example.com',
            'password': 'StrongPass123!',
            'password2': 'StrongPass123!',
            'first_name': 'John',
            'last_name': 'Doe',
        }
        response = self.client.post('/api/auth/register/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('tokens', response.data)
        self.assertIn('access', response.data['tokens'])
        self.assertIn('refresh', response.data['tokens'])
        self.assertEqual(response.data['user']['username'], 'tourist1')
        self.assertEqual(response.data['user']['profile']['role'], 'tourist')

    def test_register_password_mismatch(self):
        """POST /api/auth/register/ returns 400 when passwords don't match."""
        data = {
            'username': 'tourist2',
            'email': 'tourist2@example.com',
            'password': 'StrongPass123!',
            'password2': 'WrongPass456!',
        }
        response = self.client.post('/api/auth/register/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_success(self):
        """POST /api/auth/login/ returns tokens for valid credentials."""
        user = User.objects.create_user(
            username='loginuser',
            email='login@example.com',
            password='TestPass123!',
        )
        UserProfile.objects.create(user=user, role='tourist')

        data = {'username': 'loginuser', 'password': 'TestPass123!'}
        response = self.client.post('/api/auth/login/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('tokens', response.data)
        self.assertIn('access', response.data['tokens'])
        self.assertEqual(response.data['user']['username'], 'loginuser')

    def test_login_invalid_credentials(self):
        """POST /api/auth/login/ returns 401 for wrong password."""
        User.objects.create_user(
            username='badlogin',
            email='bad@example.com',
            password='CorrectPass1!',
        )

        data = {'username': 'badlogin', 'password': 'WrongPassword!'}
        response = self.client.post('/api/auth/login/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_requires_auth(self):
        """GET /api/auth/me/ returns 401 without a valid token."""
        response = self.client.get('/api/auth/me/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_me_with_token(self):
        """GET /api/auth/me/ returns user info with a valid token."""
        user = User.objects.create_user(
            username='meuser',
            email='me@example.com',
            password='MePass123!',
        )
        UserProfile.objects.create(user=user, role='tourist')

        login_resp = self.client.post(
            '/api/auth/login/',
            {'username': 'meuser', 'password': 'MePass123!'},
            format='json',
        )
        token = login_resp.data['tokens']['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        response = self.client.get('/api/auth/me/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'meuser')


# ──────────────────────────────────────────────
# HELPER: create an admin user and log them in
# ──────────────────────────────────────────────
def _create_admin_user(client):
    user = User.objects.create_user(
        username='admin', email='admin@test.com', password='AdminPass1!'
    )
    UserProfile.objects.create(user=user, role='admin')
    login_resp = client.post(
        '/api/auth/login/',
        {'username': 'admin', 'password': 'AdminPass1!'},
        format='json',
    )
    token = login_resp.data['tokens']['access']
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    return user


def _create_tourist_user(client):
    user = User.objects.create_user(
        username='tourist', email='tourist@test.com', password='TouristPass1!'
    )
    UserProfile.objects.create(user=user, role='tourist')
    login_resp = client.post(
        '/api/auth/login/',
        {'username': 'tourist', 'password': 'TouristPass1!'},
        format='json',
    )
    token = login_resp.data['tokens']['access']
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
    return user


# ──────────────────────────────────────────────
# PLACE TESTS
# ──────────────────────────────────────────────
class PlaceTests(APITestCase):
    """Tests for Place CRUD endpoints."""

    def setUp(self):
        self.place_data = {
            'name': 'Stone Town',
            'description': 'Historic heart of Zanzibar City.',
            'location': 'Zanzibar City, Tanzania',
        }

    def test_public_get_places(self):
        """GET /api/places/ is public — no auth required."""
        Place.objects.create(**self.place_data)
        response = self.client.get('/api/places/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_public_get_place_detail(self):
        """GET /api/places/<id>/ is public."""
        place = Place.objects.create(**self.place_data)
        response = self.client.get(f'/api/places/{place.pk}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['name'], 'Stone Town')

    def test_admin_can_create_place(self):
        """POST /api/places/ succeeds for admin users."""
        _create_admin_user(self.client)
        response = self.client.post('/api/places/', self.place_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Place.objects.count(), 1)

    def test_non_admin_gets_403_on_create(self):
        """POST /api/places/ returns 403 for tourist users."""
        _create_tourist_user(self.client)
        response = self.client.post('/api/places/', self.place_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_unauthenticated_gets_401_on_create(self):
        """POST /api/places/ returns 401 without auth."""
        response = self.client.post('/api/places/', self.place_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_admin_can_update_place(self):
        """PUT /api/places/<id>/ succeeds for admin users."""
        _create_admin_user(self.client)
        place = Place.objects.create(**self.place_data)
        response = self.client.put(
            f'/api/places/{place.pk}/',
            {**self.place_data, 'name': 'Stone Town Updated'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        place.refresh_from_db()
        self.assertEqual(place.name, 'Stone Town Updated')

    def test_admin_can_delete_place(self):
        """DELETE /api/places/<id>/ succeeds for admin users."""
        _create_admin_user(self.client)
        place = Place.objects.create(**self.place_data)
        response = self.client.delete(f'/api/places/{place.pk}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Place.objects.count(), 0)


# ──────────────────────────────────────────────
# TOUR TESTS
# ──────────────────────────────────────────────
class TourTests(APITestCase):
    """Tests for Tour CRUD endpoints."""

    def setUp(self):
        self.place = Place.objects.create(
            name='Nungwi Beach',
            description='Beautiful beach resort area.',
            location='Nungwi, Zanzibar',
        )
        self.tour_data = {
            'place': self.place.pk,
            'title': 'Sunset Dhow Cruise',
            'description': 'Sail along the coast at sunset.',
            'price': '75.00',
            'duration_hours': 3,
            'max_participants': 12,
        }

    def test_public_get_tours(self):
        """GET /api/tours/ is public."""
        Tour.objects.create(
            place=self.place, title='Snorkeling Trip', description='Explore reefs.',
            price='50.00', duration_hours=2,
        )
        response = self.client.get('/api/tours/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_filter_tours_by_place(self):
        """GET /api/tours/?place=<id> filters tours by place."""
        place2 = Place.objects.create(name='Mnemba Island', description='Private island.', location='North')
        Tour.objects.create(place=self.place, title='Tour A', description='A', price='10.00', duration_hours=1)
        Tour.objects.create(place=place2, title='Tour B', description='B', price='20.00', duration_hours=2)

        response = self.client.get(f'/api/tours/?place={self.place.pk}')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Tour A')

    def test_public_get_tour_detail(self):
        """GET /api/tours/<id>/ returns nested place and addons."""
        tour = Tour.objects.create(
            place=self.place, title='City Walk', description='Walk through Stone Town.',
            price='30.00', duration_hours=2,
        )
        TourAddon.objects.create(tour=tour, name='Lunch', description='Local lunch.', price='15.00')

        response = self.client.get(f'/api/tours/{tour.pk}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['place']['name'], 'Nungwi Beach')
        self.assertEqual(len(response.data['addons']), 1)
        self.assertEqual(response.data['addons'][0]['name'], 'Lunch')

    def test_admin_can_create_tour(self):
        """POST /api/tours/ succeeds for admin users."""
        _create_admin_user(self.client)
        response = self.client.post('/api/tours/', self.tour_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Tour.objects.count(), 1)

    def test_non_admin_gets_403_on_create_tour(self):
        """POST /api/tours/ returns 403 for tourist users."""
        _create_tourist_user(self.client)
        response = self.client.post('/api/tours/', self.tour_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_delete_tour(self):
        """DELETE /api/tours/<id>/ succeeds for admin users."""
        _create_admin_user(self.client)
        tour = Tour.objects.create(
            place=self.place, title='Test Tour', description='Test.',
            price='10.00', duration_hours=1,
        )
        response = self.client.delete(f'/api/tours/{tour.pk}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)


# ──────────────────────────────────────────────
# TOUR ADDON TESTS
# ──────────────────────────────────────────────
class TourAddonTests(APITestCase):
    """Tests for TourAddon CRUD endpoints."""

    def setUp(self):
        self.place = Place.objects.create(name='Beach', description='Nice beach.', location='South')
        self.tour = Tour.objects.create(
            place=self.place, title='Beach Tour', description='Enjoy.',
            price='40.00', duration_hours=2,
        )

    def test_public_get_addons(self):
        """GET /api/tours/<id>/addons/ is public."""
        TourAddon.objects.create(tour=self.tour, name='Snorkeling Gear', price='10.00')
        response = self.client.get(f'/api/tours/{self.tour.pk}/addons/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_admin_can_create_addon(self):
        """POST /api/tours/<id>/addons/ succeeds for admin users."""
        _create_admin_user(self.client)
        response = self.client.post(
            f'/api/tours/{self.tour.pk}/addons/',
            {'name': 'Lunch Box', 'price': '12.00'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(TourAddon.objects.count(), 1)

    def test_non_admin_gets_403_on_create_addon(self):
        """POST /api/tours/<id>/addons/ returns 403 for tourist users."""
        _create_tourist_user(self.client)
        response = self.client.post(
            f'/api/tours/{self.tour.pk}/addons/',
            {'name': 'Lunch Box', 'price': '12.00'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_delete_addon(self):
        """DELETE /api/tours/<id>/addons/<id>/ succeeds for admin users."""
        _create_admin_user(self.client)
        addon = TourAddon.objects.create(tour=self.tour, name='Helmet', price='5.00')
        response = self.client.delete(f'/api/tours/{self.tour.pk}/addons/{addon.pk}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)


# ──────────────────────────────────────────────
# BOOKING TESTS
# ──────────────────────────────────────────────
class BookingTests(APITestCase):
    """Tests for the booking flow."""

    def setUp(self):
        self.place = Place.objects.create(
            name='Stone Town', description='Historic.', location='Zanzibar City'
        )
        self.tour = Tour.objects.create(
            place=self.place, title='City Walk', description='Explore.',
            price='50.00', duration_hours=2, max_participants=5,
        )
        self.addon = TourAddon.objects.create(
            tour=self.tour, name='Lunch', description='Local lunch.', price='15.00'
        )
        self.future_date = (timezone.now() + timedelta(days=7)).strftime('%Y-%m-%d')

    def test_tourist_can_create_booking(self):
        """POST /api/bookings/create/ succeeds for tourist users."""
        tourist = _create_tourist_user(self.client)
        data = {
            'tour_id': self.tour.pk,
            'booking_date': self.future_date,
            'num_participants': 2,
            'pickup_time': '09:00',
            'addon_ids': [self.addon.pk],
        }
        response = self.client.post('/api/bookings/create/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Booking.objects.count(), 1)
        booking = Booking.objects.first()
        self.assertEqual(booking.user, tourist)
        self.assertEqual(booking.status, 'pending')
        # Total = (50 * 2) + (15 * 2) = 130
        self.assertEqual(booking.total_price, 130.00)

    def test_booking_validates_past_date(self):
        """POST /api/bookings/create/ rejects dates in the past."""
        tourist = _create_tourist_user(self.client)
        data = {
            'tour_id': self.tour.pk,
            'booking_date': '2020-01-01',
            'num_participants': 1,
        }
        response = self.client.post('/api/bookings/create/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_booking_validates_max_participants(self):
        """POST /api/bookings/create/ rejects num_participants > max."""
        tourist = _create_tourist_user(self.client)
        data = {
            'tour_id': self.tour.pk,
            'booking_date': self.future_date,
            'num_participants': 10,  # max is 5
        }
        response = self.client.post('/api/bookings/create/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_tourist_can_view_own_bookings(self):
        """GET /api/bookings/my/ returns only the tourist's own bookings."""
        tourist = _create_tourist_user(self.client)
        # Create booking for this tourist
        Booking.objects.create(
            user=tourist, tour=self.tour, booking_date=self.future_date,
            num_participants=2, total_price=100,
        )
        # Create booking for another tourist
        other = User.objects.create_user(username='other', password='OtherPass1!')
        UserProfile.objects.create(user=other, role='tourist')
        Booking.objects.create(
            user=other, tour=self.tour, booking_date=self.future_date,
            num_participants=1, total_price=50,
        )

        response = self.client.get('/api/bookings/my/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)  # Only tourist's booking

    def test_tourist_cannot_view_admin_bookings(self):
        """GET /api/bookings/ (admin endpoint) returns 403 for tourist."""
        _create_tourist_user(self.client)
        response = self.client.get('/api/bookings/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_view_all_bookings(self):
        """GET /api/bookings/ returns all bookings for admin."""
        tourist = _create_tourist_user(self.client)
        Booking.objects.create(
            user=tourist, tour=self.tour, booking_date=self.future_date,
            num_participants=2, total_price=100,
        )

        # Login as admin
        _create_admin_user(self.client)
        response = self.client.get('/api/bookings/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_admin_can_filter_bookings_by_status(self):
        """GET /api/bookings/?status=pending filters correctly."""
        tourist = _create_tourist_user(self.client)
        Booking.objects.create(
            user=tourist, tour=self.tour, booking_date=self.future_date,
            num_participants=1, total_price=50, status='pending',
        )
        Booking.objects.create(
            user=tourist, tour=self.tour, booking_date=self.future_date,
            num_participants=1, total_price=50, status='confirmed',
        )

        _create_admin_user(self.client)
        response = self.client.get('/api/bookings/?status=pending')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_admin_can_update_booking_status(self):
        """PATCH /api/bookings/<id>/status/ updates status for admin."""
        tourist = _create_tourist_user(self.client)
        booking = Booking.objects.create(
            user=tourist, tour=self.tour, booking_date=self.future_date,
            num_participants=1, total_price=50, status='pending',
        )

        _create_admin_user(self.client)
        response = self.client.patch(
            f'/api/bookings/{booking.pk}/status/',
            {'status': 'confirmed'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        booking.refresh_from_db()
        self.assertEqual(booking.status, 'confirmed')

    def test_tourist_cannot_update_status(self):
        """PATCH /api/bookings/<id>/status/ returns 403 for tourist."""
        tourist = _create_tourist_user(self.client)
        booking = Booking.objects.create(
            user=tourist, tour=self.tour, booking_date=self.future_date,
            num_participants=1, total_price=50, status='pending',
        )

        response = self.client.patch(
            f'/api/bookings/{booking.pk}/status/',
            {'status': 'confirmed'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


# ──────────────────────────────────────────────
# CHAT TESTS
# ──────────────────────────────────────────────
class ChatTests(APITestCase):
    """Tests for the chat system."""

    def setUp(self):
        self.place = Place.objects.create(
            name='Stone Town', description='Historic.', location='Zanzibar City'
        )
        self.tour = Tour.objects.create(
            place=self.place, title='City Walk', description='Explore.',
            price='50.00', duration_hours=2, max_participants=5,
        )
        self.tourist = User.objects.create_user(
            username='tourist1', email='t1@test.com', password='Tourist1!'
        )
        UserProfile.objects.create(user=self.tourist, role='tourist')
        self.booking = Booking.objects.create(
            user=self.tourist, tour=self.tour,
            booking_date=(timezone.now() + timedelta(days=7)).strftime('%Y-%m-%d'),
            num_participants=2, total_price=100,
        )
        self.admin = User.objects.create_user(
            username='admin1', email='a1@test.com', password='Admin1!'
        )
        UserProfile.objects.create(user=self.admin, role='admin')

    def _login(self, user, password):
        login_resp = self.client.post(
            '/api/auth/login/',
            {'username': user.username, 'password': password},
            format='json',
        )
        token = login_resp.data['tokens']['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    def test_tourist_can_send_message(self):
        """POST /api/chat/<booking_id>/messages/ works for booking owner."""
        self._login(self.tourist, 'Tourist1!')
        response = self.client.post(
            f'/api/chat/{self.booking.pk}/messages/',
            {'message': 'Hello, I have a question about the tour.'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ChatMessage.objects.count(), 1)

    def test_tourist_can_read_own_booking_chat(self):
        """GET /api/chat/<booking_id>/messages/ works for booking owner."""
        ChatMessage.objects.create(
            booking=self.booking, sender=self.admin, message='Hi there!'
        )
        self._login(self.tourist, 'Tourist1!')
        response = self.client.get(f'/api/chat/{self.booking.pk}/messages/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_tourist_cannot_access_other_booking_chat(self):
        """Tourist cannot access chat for another tourist's booking."""
        other_tourist = User.objects.create_user(
            username='tourist2', email='t2@test.com', password='Tourist2!'
        )
        UserProfile.objects.create(user=other_tourist, role='tourist')
        other_booking = Booking.objects.create(
            user=other_tourist, tour=self.tour,
            booking_date=(timezone.now() + timedelta(days=7)).strftime('%Y-%m-%d'),
            num_participants=1, total_price=50,
        )
        ChatMessage.objects.create(
            booking=other_booking, sender=other_tourist, message='Private message'
        )

        self._login(self.tourist, 'Tourist1!')
        response = self.client.get(f'/api/chat/{other_booking.pk}/messages/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_tourist_cannot_send_to_other_booking(self):
        """Tourist cannot send messages to another tourist's booking chat."""
        other_tourist = User.objects.create_user(
            username='tourist2', email='t2@test.com', password='Tourist2!'
        )
        UserProfile.objects.create(user=other_tourist, role='tourist')
        other_booking = Booking.objects.create(
            user=other_tourist, tour=self.tour,
            booking_date=(timezone.now() + timedelta(days=7)).strftime('%Y-%m-%d'),
            num_participants=1, total_price=50,
        )

        self._login(self.tourist, 'Tourist1!')
        response = self.client.post(
            f'/api/chat/{other_booking.pk}/messages/',
            {'message': 'Trying to access another chat'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_can_read_any_chat(self):
        """Admin can access any booking's chat."""
        ChatMessage.objects.create(
            booking=self.booking, sender=self.tourist, message='Help me!'
        )
        self._login(self.admin, 'Admin1!')
        response = self.client.get(f'/api/chat/{self.booking.pk}/messages/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_admin_can_reply_to_any_chat(self):
        """Admin can send messages to any booking's chat."""
        self._login(self.admin, 'Admin1!')
        response = self.client.post(
            f'/api/chat/{self.booking.pk}/messages/',
            {'message': 'How can I help you?'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ChatMessage.objects.count(), 1)
        self.assertEqual(ChatMessage.objects.first().sender, self.admin)

    def test_messages_marked_as_read_on_fetch(self):
        """Messages are marked as read when the recipient fetches them."""
        ChatMessage.objects.create(
            booking=self.booking, sender=self.admin, message='Admin msg',
            is_read=False,
        )
        self._login(self.tourist, 'Tourist1!')
        self.client.get(f'/api/chat/{self.booking.pk}/messages/')
        msg = ChatMessage.objects.get(sender=self.admin)
        self.assertTrue(msg.is_read)

    def test_admin_inbox_shows_booking_with_unread(self):
        """GET /api/chat/inbox/ shows bookings with messages."""
        ChatMessage.objects.create(
            booking=self.booking, sender=self.tourist, message='Question'
        )
        self._login(self.admin, 'Admin1!')
        response = self.client.get('/api/chat/inbox/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['booking_id'], self.booking.pk)
        self.assertEqual(response.data[0]['unread_count'], 1)

    def test_admin_inbox_empty_when_no_messages(self):
        """GET /api/chat/inbox/ returns empty if no bookings have messages."""
        self._login(self.admin, 'Admin1!')
        response = self.client.get('/api/chat/inbox/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)

    def test_tourist_cannot_access_inbox(self):
        """Tourist cannot access the admin inbox."""
        self._login(self.tourist, 'Tourist1!')
        response = self.client.get('/api/chat/inbox/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)


# ──────────────────────────────────────────────
# BLOG POST TESTS
# ──────────────────────────────────────────────
class BlogPostTests(APITestCase):
    """Tests for BlogPost CRUD endpoints."""

    def setUp(self):
        self.admin = User.objects.create_user(
            username='admin1', email='a1@test.com', password='Admin1!'
        )
        UserProfile.objects.create(user=self.admin, role='admin')
        self.tourist = User.objects.create_user(
            username='tourist1', email='t1@test.com', password='Tourist1!'
        )
        UserProfile.objects.create(user=self.tourist, role='tourist')
        self.published_post = BlogPost.objects.create(
            author=self.admin,
            title='Best Beaches in Zanzibar',
            slug='best-beaches-zanzibar',
            content='Discover the most beautiful beaches on the island.',
            status='published',
            published_at=timezone.now(),
        )
        self.draft_post = BlogPost.objects.create(
            author=self.admin,
            title='Upcoming Festival Guide',
            slug='upcoming-festival-guide',
            content='A draft about festivals coming soon.',
            status='draft',
        )

    def test_public_list_published_posts_only(self):
        """GET /api/blog/ returns only published posts."""
        response = self.client.get('/api/blog/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Best Beaches in Zanzibar')

    def test_public_get_published_post_detail(self):
        """GET /api/blog/<id>/ returns published post detail."""
        response = self.client.get(f'/api/blog/{self.published_post.pk}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Best Beaches in Zanzibar')
        self.assertIn('content', response.data)

    def test_public_cannot_view_draft_post(self):
        """GET /api/blog/<id>/ returns 404 for draft posts."""
        response = self.client.get(f'/api/blog/{self.draft_post.pk}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_search_by_title(self):
        """GET /api/blog/?search=... filters by title (icontains)."""
        response = self.client.get('/api/blog/?search=Beaches')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_search_by_content(self):
        """GET /api/blog/?search=... filters by content (icontains)."""
        response = self.client.get('/api/blog/?search=beautiful beaches')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_search_no_results(self):
        """GET /api/blog/?search=... returns empty for non-matching query."""
        response = self.client.get('/api/blog/?search=xyznonexistent')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 0)

    def test_admin_can_create_post(self):
        """POST /api/blog/ succeeds for admin users."""
        _create_admin_user(self.client)
        data = {
            'title': 'New Tour Announcement',
            'slug': 'new-tour-announcement',
            'content': 'We have a brand new tour available.',
            'status': 'published',
        }
        response = self.client.post('/api/blog/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(BlogPost.objects.count(), 3)
        post = BlogPost.objects.get(slug='new-tour-announcement')
        self.assertEqual(post.author, User.objects.get(username='admin'))

    def test_non_admin_gets_403_on_create_post(self):
        """POST /api/blog/ returns 403 for tourist users."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self._get_token(self.tourist, "Tourist1!")}')
        data = {
            'title': 'My Post',
            'slug': 'my-post',
            'content': 'Trying to post.',
        }
        response = self.client.post('/api/blog/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_unauthenticated_gets_401_on_create_post(self):
        """POST /api/blog/ returns 401 without auth."""
        response = self.client.post('/api/blog/', {'title': 'X', 'slug': 'x', 'content': 'Y'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_admin_can_update_post(self):
        """PUT /api/blog/<id>/ succeeds for admin users."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self._get_token(self.admin, "Admin1!")}')
        data = {
            'title': 'Updated Title',
            'slug': self.published_post.slug,
            'content': 'Updated content.',
            'status': 'published',
        }
        response = self.client.put(f'/api/blog/{self.published_post.pk}/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.published_post.refresh_from_db()
        self.assertEqual(self.published_post.title, 'Updated Title')

    def test_admin_can_patch_post(self):
        """PATCH /api/blog/<id>/ succeeds for admin users."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self._get_token(self.admin, "Admin1!")}')
        response = self.client.patch(
            f'/api/blog/{self.published_post.pk}/',
            {'status': 'draft'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.published_post.refresh_from_db()
        self.assertEqual(self.published_post.status, 'draft')

    def test_admin_can_delete_post(self):
        """DELETE /api/blog/<id>/ succeeds for admin users."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self._get_token(self.admin, "Admin1!")}')
        response = self.client.delete(f'/api/blog/{self.published_post.pk}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(BlogPost.objects.count(), 1)

    def test_tourist_cannot_update_post(self):
        """PUT /api/blog/<id>/ returns 403 for tourist."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self._get_token(self.tourist, "Tourist1!")}')
        data = {
            'title': 'Hacked',
            'slug': self.published_post.slug,
            'content': 'Nope.',
        }
        response = self.client.put(f'/api/blog/{self.published_post.pk}/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_tourist_cannot_delete_post(self):
        """DELETE /api/blog/<id>/ returns 403 for tourist."""
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {self._get_token(self.tourist, "Tourist1!")}')
        response = self.client.delete(f'/api/blog/{self.published_post.pk}/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def _get_token(self, user, password):
        login_resp = self.client.post(
            '/api/auth/login/',
            {'username': user.username, 'password': password},
            format='json',
        )
        return login_resp.data['tokens']['access']
