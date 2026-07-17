# Authentication API

JWT authentication endpoints for the Zanzibar Tourism Advertisement System.

## Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register/` | Create tourist account | No |
| POST | `/api/auth/login/` | Get access + refresh tokens | No |
| POST | `/api/auth/refresh/` | Get new access token | No |
| GET | `/api/auth/me/` | Get current user info | Yes |

---

## 1. Register (POST /api/auth/register/)

Creates a new tourist account. Role is always `tourist` (admin accounts must be created via Django Admin).

**Request:**

```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "tourist1",
    "email": "tourist1@example.com",
    "password": "StrongPass123!",
    "password2": "StrongPass123!",
    "first_name": "John",
    "last_name": "Doe"
  }'
```

**Response (201 Created):**

```json
{
  "user": {
    "id": 1,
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
  "tokens": {
    "refresh": "eyJhbGciOiJIUzI1NiIs...",
    "access": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

---

## 2. Login (POST /api/auth/login/)

Returns access + refresh tokens for valid credentials.

**Request:**

```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "tourist1",
    "password": "StrongPass123!"
  }'
```

**Response (200 OK):**

```json
{
  "user": {
    "id": 1,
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
  "tokens": {
    "refresh": "eyJhbGciOiJIUzI1NiIs...",
    "access": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

**Error Response (401 Unauthorized):**

```json
{
  "error": "Invalid credentials"
}
```

---

## 3. Refresh Token (POST /api/auth/refresh/)

Returns a new access token using a valid refresh token.

**Request:**

```bash
curl -X POST http://localhost:8000/api/auth/refresh/ \
  -H "Content-Type: application/json" \
  -d '{
    "refresh": "eyJhbGciOiJIUzI1NiIs..."
  }'
```

**Response (200 OK):**

```json
{
  "access": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

## 4. Get Current User (GET /api/auth/me/)

Returns the current logged-in user's info. Requires a valid access token.

**Request:**

```bash
curl -X GET http://localhost:8000/api/auth/me/ \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

**Response (200 OK):**

```json
{
  "id": 1,
  "username": "tourist1",
  "email": "tourist1@example.com",
  "first_name": "John",
  "last_name": "Doe",
  "profile": {
    "role": "tourist",
    "phone": "",
    "profile_picture": null
  }
}
```

**Error Response (401 Unauthorized):**

```json
{
  "detail": "Given token not valid for any token type"
}
```

---

## Usage Flow

1. **Register** a new account → get tokens
2. **Login** if you already have an account → get tokens
3. Use the **access token** in the `Authorization: Bearer <token>` header
4. When the access token expires, use **refresh** to get a new one

---

## Notes

- Access tokens expire after **60 minutes**
- Refresh tokens expire after **7 days**
- Admin accounts cannot be registered via API — use Django Admin (`/admin/`)
- All responses use JSON format
- Default permission is `AllowAny` for public endpoints, `IsAuthenticated` for `/me/`
