# Database Schema

The API uses two tables: `users` and `tasks`.

## users

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key |
| `email` | string | Unique, indexed |
| `full_name` | string | Required |
| `hashed_password` | string | Bcrypt hash |
| `role` | enum | `user` or `admin` |
| `is_active` | boolean | Used to disable accounts without deleting them |
| `created_at` | datetime | Created timestamp |

## tasks

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key |
| `title` | string | Required, indexed |
| `description` | text | Optional |
| `status` | string | `todo`, `in_progress`, or `done` |
| `owner_id` | integer | Foreign key to `users.id` |
| `created_at` | datetime | Created timestamp |
| `updated_at` | datetime | Updated timestamp |

## Relationship

One user can own many tasks. Deleting a user deletes the user's tasks through the SQLAlchemy relationship cascade.
