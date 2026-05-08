# Primetrade Backend Assignment

A full-stack internship assignment project with FastAPI, JWT authentication, role-based access, task CRUD APIs, Swagger docs, Postgres support, and a basic frontend UI.

## Reviewer quick start

Use these steps if you want to test the project quickly.

```bash
git clone https://github.com/chetan2921/primetrade-assignment.git
cd primetrade-assignment
cp .env.example .env
docker compose up --build
```

Open these links:

- API health check: <http://localhost:8000/health>
- Swagger API docs: <http://localhost:8000/docs>
- OpenAPI JSON: <http://localhost:8000/api/v1/openapi.json>
- Frontend UI: open `frontend/index.html`, or serve it with the command in the frontend section below

Admin invite code for testing:

```text
primetrade admin
```

The Postman collection is here:

```text
docs/Primetrade_FastAPI_Assignment.postman_collection.json
```

## Features

- User registration and login with bcrypt password hashing
- JWT access tokens
- Role-based access for `user` and `admin`
- Task CRUD APIs
- API versioning under `/api/v1`
- Pydantic validation and centralized error responses
- SQLAlchemy models for a relational database
- Swagger docs at `/docs`
- Basic frontend in vanilla JS
- Docker Compose for Postgres and the API
- Postman collection in `docs/`

## Test flow

1. Register a normal user from the frontend.
2. Log in with that user.
3. Create, update, and delete a task from the dashboard.
4. Register another account with the admin invite code `primetrade admin`.
5. Log in as admin and call `GET /api/v1/users` from Swagger or Postman.

## Project structure

```text
backend/
  app/
    api/
    core/
    db/
    models/
    schemas/
    main.py
  tests/
frontend/
docs/
docker-compose.yml
```

## Run With Docker

Copy the example environment file:

```bash
cp .env.example .env
```

Start Postgres and the API:

```bash
docker compose up --build
```

Open these links:

- API: <http://localhost:8000>
- Swagger docs: <http://localhost:8000/docs>
- Frontend: open `frontend/index.html`, or serve it with `python3 -m http.server 5500`

## Run Locally Without Docker

Create a virtual environment:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Create a local `.env` file at the project root. For a quick local run, you can use SQLite.

```env
DATABASE_URL=sqlite:///./primetrade.db
SECRET_KEY=change-this-before-deployment
ADMIN_INVITE_CODE=primetrade admin
BACKEND_CORS_ORIGINS=http://localhost:5500,http://127.0.0.1:5500,http://localhost:8000
```

Start the API:

```bash
uvicorn app.main:app --reload
```

Open Swagger at <http://localhost:8000/docs>.

## Frontend

The frontend is intentionally simple. It uses the browser `fetch` API and stores the JWT in `sessionStorage`, so the token disappears when the browser tab session ends.

For the smoothest local test, serve the frontend folder:

```bash
cd frontend
python3 -m http.server 5500
```

Then open <http://localhost:5500>.

The frontend expects the API at:

```text
http://localhost:8000/api/v1
```

## Admin access

Registration creates a normal `user` account by default.

To create an admin, enter this code in the optional admin invite field on the registration form:

```text
primetrade admin
```

Admins can:

- List all users
- View, update, and delete any task

Users can:

- View and manage only their own tasks

## Main API routes

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/token
GET    /api/v1/users/me
GET    /api/v1/users
GET    /api/v1/tasks
POST   /api/v1/tasks
GET    /api/v1/tasks/{task_id}
PATCH  /api/v1/tasks/{task_id}
DELETE /api/v1/tasks/{task_id}
```

## Tests

From the `backend` folder:

```bash
pytest
```

The tests use SQLite, so they do not need Postgres.

Current backend test coverage checks:

- Registration and login
- Protected profile route
- Task create, update, list, and delete
- User isolation for task access
- Admin access to users and all tasks

## Documentation

- Swagger: <http://localhost:8000/docs>
- Postman collection: `docs/Primetrade_FastAPI_Assignment.postman_collection.json`
- Database schema: `docs/database_schema.md`
- Scalability note: `docs/scalability.md`

## Deployment notes

For production, set a strong `SECRET_KEY`, restrict CORS to your frontend domain, use Postgres, run database migrations, and put the API behind a reverse proxy or managed load balancer. See `docs/scalability.md` for the short scalability note requested in the assignment.
