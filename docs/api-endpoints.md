# Job basket – API Endpoints Reference

Set your backend URL in `.env`:
```
VITE_API_BASE_URL=https://your-server.com
```

## Authentication
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register new user |
| POST | `/api/auth/login` | No | Login, returns JWT |
| GET | `/api/auth/me` | Yes | Get current user profile |

## Jobs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/jobs` | No | List jobs (supports `?search=&state=&qualification=&category=&page=&limit=&sort_by=`) |
| GET | `/api/jobs/:id` | No | Get job details |
| POST | `/api/jobs` | Admin | Create job |
| PUT | `/api/jobs/:id` | Admin | Update job |
| DELETE | `/api/jobs/:id` | Admin | Soft-delete job |

## Saved Jobs
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/saved-jobs` | Yes | List saved jobs |
| POST | `/api/saved-jobs` | Yes | Save a job (`{ job_id }`) |
| DELETE | `/api/saved-jobs/:jobId` | Yes | Unsave a job |

## Applications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/applications` | Yes | List applications |
| POST | `/api/applications` | Yes | Apply to job (`{ job_id }`) |

## Activity Tracking
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/activity` | Yes | Track action (`{ job_id, action }`) — actions: view, save, unsave, apply, share |

## Notifications
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/notifications` | Yes | List notifications |
| PATCH | `/api/notifications/:id/read` | Yes | Mark as read |
| PATCH | `/api/notifications/read-all` | Yes | Mark all as read |

## Recommendations
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/recommendations` | Yes | Get AI-recommended jobs |

## Admin
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/admin/stats` | Admin | Dashboard stats |
| GET | `/api/admin/users` | Admin | List users (`?page=`) |

## Auth Header
```
Authorization: Bearer <jwt_token>
```

## Response Format
All endpoints return JSON. List endpoints return `{ data: [...], total: number }`. Errors return `{ message: "..." }` with appropriate HTTP status codes.
