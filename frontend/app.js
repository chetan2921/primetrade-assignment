const API_BASE_URL = "http://localhost:8000/api/v1";

const state = {
  token: sessionStorage.getItem("accessToken"),
  currentUser: null,
  tasks: [],
};

const elements = {
  registerTab: document.querySelector("#register-tab"),
  loginTab: document.querySelector("#login-tab"),
  registerForm: document.querySelector("#register-form"),
  loginForm: document.querySelector("#login-form"),
  sessionTitle: document.querySelector("#session-title"),
  logoutButton: document.querySelector("#logout-button"),
  message: document.querySelector("#message"),
  taskForm: document.querySelector("#task-form"),
  taskId: document.querySelector("#task-id"),
  taskTitle: document.querySelector("#task-title"),
  taskDescription: document.querySelector("#task-description"),
  taskStatus: document.querySelector("#task-status"),
  taskSubmitButton: document.querySelector("#task-submit-button"),
  cancelEditButton: document.querySelector("#cancel-edit-button"),
  refreshButton: document.querySelector("#refresh-button"),
  emptyState: document.querySelector("#empty-state"),
  taskList: document.querySelector("#task-list"),
};

function showMessage(text, type = "success") {
  elements.message.textContent = text;
  elements.message.className = `message ${type}`;
}

function clearMessage() {
  elements.message.textContent = "";
  elements.message.className = "message hidden";
}

function getErrorMessage(errorBody) {
  if (typeof errorBody?.detail === "string") {
    return errorBody.detail;
  }
  if (Array.isArray(errorBody?.errors) && errorBody.errors.length > 0) {
    return errorBody.errors.map((error) => error.msg).join(", ");
  }
  return "Request failed. Please try again.";
}

async function apiRequest(path, options = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const body = await response.json();
  if (!response.ok) {
    throw new Error(getErrorMessage(body));
  }
  return body;
}

function setAuthTab(activeTab) {
  const isRegister = activeTab === "register";
  elements.registerTab.classList.toggle("active", isRegister);
  elements.loginTab.classList.toggle("active", !isRegister);
  elements.registerForm.classList.toggle("hidden", !isRegister);
  elements.loginForm.classList.toggle("hidden", isRegister);
  clearMessage();
}

function setTaskFormEnabled(enabled) {
  elements.taskTitle.disabled = !enabled;
  elements.taskDescription.disabled = !enabled;
  elements.taskStatus.disabled = !enabled;
  elements.taskSubmitButton.disabled = !enabled;
  elements.refreshButton.disabled = !enabled;
  elements.logoutButton.disabled = !enabled;
}

function resetTaskForm() {
  elements.taskId.value = "";
  elements.taskForm.reset();
  elements.taskSubmitButton.textContent = "Create task";
  elements.cancelEditButton.disabled = true;
}

function updateSessionView() {
  if (!state.currentUser) {
    elements.sessionTitle.textContent = "Not logged in";
    elements.emptyState.textContent = "Log in to view tasks.";
    elements.emptyState.classList.remove("hidden");
    elements.taskList.innerHTML = "";
    setTaskFormEnabled(false);
    resetTaskForm();
    return;
  }

  elements.sessionTitle.textContent = `${state.currentUser.full_name} (${state.currentUser.role})`;
  setTaskFormEnabled(true);
}

function renderTasks() {
  elements.taskList.innerHTML = "";
  elements.emptyState.classList.toggle("hidden", state.tasks.length > 0);
  if (state.tasks.length === 0) {
    elements.emptyState.textContent = "No tasks yet.";
    return;
  }

  for (const task of state.tasks) {
    const card = document.createElement("article");
    card.className = "task-card";
    card.innerHTML = `
      <div class="task-card-header">
        <h2>${escapeHtml(task.title)}</h2>
        <span class="status-pill">${task.status.replace("_", " ")}</span>
      </div>
      <p>${escapeHtml(task.description || "No description added.")}</p>
      <div class="task-card-actions">
        <button class="ghost-button" type="button" data-action="edit" data-id="${task.id}">Edit</button>
        <button class="danger-button" type="button" data-action="delete" data-id="${task.id}">Delete</button>
      </div>
    `;
    elements.taskList.appendChild(card);
  }
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

async function loadProfileAndTasks() {
  if (!state.token) {
    updateSessionView();
    return;
  }

  try {
    state.currentUser = await apiRequest("/users/me");
    state.tasks = await apiRequest("/tasks");
    updateSessionView();
    renderTasks();
  } catch (error) {
    sessionStorage.removeItem("accessToken");
    state.token = null;
    state.currentUser = null;
    state.tasks = [];
    updateSessionView();
    showMessage(error.message, "error");
  }
}

elements.registerTab.addEventListener("click", () => setAuthTab("register"));
elements.loginTab.addEventListener("click", () => setAuthTab("login"));

elements.registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();
  const payload = {
    full_name: document.querySelector("#register-name").value,
    email: document.querySelector("#register-email").value,
    password: document.querySelector("#register-password").value,
  };
  const adminInviteCode = document.querySelector("#register-admin-code").value.trim();
  if (adminInviteCode) {
    payload.admin_invite_code = adminInviteCode;
  }

  try {
    await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    elements.loginForm.querySelector("#login-email").value = payload.email;
    elements.loginForm.querySelector("#login-password").value = payload.password;
    setAuthTab("login");
    showMessage("Account created. Log in to continue.");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();
  const payload = {
    email: document.querySelector("#login-email").value,
    password: document.querySelector("#login-password").value,
  };

  try {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    state.token = data.access_token;
    sessionStorage.setItem("accessToken", state.token);
    showMessage("Logged in.");
    await loadProfileAndTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
});

elements.logoutButton.addEventListener("click", () => {
  sessionStorage.removeItem("accessToken");
  state.token = null;
  state.currentUser = null;
  state.tasks = [];
  updateSessionView();
  showMessage("Logged out.");
});

elements.taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();
  const taskId = elements.taskId.value;
  const payload = {
    title: elements.taskTitle.value,
    description: elements.taskDescription.value,
    status: elements.taskStatus.value,
  };

  try {
    await apiRequest(taskId ? `/tasks/${taskId}` : "/tasks", {
      method: taskId ? "PATCH" : "POST",
      body: JSON.stringify(payload),
    });
    resetTaskForm();
    state.tasks = await apiRequest("/tasks");
    renderTasks();
    showMessage(taskId ? "Task updated." : "Task created.");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

elements.cancelEditButton.addEventListener("click", resetTaskForm);

elements.refreshButton.addEventListener("click", async () => {
  clearMessage();
  try {
    state.tasks = await apiRequest("/tasks");
    renderTasks();
    showMessage("Tasks refreshed.");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

elements.taskList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const task = state.tasks.find((item) => item.id === Number(button.dataset.id));
  if (!task) {
    return;
  }

  if (button.dataset.action === "edit") {
    elements.taskId.value = task.id;
    elements.taskTitle.value = task.title;
    elements.taskDescription.value = task.description || "";
    elements.taskStatus.value = task.status;
    elements.taskSubmitButton.textContent = "Update task";
    elements.cancelEditButton.disabled = false;
    return;
  }

  try {
    await apiRequest(`/tasks/${task.id}`, { method: "DELETE" });
    state.tasks = state.tasks.filter((item) => item.id !== task.id);
    renderTasks();
    showMessage("Task deleted.");
  } catch (error) {
    showMessage(error.message, "error");
  }
});

setTaskFormEnabled(false);
loadProfileAndTasks();
