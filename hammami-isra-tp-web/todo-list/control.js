const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const taskCounter = document.getElementById("task-counter");
const clearCompletedBtn = document.getElementById("clear-completed");
const filterBtns = document.querySelectorAll(".filter-btn");

let tasks = [];
let currentFilter = "all";

function loadTasks() {
  const stored = localStorage.getItem("tasks");
  if (stored) {
    tasks = JSON.parse(stored);
  }
  renderTasks();
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function addTask(text) {
  const task = {
    id: generateId(),
    text: text.trim(),
    completed: false,
  };
  tasks.push(task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

function editTask(id, newText) {
  const task = tasks.find((t) => t.id === id);
  if (task && newText.trim()) {
    task.text = newText.trim();
    saveTasks();
    renderTasks();
  }
}

function clearCompleted() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
}

function getFilteredTasks() {
  switch (currentFilter) {
    case "active":
      return tasks.filter((task) => !task.completed);
    case "completed":
      return tasks.filter((task) => task.completed);
    default:
      return tasks;
  }
}

function updateCounter() {
  const remaining = tasks.filter((task) => !task.completed).length;
  const text = remaining === 1 ? "tâche restante" : "tâches restantes";
  taskCounter.textContent = `${remaining} ${text}`;
}

function updateEmptyMessage() {
  const filtered = getFilteredTasks();
  emptyMessage.style.display = filtered.length === 0 ? "block" : "none";
}

function renderTasks() {
  taskList.innerHTML = "";
  const filtered = getFilteredTasks();

  filtered.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      `Marquer "${task.text}" comme ${
        task.completed ? "non terminée" : "terminée"
      }`
    );
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const span = document.createElement("span");
    span.className = "task-text";
    span.textContent = task.text;

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "task-actions";

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Modifier";
    editBtn.addEventListener("click", () => enableEdit(task.id, li));

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Supprimer";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(actionsDiv);
    taskList.appendChild(li);
  });

  updateCounter();
  updateEmptyMessage();
}

function enableEdit(id, liElement) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  const span = liElement.querySelector(".task-text");
  const actionsDiv = liElement.querySelector(".task-actions");

  const input = document.createElement("input");
  input.type = "text";
  input.className = "task-text-input";
  input.value = task.text;
  input.setAttribute("aria-label", "Modifier la tâche");

  span.replaceWith(input);
  input.focus();
  input.select();

  const saveBtn = document.createElement("button");
  saveBtn.className = "edit-btn";
  saveBtn.textContent = "Sauvegarder";
  saveBtn.style.backgroundColor = "var(--success-color)";

  const cancelBtn = document.createElement("button");
  cancelBtn.className = "delete-btn";
  cancelBtn.textContent = "Annuler";

  actionsDiv.innerHTML = "";
  actionsDiv.appendChild(saveBtn);
  actionsDiv.appendChild(cancelBtn);

  saveBtn.addEventListener("click", () => {
    editTask(id, input.value);
  });

  cancelBtn.addEventListener("click", () => {
    renderTasks();
  });

  input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      editTask(id, input.value);
    }
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      renderTasks();
    }
  });
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value;

  if (text.trim()) {
    addTask(text);
    taskInput.value = "";
    taskInput.focus();
  }
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

clearCompletedBtn.addEventListener("click", clearCompleted);

loadTasks();
