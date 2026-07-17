# Frontend — Complete Route Reference

## All Routes

### Public Routes (no login required)

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | `HomePage` | Hero section, featured places/tours, latest blog posts |
| `/places` | `PlacesPage` | Browse all active places |
| `/places/:id` | `PlaceDetailPage` | Place detail + list of tours at that place |
| `/tours` | `ToursPage` | All active tours with filter-by-place dropdown |
| `/tours/:id` | `TourDetailPage` | Full tour detail, addons, "Book This Tour" button |
| `/blog` | `BlogListPage` | Published blog posts with search bar |
| `/blog/:id` | `BlogDetailPage` | Full blog post content |
| `/login` | `LoginPage` | Login form |
| `/register` | `RegisterPage` | Tourist registration form |

### Protected Tourist Routes (login required)

| Route | Component | Description |
|-------|-----------|-------------|
| `/tours/:id/book` | `BookingFormPage` | Date, participants, addons, live price, submit |
| `/my-bookings` | `MyBookingsPage` | List bookings with status badges + chat panel |

---

## API Endpoints Called per Page

### Public

| Page | API Calls |
|------|-----------|
| HomePage | `GET /api/places/` (top 3), `GET /api/tours/` (top 3), `GET /api/blog/` (top 3) |
| PlacesPage | `GET /api/places/` |
| PlaceDetailPage | `GET /api/places/:id/` (includes nested tours) |
| ToursPage | `GET /api/tours/` (optional `?place=<id>`), `GET /api/places/` (filter dropdown) |
| TourDetailPage | `GET /api/tours/:id/` (includes nested place + addons) |
| BlogListPage | `GET /api/blog/` (optional `?search=<query>`) |
| BlogDetailPage | `GET /api/blog/:id/` |
| LoginPage | `POST /api/auth/login/` |
| RegisterPage | `POST /api/auth/register/` |

### Authenticated

| Page | API Calls |
|------|-----------|
| BookingFormPage | `GET /api/tours/:id/` (tour + addons for price calc), `POST /api/bookings/create/` |
| MyBookingsPage | `GET /api/bookings/my/`, `GET /api/chat/:id/messages/` (polling), `POST /api/chat/:id/messages/` |
| Navbar (when logged in) | `GET /api/auth/me/` (on mount, to verify token) |

---

## File Structure

```
src/
  api/
    axiosClient.js       — Axios instance (baseURL: http://localhost:8000/api)
    auth.js              — loginUser(), registerUser(), fetchMe(), refreshToken()
    bookings.js          — createBooking(), getMyBookings()
    chat.js              — getMessages(), sendMessage()
    places.js            — getPlaces(), getPlace(id)
    tours.js             — getTours(params), getTour(id), getTourAddons(tourId)
    blog.js              — getBlogPosts(params), getBlogPost(id)
  components/
    ChatPanel.jsx        — Reusable chat panel (polls every 5 seconds)
    Footer.jsx           — 3-column footer with site info
    LoadingSpinner.jsx   — Animated amber spinner
    Navbar.jsx           — Auth-aware sticky nav (Login/Logout toggle)
    ProtectedRoute.jsx   — Redirects to /login if not authenticated
  context/
    AuthContext.jsx      — JWT + user state, login/register/logout, localStorage
  pages/
    BlogDetailPage.jsx   — Full blog post
    BlogListPage.jsx     — Searchable blog post grid
    BookingFormPage.jsx  — Date, participants, addons, live price calc
    HomePage.jsx         — Hero + 3 featured sections
    LoginPage.jsx        — Login form with error handling
    MyBookingsPage.jsx   — Booking list + expandable chat panels
    PlaceDetailPage.jsx  — Place info + nested tour list
    PlacesPage.jsx       — Grid of place cards
    RegisterPage.jsx     — Registration form with field validation
    TourDetailPage.jsx   — Full tour detail + addons + book button
    ToursPage.jsx        — Filterable tour grid
  App.jsx                — BrowserRouter + AuthProvider + all routes
  main.jsx               — React entry point
  index.css              — Tailwind CSS import + amber theme
```

---

## Chat Polling

The `ChatPanel` component polls `GET /api/chat/{booking_id}/messages/` every **5 seconds** using `setInterval`. This is a deliberate tradeoff:

- **Why polling instead of WebSockets?** WebSockets (Django Channels) require additional infrastructure (ASGI server, channel layers) that is out of scope for this coursework. Polling is simple, reliable, and sufficient for a demo.
- **5-second interval** balances responsiveness with server load. The chat is not a real-time messaging app — it's for tourist-admin booking questions.
- The component cleans up the interval on unmount and on `bookingId` change.

---

## Design Notes

- **Color palette:** Warm amber/orange tones (Zanzibar beach feel) with stone neutrals
- **All API calls** go through `src/api/*.js` — no inline axios calls in components
- **Loading states:** Spinner shown while data fetches
- **Empty states:** "No tours found", "No places available yet", etc.
- **Auth:** JWT tokens stored in localStorage (see `AuthContext.jsx` comments for why this is acceptable for coursework)
- **ProtectedRoute:** Wraps `/tours/:id/book` and `/my-bookings`, redirects to `/login`
