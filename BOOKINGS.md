# Bookings API Reference

## Overview

The booking system allows tourists to book tours and view their reservations. Admins can view all bookings and update their status.

---

## Endpoints Summary

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/bookings/create/` | Create a new booking | Tourist |
| GET | `/api/bookings/my/` | View own bookings (tourist) | Tourist |
| GET | `/api/bookings/` | View all bookings (admin) | Admin |
| PATCH | `/api/bookings/{id}/status/` | Update booking status | Admin |

---

## 1. Create Booking (POST /api/bookings/create/)

**Tourist only.** Creates a new booking with status `pending`.

### Request Body

```json
{
  "tour_id": 1,
  "booking_date": "2026-02-15",
  "num_participants": 2,
  "pickup_time": "09:00",
  "addon_ids": [1, 2]
}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| tour_id | integer | **Yes** | ID of the tour to book |
| booking_date | date (YYYY-MM-DD) | **Yes** | Date of the tour (must be in the future) |
| num_participants | integer | **Yes** | Number of people (min: 1, max: tour.max_participants) |
| pickup_time | time (HH:MM) | No | Optional pickup time |
| addon_ids | array of integers | No | List of addon IDs to include |

### Validation Rules

- `booking_date` cannot be in the past
- `num_participants` cannot exceed `tour.max_participants`
- `addon_ids` must belong to the specified tour

### Response (201 Created)

```json
{
  "id": 1,
  "user": {
    "id": 2,
    "username": "tourist1",
    "email": "tourist1@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "profile": {
      "role": "tourist",
      "phone": "",
      "profile_picture": null
    }
  },
  "tour": {
    "id": 1,
    "title": "Sunset Dhow Cruise",
    "description": "Sail along the coast at sunset.",
    "price": "75.00",
    "duration_hours": 3,
    "max_participants": 12,
    "image": null,
    "status": "active",
    "created_at": "2026-01-15T10:30:00Z",
    "place": {
      "id": 1,
      "name": "Stone Town",
      "description": "Historic heart of Zanzibar City.",
      "location": "Zanzibar City, Tanzania",
      "image": null,
      "is_active": true,
      "created_at": "2026-01-15T10:30:00Z",
      "tour_count": 3
    },
    "addons": [
      {
        "id": 1,
        "name": "Snorkeling Gear",
        "description": "Full equipment included.",
        "price": "25.00"
      }
    ]
  },
  "booking_date": "2026-02-15",
  "num_participants": 2,
  "pickup_time": "09:00:00",
  "total_price": "200.00",
  "status": "pending",
  "addons": [
    {
      "id": 1,
      "addon": {
        "id": 1,
        "name": "Snorkeling Gear",
        "description": "Full equipment included.",
        "price": "25.00"
      },
      "price": "25.00"
    }
  ],
  "created_at": "2026-01-20T14:30:00Z"
}
```

### Error Responses

**400 Bad Request - Past date:**
```json
{
  "booking_date": ["Booking date cannot be in the past."]
}
```

**400 Bad Request - Too many participants:**
```json
{
  "num_participants": ["Cannot exceed 12 participants for this tour."]
}
```

**400 Bad Request - Invalid addon:**
```json
{
  "addon_ids": ["Addons {3} do not belong to this tour."]
}
```

---

## 2. My Bookings (GET /api/bookings/my/)

**Tourist only.** Returns only the logged-in tourist's bookings, most recent first.

### Request

```bash
GET /api/bookings/my/
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### Response (200 OK)

```json
[
  {
    "id": 1,
    "tour": 1,
    "tour_title": "Sunset Dhow Cruise",
    "tour_price": "75.00",
    "place_name": "Stone Town",
    "booking_date": "2026-02-15",
    "num_participants": 2,
    "pickup_time": "09:00:00",
    "total_price": "200.00",
    "status": "pending",
    "addons": [
      {
        "id": 1,
        "addon": {
          "id": 1,
          "name": "Snorkeling Gear",
          "description": "Full equipment included.",
          "price": "25.00"
        },
        "price": "25.00"
      }
    ],
    "created_at": "2026-01-20T14:30:00Z"
  }
]
```

---

## 3. Admin: All Bookings (GET /api/bookings/)

**Admin only.** Returns all bookings with full user and tour details.

### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| status | string | Filter by status: `pending`, `confirmed`, `cancelled`, `completed` |

### Request

```bash
GET /api/bookings/
GET /api/bookings/?status=pending
Authorization: Bearer ADMIN_ACCESS_TOKEN
```

### Response (200 OK)

```json
[
  {
    "id": 1,
    "user": {
      "id": 2,
      "username": "tourist1",
      "email": "tourist1@example.com",
      "first_name": "John",
      "last_name": "Doe",
      "profile": {
        "role": "tourist",
        "phone": "",
        "profile_picture": null
      }
    },
    "tour": {
      "id": 1,
      "title": "Sunset Dhow Cruise",
      "description": "Sail along the coast at sunset.",
      "price": "75.00",
      "duration_hours": 3,
      "max_participants": 12,
      "image": null,
      "status": "active",
      "created_at": "2026-01-15T10:30:00Z",
      "place": { ... },
      "addons": [ ... ]
    },
    "booking_date": "2026-02-15",
    "num_participants": 2,
    "pickup_time": "09:00:00",
    "total_price": "200.00",
    "status": "pending",
    "addons": [ ... ],
    "created_at": "2026-01-20T14:30:00Z"
  }
]
```

---

## 4. Admin: Update Booking Status (PATCH /api/bookings/{id}/status/)

**Admin only.** Updates the status of a booking.

### Request

```bash
PATCH /api/bookings/1/status/
Authorization: Bearer ADMIN_ACCESS_TOKEN
Content-Type: application/json

{
  "status": "confirmed"
}
```

### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| status | string | **Yes** | New status: `pending`, `confirmed`, `cancelled`, `completed` |

### Response (200 OK)

Returns the full booking object with updated status.

---

## Status Flow

```
pending → confirmed → completed
pending → cancelled
confirmed → cancelled
```

| Status | Description |
|--------|-------------|
| pending | Initial status when booking is created |
| confirmed | Admin has confirmed the booking |
| completed | Tour has been completed |
| cancelled | Booking was cancelled |

---

## Price Calculation

The `total_price` is automatically calculated:

```
total_price = (tour.price × num_participants) + sum(addon.price × num_participants for each addon)
```

**Example:**
- Tour price: $75.00
- Participants: 2
- Addon (Snorkeling): $25.00
- **Total: ($75 × 2) + ($25 × 2) = $200.00**

---

## Permissions Summary

| Endpoint | Tourist | Admin | Unauthenticated |
|----------|---------|-------|-----------------|
| POST /api/bookings/create/ | ✅ | ❌ | ❌ |
| GET /api/bookings/my/ | ✅ | ❌ | ❌ |
| GET /api/bookings/ | ❌ | ✅ | ❌ |
| PATCH /api/bookings/{id}/status/ | ❌ | ✅ | ❌ |
