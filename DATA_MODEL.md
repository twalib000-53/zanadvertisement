# Zanzibar Tourism Advertisement System — Data Model

## Overview

The system uses Django's built-in `User` model for authentication, extended by a `UserProfile` model that adds a `role` field (tourist or admin). This approach is simpler for beginners because it avoids the complexity of a custom User model while still allowing role-based functionality.

---

## Models & Relationships

### 1. UserProfile
**Purpose:** Extends Django's User with tourism-specific fields.

| Field | Type | Description |
|-------|------|-------------|
| user | OneToOneField → User | Links to Django's built-in User |
| role | CharField (choices: tourist, admin) | Determines user permissions |
| phone | CharField | Contact phone number |
| profile_picture | ImageField | User's profile photo |

**Relationship:** One UserProfile per User. Access via `user.profile`.

---

### 2. Place
**Purpose:** Represents a tourist destination or attraction in Zanzibar.

| Field | Type | Description |
|-------|------|-------------|
| name | CharField | Name of the place |
| description | TextField | Detailed description |
| location | CharField | Physical address/location |
| image | ImageField | Photo of the place |
| is_active | BooleanField | Whether the place is currently listed |
| created_at | DateTimeField | When the record was created |

**Relationship:** A Place has many Tours (one-to-many).

---

### 3. Tour
**Purpose:** A bookable tour experience at a specific Place.

| Field | Type | Description |
|-------|------|-------------|
| place | ForeignKey → Place | The place this tour belongs to |
| title | CharField | Tour name |
| description | TextField | What the tour includes |
| price | DecimalField | Base price per person |
| duration_hours | PositiveIntegerField | How long the tour lasts |
| max_participants | PositiveIntegerField | Maximum group size |
| image | ImageField | Tour photo |
| status | CharField (choices: active, inactive) | Whether the tour is bookable |
| created_at | DateTimeField | When the tour was added |

**Relationship:** A Tour belongs to one Place. A Tour has many TourAddons and Bookings.

---

### 4. TourAddon
**Purpose:** Optional extras that can be added to a tour (e.g., lunch, snorkeling gear).

| Field | Type | Description |
|-------|------|-------------|
| tour | ForeignKey → Tour | The tour this addon belongs to |
| name | CharField | Addon name |
| description | TextField | What's included |
| price | DecimalField | Additional cost |

**Relationship:** A TourAddon belongs to one Tour. Can be included in multiple Bookings via BookingAddon.

---

### 5. Booking
**Purpose:** A tourist's reservation for a specific tour on a specific date.

| Field | Type | Description |
|-------|------|-------------|
| user | ForeignKey → User | Who made the booking |
| tour | ForeignKey → Tour | Which tour is booked |
| booking_date | DateField | When the tour will happen |
| num_participants | PositiveIntegerField | How many people |
| total_price | DecimalField | Calculated total cost |
| status | CharField (choices: pending, confirmed, cancelled, completed) | Booking status |
| addons | ManyToManyField → TourAddon | Through BookingAddon |
| created_at | DateTimeField | When the booking was made |

**Relationship:** A Booking belongs to one User and one Tour. A Booking can have many Addons (via BookingAddon).

---

### 6. BookingAddon
**Purpose:** Tracks which addons were included in a booking and their price at time of purchase.

| Field | Type | Description |
|-------|------|-------------|
| booking | ForeignKey → Booking | The booking this addon is for |
| addon | ForeignKey → TourAddon | Which addon was selected |
| price | DecimalField | Price when booked (may differ from current addon price) |

**Relationship:** This is the "through" table for the Booking ↔ TourAddon many-to-many relationship.

---

### 7. ChatMessage
**Purpose:** Simple messaging system for communication between tourists and admins.

| Field | Type | Description |
|-------|------|-------------|
| sender | ForeignKey → User | Who sent the message |
| receiver | ForeignKey → User | Who receives the message |
| message | TextField | Message content |
| timestamp | DateTimeField | When it was sent |
| is_read | BooleanField | Whether the message has been seen |

**Relationship:** Links two Users via sender/receiver fields.

---

### 8. BlogPost
**Purpose:** Tourism articles, news, or promotional content.

| Field | Type | Description |
|-------|------|-------------|
| author | ForeignKey → User | Who wrote the post |
| title | CharField | Post title |
| slug | SlugField (unique) | URL-friendly identifier |
| content | TextField | Full article text |
| image | ImageField | Featured image |
| status | CharField (choices: draft, published) | Visibility status |
| published_at | DateTimeField (nullable) | When it went live |
| created_at | DateTimeField | When it was created |
| updated_at | DateTimeField | Last modification time |

**Relationship:** A BlogPost is written by one User.

---

## Entity Relationship Diagram (Simplified)

```
User ──1:1──> UserProfile
  │
  ├──1:N──> Booking ──N:1──> Tour ──N:1──> Place
  │            │
  │            └──N:M──> TourAddon (via BookingAddon)
  │
  ├──1:N──> ChatMessage ──N:1──> User (receiver)
  │
  └──1:N──> BlogPost
```

---

## Design Decisions

1. **UserProfile instead of custom User model:** Simpler for beginners, avoids AUTH_USER_MODEL complications
2. **BookingAddon as through table:** Allows storing the price at time of booking (price snapshot)
3. **Status fields with choices:** Ensures data integrity (only valid statuses allowed)
4. **ImageField with defaults:** Allows optional images without breaking forms
5. **SlugField on BlogPost:** Enables clean URLs (e.g., `/blog/zanzibar-beaches/`)

---

## Admin Access

All models are registered in Django Admin with useful `list_display` columns for easy management:

- **Admin URL:** http://localhost:8000/admin/
- **Superuser:** admin / admin123
