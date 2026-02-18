const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyMessage = document.getElementById("emptyMessage");
const filterButtons = document.querySelectorAll(".filter-btn");
const clearAllBtn = document.getElementById("clearAllBtn");
const themeToggle = document.getElementById("themeToggle");

// Keep tasks in memory and in localStorage.
let tasks = [];
let currentFilter = "all";

const STORAGE_KEY = "smart-task-manager";
const THEME_KEY = "smart-task-manager-theme";

// Persist tasks for future visits.
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// Load tasks when the page starts.
function loadTasks() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    tasks = JSON.parse(stored);
  } else {
    tasks = [];
  }
}

function saveTheme(isDark) {
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.setAttribute("aria-pressed", "true");
  }
}

function updateTaskCount() {
  taskCount.textContent = `Total tasks: ${tasks.length}`;
}

function updateEmptyMessage(visible) {
  emptyMessage.style.display = visible ? "block" : "none";
}

function getFilteredTasks() {
  const filtered = [];
  for (let i = 0; i < tasks.length; i += 1) {
    const task = tasks[i];
    if (currentFilter === "completed" && task.completed) {
      filtered.push(task);
    } else if (currentFilter === "pending" && !task.completed) {
      filtered.push(task);
    } else if (currentFilter === "all") {
      filtered.push(task);
    }
  }
  return filtered;
}

// Render the list based on the current filter.
function renderTasks() {
  taskList.innerHTML = "";
  const visibleTasks = getFilteredTasks();

  updateTaskCount();
  updateEmptyMessage(tasks.length === 0);

  for (let i = 0; i < visibleTasks.length; i += 1) {
    const task = visibleTasks[i];

    const listItem = document.createElement("li");
    listItem.className = "task-item";

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    if (task.completed) {
      taskText.classList.toggle("completed");
    }

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const completeBtn = document.createElement("button");
    completeBtn.className = "action-btn complete";
    completeBtn.textContent = task.completed ? "Undo" : "Done";

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn delete";
    deleteBtn.textContent = "Delete";

    completeBtn.addEventListener("click", () => {
      task.completed = !task.completed;
      saveTasks();
      renderTasks();
    });

    deleteBtn.addEventListener("click", () => {
      const index = tasks.findIndex((item) => item.id === task.id);
      if (index !== -1) {
        tasks.splice(index, 1);
      }
      listItem.remove();
      saveTasks();
      renderTasks();
    });

    actions.appendChild(completeBtn);
    actions.appendChild(deleteBtn);

    listItem.appendChild(taskText);
    listItem.appendChild(actions);

    taskList.appendChild(listItem);
  }
}

// Validate input and push a new task object.
function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    taskInput.focus();
  } else {
    const newTask = {
      id: Date.now(),
      text,
      completed: false,
    };
    tasks.push(newTask);
    taskInput.value = "";
    saveTasks();
    renderTasks();
  }
}

function setFilter(filter) {
  currentFilter = filter;
  for (let i = 0; i < filterButtons.length; i += 1) {
    const button = filterButtons[i];
    button.classList.toggle("active", button.dataset.filter === filter);
  }
  renderTasks();
}

// Click and Enter key both add tasks.
addTaskBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

for (let i = 0; i < filterButtons.length; i += 1) {
  const button = filterButtons[i];
  button.addEventListener("click", () => {
    setFilter(button.dataset.filter);
  });
}

clearAllBtn.addEventListener("click", () => {
  tasks = [];
  saveTasks();
  renderTasks();
});

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.toggle("dark");
  themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
  saveTheme(isDark);
});

loadTasks();
loadTheme();
renderTasks();
