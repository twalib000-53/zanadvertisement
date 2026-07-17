# Places, Tours & Addons API Reference

## Overview

Full CRUD endpoints for managing tourist destinations (Places), bookable experiences (Tours), and optional extras (TourAddons).

---

## Endpoints Summary

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/places/` | List all active places | Public |
| POST | `/api/places/` | Create a new place | Admin |
| GET | `/api/places/<id>/` | Get place detail with nested tours | Public |
| PUT | `/api/places/<id>/` | Update a place | Admin |
| PATCH | `/api/places/<id>/` | Partial update a place | Admin |
| DELETE | `/api/places/<id>/` | Delete a place | Admin |
| GET | `/api/tours/` | List all active tours | Public |
| GET | `/api/tours/?place=<id>` | Filter tours by place | Public |
| POST | `/api/tours/` | Create a new tour | Admin |
| GET | `/api/tours/<id>/` | Get tour detail with nested Place & Addons | Public |
| PUT | `/api/tours/<id>/` | Update a tour | Admin |
| PATCH | `/api/tours/<id>/` | Partial update a tour | Admin |
| DELETE | `/api/tours/<id>/` | Delete a tour | Admin |
| GET | `/api/tours/<id>/addons/` | List addons for a tour | Public |
| POST | `/api/tours/<id>/addons/` | Create an addon for a tour | Admin |
| PUT | `/api/tours/<id>/addons/<id>/` | Update an addon | Admin |
| DELETE | `/api/tours/<id>/addons/<id>/` | Delete an addon | Admin |

---

## Required Fields When Creating a Place

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | **Yes** | Name of the place (max 200 chars) |
| description | string | **Yes** | Detailed description |
| location | string | **Yes** | Physical address or location |
| image | file | No | Cover image (uploaded via multipart/form-data) |
| is_active | boolean | No | Defaults to `true` |

### Example Request

```json
POST /api/places/
{
  "name": "Stone Town",
  "description": "Historic heart of Zanzibar City.",
  "location": "Zanzibar City, Tanzania",
  "is_active": true
}
```

---

## Required Fields When Creating a Tour

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| place_id | integer | **Yes** | ID of the Place this tour belongs to |
| title | string | **Yes** | Tour name (max 200 chars) |
| description | string | **Yes** | What the tour includes |
| price | decimal | **Yes** | Base price per person (e.g., "75.00") |
| duration_hours | integer | **Yes** | Duration in hours |
| max_participants | integer | No | Defaults to 10 |
| image | file | No | Tour image (uploaded via multipart/form-data) |
| status | string | No | "active" (default) or "inactive" |

### Example Request

```json
POST /api/tours/
{
  "place": 1,
  "title": "Sunset Dhow Cruise",
  "description": "Sail along the coast on a traditional dhow.",
  "price": "75.00",
  "duration_hours": 3,
  "max_participants": 12,
  "status": "active"
}
```

---

## Required Fields When Creating a TourAddon

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | **Yes** | Addon name (max 200 chars) |
| description | string | No | What's included |
| price | decimal | **Yes** | Additional cost |

### Example Request

```json
POST /api/tours/1/addons/
{
  "name": "Snorkeling Gear",
  "description": "Full snorkeling equipment.",
  "price": "25.00"
}
```

---

## Response Formats

### Place List Response

```json
[
  {
    "id": 1,
    "name": "Stone Town",
    "description": "Historic heart of Zanzibar City.",
    "location": "Zanzibar City, Tanzania",
    "image": "/media/places/stone_town.jpg",
    "is_active": true,
    "created_at": "2026-01-15T10:30:00Z",
    "tour_count": 5
  }
]
```

### Place Detail Response (with nested tours)

```json
{
  "id": 1,
  "name": "Stone Town",
  "description": "Historic heart of Zanzibar City.",
  "location": "Zanzibar City, Tanzania",
  "image": "/media/places/stone_town.jpg",
  "is_active": true,
  "created_at": "2026-01-15T10:30:00Z",
  "tours": [
    {
      "id": 1,
      "title": "City Walking Tour",
      "price": "30.00",
      "status": "active"
    }
  ]
}
```

### Tour Detail Response (with nested Place & Addons)

```json
{
  "id": 1,
  "title": "Sunset Dhow Cruise",
  "description": "Sail along the coast at sunset.",
  "price": "75.00",
  "duration_hours": 3,
  "max_participants": 12,
  "image": "/media/tours/sunset_cruise.jpg",
  "status": "active",
  "created_at": "2026-01-15T10:30:00Z",
  "place": {
    "id": 1,
    "name": "Stone Town",
    "description": "Historic heart of Zanzibar City.",
    "location": "Zanzibar City, Tanzania",
    "image": "/media/places/stone_town.jpg",
    "is_active": true,
    "created_at": "2026-01-15T10:30:00Z",
    "tour_count": 5
  },
  "addons": [
    {
      "id": 1,
      "name": "Snorkeling Gear",
      "description": "Full equipment included.",
      "price": "25.00"
    }
  ]
}
```

---

## Filtering

### Filter Tours by Place

```
GET /api/tours/?place=1
```

Returns only tours belonging to the place with `id=1`.

---

## Image Uploads

Images can be uploaded using `multipart/form-data` instead of JSON:

```bash
curl -X POST http://localhost:8000/api/places/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "name=Stone Town" \
  -F "description=Historic heart of Zanzibar City." \
  -F "location=Zanzibar City, Tanzania" \
  -F "image=@/path/to/photo.jpg"
```

Image URLs are returned as relative paths (e.g., `/media/places/stone_town.jpg`).

---

## Permissions

| Action | Required Role |
|--------|---------------|
| GET (list/detail) | Public (anyone) |
| POST, PUT, PATCH, DELETE | Admin only |

Admin users are created via Django Admin (`/admin/`) or the `createsuperuser` command — **never** via the public API.

---

## Frontend Reference

When building the admin frontend form for creating tours, use these fields:

```typescript
// Tour creation form fields
{
  place: number;          // Place ID (dropdown select)
  title: string;          // Required
  description: string;    // Required
  price: string;          // Required (decimal, e.g. "75.00")
  duration_hours: number; // Required (positive integer)
  max_participants: number; // Optional (default: 10)
  image: File;            // Optional (file upload)
  status: 'active' | 'inactive'; // Optional (default: 'active')
}
```
