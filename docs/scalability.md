# Scalability Note

This project starts as a modular FastAPI monolith. That is usually the right first step for an internship assignment because the auth, user, and task modules are still small enough to understand in one codebase.

## Current design

- Routes are versioned under `/api/v1`, so future breaking changes can move to `/api/v2`.
- Auth, users, tasks, schemas, models, database setup, and security helpers live in separate modules.
- The database layer uses SQLAlchemy, so local SQLite testing and production Postgres can use the same models.
- JWT authentication keeps API instances stateless. Multiple API containers can run behind a load balancer without sharing server-side sessions.
- Admin and user access rules are enforced in backend dependencies and task ownership checks, not only in the frontend.

## How I would scale it next

1. Add Alembic migrations before production deployment. `create_all()` is fine for this assignment, but migrations are better once data matters.
2. Run the API behind a load balancer with multiple Uvicorn or Gunicorn workers.
3. Use managed Postgres with indexes on common lookup fields like `users.email`, `tasks.owner_id`, and `tasks.status`.
4. Add Redis for short-lived cache data, rate limiting, and token deny lists if logout across devices is needed.
5. Add structured logging with request IDs, then ship logs to a central service.
6. Split modules into separate services only after there is a real scaling reason. For example, auth could become its own service if several products need the same identity system.

## Security notes

- Passwords are hashed with bcrypt through Passlib.
- JWTs include expiry and are signed with `SECRET_KEY`.
- CORS origins are configured through environment variables.
- Pydantic validates and trims user input at the API boundary.
- The frontend stores the JWT in `sessionStorage`, which is safer than long-lived local storage for this small demo.
