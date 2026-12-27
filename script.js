
"use strict";

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

const statuses = ["todo", "progress", "done"];

let draggedTaskId = null;

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Render tasks
function renderTasks() {

    statuses.forEach(status => {
        document.getElementById(status + "List").innerHTML = "";
    });

    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    tasks.forEach(task => {

        if (!task.title.toLowerCase().includes(search)) {
            return;
        }

        const card = document.createElement("div");

        card.className = "task-card";
        card.draggable = true;
        card.tabIndex = 0;
        card.dataset.id = task.id;

        const heading = document.createElement("h3");
        heading.textContent = task.title;

        const priority = document.createElement("span");
        priority.className = "priority priority-" + task.priority;
        priority.textContent = task.priority + " Priority";

        const date = document.createElement("p");
        date.className = "due-date";
        date.textContent = task.date
            ? "Due: " + task.date
            : "No due date";

        if (task.date && task.status !== "done") {
            const due = new Date(task.date + "T00:00:00");
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            if (due < today) {
                date.classList.add("overdue");
                date.textContent += " ⚠️ Overdue";
            }
        }

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const back = document.createElement("button");
        back.textContent = "← Move Back";
        back.dataset.action = "back";
        back.disabled = task.status === "todo";

        const next = document.createElement("button");
        next.textContent = "Move Forward →";
        next.dataset.action = "next";
        next.disabled = task.status === "done";

        const remove = document.createElement("button");
        remove.textContent = "Delete";
        remove.className = "delete-btn";
        remove.dataset.action = "delete";

        actions.append(back, next, remove);

        card.append(heading, priority, date, actions);

        document.getElementById(task.status + "List")
            .appendChild(card);
    });

    updateCounts();
}

// Update counts and progress
function updateCounts() {

    document.getElementById("todoCount").textContent =
        tasks.filter(t => t.status === "todo").length;

    document.getElementById("progressCount").textContent =
        tasks.filter(t => t.status === "progress").length;

    document.getElementById("doneCount").textContent =
        tasks.filter(t => t.status === "done").length;

    const total = tasks.length;

    const completed = tasks.filter(
        t => t.status === "done"
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("progressText").textContent =
        percentage + "% Completed (" + completed +
        " of " + total + " tasks)";
}

// Add new task
document.getElementById("taskForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        const title = document.getElementById("taskTitle")
            .value.trim();

        const priority = document.getElementById("taskPriority").value;

        const date = document.getElementById("taskDate").value;

        if (!title) return;

        tasks.push({
            id: Date.now().toString(),
            title: title,
            priority: priority,
            date: date,
            status: "todo"
        });

        saveTasks();
        renderTasks();

        this.reset();
    });

// Move and delete tasks using buttons
document.querySelector(".board")
    .addEventListener("click", function(event) {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const card = button.closest(".task-card");

        if (!card) return;

        const task = tasks.find(
            t => String(t.id) === card.dataset.id
        );

        if (!task) return;

        const index = statuses.indexOf(task.status);

        if (button.dataset.action === "delete") {

            tasks = tasks.filter(
                t => String(t.id) !== card.dataset.id
            );

        } else if (button.dataset.action === "next") {

            if (index < statuses.length - 1) {
                task.status = statuses[index + 1];
            }

        } else if (button.dataset.action === "back") {

            if (index > 0) {
                task.status = statuses[index - 1];
            }
        }

        saveTasks();
        renderTasks();
    });

// Live search
document.getElementById("searchInput")
    .addEventListener("input", renderTasks);

// Week 3: Import tasks from API
document.getElementById("importButton")
    .addEventListener("click", async function() {

        this.disabled = true;
        this.textContent = "Importing...";

        try {

            const response = await fetch(
                "https://jsonplaceholder.typicode.com/todos?_limit=5"
            );

            if (!response.ok) {
                throw new Error("API request failed");
            }

            const data = await response.json();

            const existingIds = new Set(
                tasks.map(task => String(task.id))
            );

            data.forEach(item => {

                const id = "api-" + item.id;

                if (existingIds.has(id)) return;

                tasks.push({
                    id: id,
                    title: item.title,
                    priority: "medium",
                    date: "",
                    status: item.completed ? "done" : "todo"
                });
            });

            saveTasks();
            renderTasks();

            alert("Tasks imported successfully!");

        } catch (error) {

            console.error(error);
            alert("Unable to import tasks. Check your internet.");

        } finally {

            this.disabled = false;
            this.textContent = "Import Tasks";
        }
    });

// Week 4: Drag start
document.querySelector(".board")
    .addEventListener("dragstart", function(event) {

        const card = event.target.closest(".task-card");

        if (!card) return;

        draggedTaskId = card.dataset.id;

        event.dataTransfer.effectAllowed = "move";

        event.dataTransfer.setData(
            "text/plain",
            draggedTaskId
        );

        card.classList.add("dragging");
    });

// Drag end
document.querySelector(".board")
    .addEventListener("dragend", function(event) {

        const card = event.target.closest(".task-card");

        if (card) {
            card.classList.remove("dragging");
        }

        document.querySelectorAll(".column")
            .forEach(column => {
                column.classList.remove("drag-over");
            });

        draggedTaskId = null;
    });

// Allow dropping on columns
document.querySelectorAll(".column")
    .forEach(column => {

        column.addEventListener("dragover", function(event) {

            event.preventDefault();

            event.dataTransfer.dropEffect = "move";

            this.classList.add("drag-over");
        });

        column.addEventListener("dragleave", function(event) {

            if (!this.contains(event.relatedTarget)) {
                this.classList.remove("drag-over");
            }
        });

        // Drop task
        column.addEventListener("drop", function(event) {

            event.preventDefault();

            this.classList.remove("drag-over");

            const id = event.dataTransfer.getData("text/plain")
                || draggedTaskId;

            const task = tasks.find(
                t => String(t.id) === id
            );

            if (!task) return;

            task.status = this.dataset.status;

            saveTasks();
            renderTasks();
        });
    });

// Initial display
renderTasks();
