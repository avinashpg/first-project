const API = "/api/tasks";

let tasks = [];
let currentFilter = "all";

const form = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");

async function loadTasks() {
    try {
        const response = await fetch(API);
        if (!response.ok) throw new Error("Unable to load tasks");

        tasks = await response.json();
        displayTasks();
    } catch (error) {
        alert(error.message);
    }
}

form.addEventListener("submit", async function(e) {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const description = document.getElementById("description").value.trim();

    if (!title) return;

    const response = await fetch(API, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({title, description})
    });

    if (!response.ok) {
        alert("Unable to add task");
        return;
    }

    form.reset();
    loadTasks();
});

function displayTasks() {
    taskList.replaceChildren();

    const filtered = tasks.filter(task => {
        if (currentFilter === "pending")
            return !task.is_completed;

        if (currentFilter === "completed")
            return task.is_completed;

        return true;
    });

    filtered.forEach(task => {
        const li = document.createElement("li");

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("strong");
        title.textContent = task.title;

        if (task.is_completed) {
            title.className = "completed";
        }

        info.appendChild(title);

        if (task.description) {
            const description = document.createElement("div");
            description.className = "task-description";
            description.textContent = task.description;
            info.appendChild(description);
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = Boolean(task.is_completed);
        checkbox.style.width = "auto";

        checkbox.addEventListener("change", () => toggleTask(task.id));

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.onclick = () => editTask(task);

        const del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = () => deleteTask(task.id);

        li.append(checkbox, info, edit, del);
        taskList.appendChild(li);
    });
}

async function toggleTask(id) {
    await fetch(`${API}/${id}/complete`, {
        method: "PATCH"
    });

    loadTasks();
}

async function editTask(task) {
    const title = prompt("Enter new task title:", task.title);

    if (title === null || !title.trim()) return;

    const description = prompt(
        "Enter description:",
        task.description || ""
    );

    if (description === null) return;

    await fetch(`${API}/${task.id}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || null,
            is_completed: task.is_completed
        })
    });

    loadTasks();
}

async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;

    await fetch(`${API}/${id}`, {
        method: "DELETE"
    });

    loadTasks();
}

function filterTasks(filter) {
    currentFilter = filter;
    displayTasks();
}

loadTasks();
