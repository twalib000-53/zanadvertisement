# Zanzibar Tourism Advertisement System — Project Summary

## Overview

A full-stack tourism advertisement platform for Zanzibar, built as a university coursework project. The system allows tourists to discover places, book tours with addons, chat with administrators, and read a travel blog. Administrators can manage all content and respond to tourist messages via a dedicated dashboard.

**Tech Stack:** Django 5.2 + Django REST Framework (backend) · React 19 + Vite (frontend) · SQLite · JWT authentication · Tailwind CSS v4

---

## Features

### Public (no login required)
- **Places** — Browse and view details of Zanzibar tourist locations with images
- **Tours** — Browse tours (filtered by place), view addons and pricing
- **Blog** — Read published travel blog posts, search by keyword

### Tourist (login required)
- **Booking** — Book a tour with date selection, participant count, and optional addons; price calculated automatically
- **My Bookings** — View all personal bookings with status badges (pending / confirmed / completed / cancelled)
- **Chat** — Send and receive messages within each booking conversation (polling every 5 seconds)

### Admin (Django superuser + UserProfile role=admin)
- **Places Management** — Create, edit, delete places with image upload
- **Tours Management** — Create, edit, delete tours; manage addons per tour
- **Bookings Management** — View all bookings, filter by status, update booking status inline
- **Blog Management** — Create, edit, delete blog posts (draft/published status)
- **Chat Inbox** — View all booking conversations, see unread counts, open any conversation to reply

---

## Architecture

```
zanzadvertisement/
├── backend/                    # Django project
│   ├── manage.py
│   ├── zanzibar_system/        # Project settings
│   │   ├── settings.py         # DRF, CORS, JWT, media config
│   │   └── urls.py             # API route registration
│   └── core/                   # Single Django app
│       ├── models.py           # 8 models
│       ├── serializers.py      # All serializers (nested responses)
│       ├── views.py            # All API views (public, tourist, admin)
│       ├── permissions.py      # IsAdminRole, IsTouristRole
│       ├── urls.py             # Auth URL patterns
│       ├── admin.py            # Admin panel registrations
│       └── tests.py            # 56 test cases
│
├── frontend/                   # React + Vite project
│   └── src/
│       ├── api/                # Axios client + service modules
│       │   ├── axiosClient.js  # Base instance (attaches Bearer token)
│       │   ├── auth.js         # Login, register, fetchMe, refreshToken
│       │   ├── places.js       # Public + admin CRUD
│       │   ├── tours.js        # Public + admin CRUD + addon management
│       │   ├── bookings.js     # Create, list, status update
│       │   ├── blog.js         # Public + admin CRUD
│       │   └── chat.js         # Messages, inbox
│       ├── context/
│       │   └── AuthContext.jsx  # JWT auth state, login/register/logout
│       ├── components/
│       │   ├── Navbar.jsx       # Auth-aware navigation
│       │   ├── Footer.jsx
│       │   ├── LoadingSpinner.jsx
│       │   ├── ProtectedRoute.jsx  # Redirects to login if unauthenticated
│       │   ├── AdminRoute.jsx      # Blocks non-admin users
│       │   ├── AdminLayout.jsx     # Sidebar layout for admin routes
│       │   └── ChatPanel.jsx       # Reusable chat (tourist + admin)
│       └── pages/
│           ├── HomePage.jsx
│           ├── PlacesPage.jsx, PlaceDetailPage.jsx
│           ├── ToursPage.jsx, TourDetailPage.jsx
│           ├── BlogListPage.jsx, BlogDetailPage.jsx
│           ├── LoginPage.jsx, RegisterPage.jsx
│           ├── BookingFormPage.jsx, MyBookingsPage.jsx
│           └── AdminPlacesPage.jsx, AdminToursPage.jsx, AdminBookingsPage.jsx,
│               AdminBlogPage.jsx, AdminInboxPage.jsx
```

---

## Data Model

| Model | Description |
|---|---|
| **UserProfile** | Extends Django User with `role` (tourist/admin) and optional `phone` |
| **Place** | Tourist destination with name, description, location, image |
| **Tour** | Linked to a Place; price, duration, max participants |
| **TourAddon** | Optional extras for a tour (name + extra price) |
| **Booking** | Links tourist to a tour with dates, participants, status, computed total |
| **BookingAddon** | Many-to-many: addons selected for a specific booking |
| **ChatMessage** | Per-booking conversation; sender + content + timestamp + read flag |
| **BlogPost** | Title, slug, content, status (draft/published), published_at |

---

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register/` | — | Register tourist account |
| POST | `/api/auth/login/` | — | Login, returns JWT pair |
| POST | `/api/auth/refresh/` | — | Refresh access token |
| GET | `/api/auth/me/` | User | Current user profile |
| GET/POST | `/api/places/` | — / Admin | List / create places |
| GET/PUT/DELETE | `/api/places/<id>/` | — / Admin | Place detail |
| GET/POST | `/api/tours/` | — / Admin | List / create tours |
| GET/PUT/DELETE | `/api/tours/<id>/` | — / Admin | Tour detail |
| GET/POST | `/api/tours/<id>/addons/` | — / Admin | List / create addons |
| DELETE | `/api/tours/<id>/addons/<aid>/` | Admin | Delete addon |
| GET/POST | `/api/bookings/my/` | Tourist | List / create bookings |
| GET | `/api/bookings/` | Admin | All bookings (filterable) |
| PATCH | `/api/bookings/<id>/status/` | Admin | Update booking status |
| GET/POST | `/api/chat/<bid>/messages/` | Owner/Admin | Chat messages |
| GET | `/api/chat/inbox/` | Admin | Inbox with unread counts |
| GET/POST | `/api/blog/` | — / Admin | List published / create |
| GET/PUT/DELETE | `/api/blog/<id>/` | — / Admin | Blog detail |

---

## Running the Project

### Backend
```bash
cd backend
pip install -r ../requirements.txt
python manage.py migrate
python manage.py createsuperuser   # then set role=admin in /admin
python manage.py runserver
```

### Frontend
```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

### Tests
```bash
cd backend
python manage.py test core
```

---

## Tradeoffs & Limitations

1. **Polling vs WebSockets** — Chat uses 5-second polling for simplicity; production would use Django Channels or a WebSocket library
2. **localStorage vs httpOnly cookies** — JWT tokens stored in localStorage for coursework simplicity; production apps should use httpOnly cookies to prevent XSS
3. **SQLite** — Suitable for development/demo; production would use PostgreSQL
4. **Separate admin forms** — One form component per entity (not a generic builder) for code clarity
5. **No file validation** — Image upload accepts any file type; production would validate MIME type and file size
6. **No pagination** — List endpoints return all results; production would add page-based pagination
