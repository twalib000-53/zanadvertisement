# Blog API Reference

## Overview

The blog system allows admins to publish tourism articles and news. Public users can browse published posts and search by title or content.

---

## Endpoints Summary

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/blog/` | List published posts (public) | None |
| GET | `/api/blog/{id}/` | View single published post (public) | None |
| POST | `/api/blog/` | Create a new post | Admin |
| PUT | `/api/blog/{id}/` | Full update of a post | Admin |
| PATCH | `/api/blog/{id}/` | Partial update of a post | Admin |
| DELETE | `/api/blog/{id}/` | Delete a post | Admin |

---

## 1. List Published Posts (GET /api/blog/)

**Public.** Returns only posts with `status='published'`, ordered by `published_at` descending.

### Query Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| search | string | Case-insensitive search on `title` and `content` fields |

### Request

```bash
GET /api/blog/
GET /api/blog/?search=beaches
```

### Response (200 OK)

```json
[
  {
    "id": 1,
    "title": "Best Beaches in Zanzibar",
    "slug": "best-beaches-zanzibar",
    "author_name": "admin",
    "image": null,
    "status": "published",
    "published_at": "2026-01-15T10:00:00Z",
    "created_at": "2026-01-14T08:30:00Z"
  }
]
```

Draft posts are never returned by this endpoint.

---

## 2. View Post Detail (GET /api/blog/{id}/)

**Public.** Returns full content of a published post. Returns 404 if the post is a draft or does not exist.

### Request

```bash
GET /api/blog/1/
```

### Response (200 OK)

```json
{
  "id": 1,
  "title": "Best Beaches in Zanzibar",
  "slug": "best-beaches-zanzibar",
  "author_name": "admin",
  "content": "Discover the most beautiful beaches on the island...",
  "image": null,
  "status": "published",
  "published_at": "2026-01-15T10:00:00Z",
  "created_at": "2026-01-14T08:30:00Z",
  "updated_at": "2026-01-15T10:00:00Z"
}
```

### Error Response

**404 Not Found** — post does not exist or is a draft.

---

## 3. Create Post (POST /api/blog/)

**Admin only.** Creates a new blog post. The `author` is automatically set to the logged-in admin user.

### Request

```bash
POST /api/blog/
Authorization: Bearer ADMIN_ACCESS_TOKEN
Content-Type: application/json

{
  "title": "New Tour Announcement",
  "slug": "new-tour-announcement",
  "content": "We have a brand new tour available for booking.",
  "status": "published"
}
```

### Request Body

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | **Yes** | Post title (max 250 chars) |
| slug | string | **Yes** | URL-friendly slug (must be unique) |
| content | string | **Yes** | Full post content |
| image | file | No | Cover image upload |
| status | string | No | `draft` (default) or `published` |
| published_at | datetime | No | Publication timestamp |

### Response (201 Created)

Returns the created post using the detail serializer.

### Error Responses

**400 Bad Request** — missing required fields or duplicate slug:
```json
{
  "slug": ["blog post with this slug already exists."]
}
```

---

## 4. Update Post (PUT /api/blog/{id}/)

**Admin only.** Full update of a blog post. All fields are required.

### Request

```bash
PUT /api/blog/1/
Authorization: Bearer ADMIN_ACCESS_TOKEN
Content-Type: application/json

{
  "title": "Updated Title",
  "slug": "best-beaches-zanzibar",
  "content": "Updated content here.",
  "status": "published"
}
```

### Response (200 OK)

Returns the updated post.

---

## 5. Partial Update Post (PATCH /api/blog/{id}/)

**Admin only.** Update only specific fields.

### Request

```bash
PATCH /api/blog/1/
Authorization: Bearer ADMIN_ACCESS_TOKEN
Content-Type: application/json

{
  "status": "draft"
}
```

### Response (200 OK)

Returns the updated post.

---

## 6. Delete Post (DELETE /api/blog/{id}/)

**Admin only.** Permanently deletes the post.

### Request

```bash
DELETE /api/blog/1/
Authorization: Bearer ADMIN_ACCESS_TOKEN
```

### Response (204 No Content)

---

## Permissions Summary

| Endpoint | Public | Tourist | Admin |
|----------|--------|---------|-------|
| GET /api/blog/ | ✅ | ✅ | ✅ |
| GET /api/blog/{id}/ | ✅ | ✅ | ✅ |
| POST /api/blog/ | ❌ | ❌ | ✅ |
| PUT /api/blog/{id}/ | ❌ | ❌ | ✅ |
| PATCH /api/blog/{id}/ | ❌ | ❌ | ✅ |
| DELETE /api/blog/{id}/ | ❌ | ❌ | ✅ |
