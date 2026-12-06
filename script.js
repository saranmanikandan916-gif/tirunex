
// Get HTML elements
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskCount = document.getElementById("task-count");
const emptyMessage = document.getElementById("empty-message");
const clearCompleted = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filter");

// Load saved tasks from localStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";
let editId = null;

// Save tasks in localStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        if (currentFilter === "active") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    filteredTasks.forEach(task => {
        const li = document.createElement("li");

        li.className = "task-item";
        if (task.completed) {
            li.classList.add("completed");
        }

        li.dataset.id = task.id;

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "complete-checkbox";
        checkbox.checked = task.completed;
        checkbox.setAttribute("aria-label", "Mark task as completed");

        const span = document.createElement("span");
        span.textContent = task.text;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.dataset.action = "edit";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";

        li.append(checkbox, span, editButton, deleteButton);
        taskList.appendChild(li);
    });

    const activeCount = tasks.filter(task => !task.completed).length;

    taskCount.textContent =
        `${activeCount} active task(s) | ${tasks.length} total`;

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    saveTasks();
}

// Add or update a task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    if (editId !== null) {
        const task = tasks.find(task => task.id === editId);

        if (task) {
            task.text = text;
        }

        editId = null;
        document.getElementById("add-btn").textContent = "Add Task";

    } else {
        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };

        tasks.push(newTask);
    }

    taskInput.value = "";
    displayTasks();
});

// Event delegation for task actions
taskList.addEventListener("click", function(event) {
    const li = event.target.closest(".task-item");

    if (!li) return;

    const id = Number(li.dataset.id);

    if (event.target.dataset.action === "edit") {
        const task = tasks.find(task => task.id === id);

        if (task) {
            taskInput.value = task.text;
            editId = id;

            document.getElementById("add-btn").textContent = "Update Task";
            taskInput.focus();
        }
    }

    if (event.target.dataset.action === "delete") {
        tasks = tasks.filter(task => task.id !== id);
        displayTasks();
    }
});

// Mark task as completed or active
taskList.addEventListener("change", function(event) {
    if (event.target.classList.contains("complete-checkbox")) {
        const li = event.target.closest(".task-item");
        const id = Number(li.dataset.id);

        const task = tasks.find(task => task.id === id);

        if (task) {
            task.completed = event.target.checked;
        }

        displayTasks();
    }
});

// Filter tasks
filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        displayTasks();
    });
});

// Delete all completed tasks
clearCompleted.addEventListener("click", function() {
    tasks = tasks.filter(task => !task.completed);
    displayTasks();
});

// Display saved tasks when the page loads
displayTasks();
