from fastapi.testclient import TestClient


def register_user(
    client: TestClient,
    email: str = "user@example.com",
    password: str = "password123",
    admin_invite_code: str | None = None,
) -> dict:
    payload = {
        "email": email,
        "full_name": "Test User",
        "password": password,
    }
    if admin_invite_code:
        payload["admin_invite_code"] = admin_invite_code
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    return response.json()


def login_user(
    client: TestClient,
    email: str = "user@example.com",
    password: str = "password123",
) -> str:
    response = client.post("/api/v1/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200
    return response.json()["access_token"]


def auth_header(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}


def test_user_can_register_login_and_read_profile(client: TestClient) -> None:
    user = register_user(client)
    assert user["email"] == "user@example.com"
    assert user["role"] == "user"

    token = login_user(client)
    response = client.get("/api/v1/users/me", headers=auth_header(token))

    assert response.status_code == 200
    assert response.json()["email"] == "user@example.com"


def test_user_can_manage_own_tasks(client: TestClient) -> None:
    register_user(client)
    token = login_user(client)

    create_response = client.post(
        "/api/v1/tasks",
        json={"title": "Write API docs", "description": "Add Swagger and Postman links"},
        headers=auth_header(token),
    )
    assert create_response.status_code == 201
    task_id = create_response.json()["id"]

    update_response = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"status": "done"},
        headers=auth_header(token),
    )
    assert update_response.status_code == 200
    assert update_response.json()["status"] == "done"

    list_response = client.get("/api/v1/tasks", headers=auth_header(token))
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1

    delete_response = client.delete(f"/api/v1/tasks/{task_id}", headers=auth_header(token))
    assert delete_response.status_code == 204


def test_user_cannot_access_another_users_task(client: TestClient) -> None:
    register_user(client, email="owner@example.com")
    owner_token = login_user(client, email="owner@example.com")
    task_response = client.post(
        "/api/v1/tasks",
        json={"title": "Private task"},
        headers=auth_header(owner_token),
    )
    task_id = task_response.json()["id"]

    register_user(client, email="other@example.com")
    other_token = login_user(client, email="other@example.com")
    response = client.get(f"/api/v1/tasks/{task_id}", headers=auth_header(other_token))

    assert response.status_code == 403


def test_admin_can_list_users_and_all_tasks(client: TestClient) -> None:
    register_user(client, email="member@example.com")
    member_token = login_user(client, email="member@example.com")
    client.post("/api/v1/tasks", json={"title": "Member task"}, headers=auth_header(member_token))

    register_user(
        client,
        email="admin@example.com",
        admin_invite_code="primetrade admin",
    )
    admin_token = login_user(client, email="admin@example.com")

    users_response = client.get("/api/v1/users", headers=auth_header(admin_token))
    tasks_response = client.get("/api/v1/tasks", headers=auth_header(admin_token))

    assert users_response.status_code == 200
    assert len(users_response.json()) == 2
    assert tasks_response.status_code == 200
    assert len(tasks_response.json()) == 1
