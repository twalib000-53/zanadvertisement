# API Reference — Zanzibar Tourism Advertisement System

Base URL: `http://localhost:8000`

---

## Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register/` | Register a new tourist account | None |
| POST | `/api/auth/login/` | Login, returns JWT tokens | None |
| POST | `/api/auth/refresh/` | Refresh an expired access token | None |
| GET | `/api/auth/me/` | Get current user profile | Bearer Token |

### POST /api/auth/register/

```json
{
  "username": "tourist1",
  "email": "tourist1@example.com",
  "password": "StrongPass123!",
  "password2": "StrongPass123!",
  "first_name": "John",
  "last_name": "Doe"
}
```

### POST /api/auth/login/

```json
{
  "username": "tourist1",
  "password": "StrongPass123!"
}
```

### POST /api/auth/refresh/

```json
{
  "refresh": "YOUR_REFRESH_TOKEN"
}
```

---

## Places

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/places/` | List active places | None |
| GET | `/api/places/{id}/` | Place detail with nested tours | None |
| POST | `/api/places/` | Create a new place | Admin |
| PUT | `/api/places/{id}/` | Full update a place | Admin |
| PATCH | `/api/places/{id}/` | Partial update a place | Admin |
| DELETE | `/api/places/{id}/` | Delete a place | Admin |

### POST /api/places/

```json
{
  "name": "Stone Town",
  "description": "Historic heart of Zanzibar City.",
  "location": "Zanzibar City, Tanzania",
  "is_active": true
}
```

Supports `multipart/form-data` for image upload via `image` field.

---

## Tours

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/tours/` | List active tours | None |
| GET | `/api/tours/?place={id}` | Filter tours by place | None |
| GET | `/api/tours/{id}/` | Tour detail with nested place & addons | None |
| POST | `/api/tours/` | Create a new tour | Admin |
| PUT | `/api/tours/{id}/` | Full update a tour | Admin |
| PATCH | `/api/tours/{id}/` | Partial update a tour | Admin |
| DELETE | `/api/tours/{id}/` | Delete a tour | Admin |

### POST /api/tours/

```json
{
  "place": 1,
  "title": "Sunset Dhow Cruise",
  "description": "Sail along the coast at sunset.",
  "price": "75.00",
  "duration_hours": 3,
  "max_participants": 12,
  "status": "active"
}
```

---

## Tour Addons

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/tours/{tour_id}/addons/` | List addons for a tour | None |
| GET | `/api/tours/{tour_id}/addons/{id}/` | Addon detail | None |
| POST | `/api/tours/{tour_id}/addons/` | Add an addon to a tour | Admin |
| PUT | `/api/tours/{tour_id}/addons/{id}/` | Full update an addon | Admin |
| PATCH | `/api/tours/{tour_id}/addons/{id}/` | Partial update an addon | Admin |
| DELETE | `/api/tours/{tour_id}/addons/{id}/` | Delete an addon | Admin |

### POST /api/tours/{tour_id}/addons/

```json
{
  "name": "Snorkeling Gear",
  "description": "Full equipment included.",
  "price": "25.00"
}
```

---

## Bookings

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/bookings/create/` | Create a new booking | Tourist |
| GET | `/api/bookings/my/` | View own bookings | Tourist |
| GET | `/api/bookings/` | View all bookings | Admin |
| GET | `/api/bookings/?status={status}` | Filter by status | Admin |
| PATCH | `/api/bookings/{id}/status/` | Update booking status | Admin |

### POST /api/bookings/create/

```json
{
  "tour_id": 1,
  "booking_date": "2026-02-15",
  "num_participants": 2,
  "pickup_time": "09:00",
  "addon_ids": [1, 2]
}
```

### PATCH /api/bookings/{id}/status/

```json
{
  "status": "confirmed"
}
```

Valid status values: `pending`, `confirmed`, `cancelled`, `completed`.

---

## Chat

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/chat/{booking_id}/messages/` | List messages for a booking | Booking owner or Admin |
| POST | `/api/chat/{booking_id}/messages/` | Send a message in a booking chat | Booking owner or Admin |
| GET | `/api/chat/inbox/` | Admin inbox — bookings with unread counts | Admin |

### POST /api/chat/{booking_id}/messages/

```json
{
  "message": "Hello, I have a question about the tour."
}
```

GET marks unread messages from the other party as read.

---

## Blog

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/blog/` | List published posts | None |
| GET | `/api/blog/?search={query}` | Search posts by title/content | None |
| GET | `/api/blog/{id}/` | View published post detail | None |
| POST | `/api/blog/` | Create a new post | Admin |
| PUT | `/api/blog/{id}/` | Full update a post | Admin |
| PATCH | `/api/blog/{id}/` | Partial update a post | Admin |
| DELETE | `/api/blog/{id}/` | Delete a post | Admin |

### POST /api/blog/

```json
{
  "title": "New Tour Announcement",
  "slug": "new-tour-announcement",
  "content": "We have a brand new tour available for booking.",
  "status": "published"
}
```

Draft posts are hidden from public endpoints. `?search=` uses case-insensitive matching on `title` and `content`.

---

## Permissions Overview

| Role | Access |
|------|--------|
| Unauthenticated | Public GET endpoints (places, tours, tour addons, blog) + register/login |
| Tourist | Register, login, own bookings, own chat threads |
| Admin | Full CRUD on all resources, booking status management, chat inbox |

---

## Tech Stack

- **Backend:** Django 5 + Django REST Framework
- **Auth:** SimpleJWT (access + refresh tokens)
- **Database:** SQLite (development)
- **Frontend:** React + Vite + Tailwind CSS
- **Image uploads:** Pillow, stored in `media/` directory

---

## File Reference

| File | Description |
|------|-------------|
| `AUTH.md` | Auth API detailed contract |
| `PLACES_TOURS.md` | Places & Tours API detailed contract |
| `BOOKINGS.md` | Bookings API detailed contract |
| `BLOG.md` | Blog API detailed contract |
| `DATA_MODEL.md` | Database model documentation |
| `SETUP.md` | How to run both servers |
