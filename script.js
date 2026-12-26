
let tasks = [
    {
        id: 1,
        title: "Design Homepage",
        description: "Create the initial homepage layout.",
        priority: "High",
        status: "todo"
    },
    {
        id: 2,
        title: "Prepare Documentation",
        description: "Write basic project documentation.",
        priority: "Low",
        status: "todo"
    },
    {
        id: 3,
        title: "Build Navigation Bar",
        description: "Develop a clean navigation section.",
        priority: "Medium",
        status: "progress"
    },
    {
        id: 4,
        title: "Style Task Cards",
        description: "Improve card design using CSS.",
        priority: "High",
        status: "progress"
    },
    {
        id: 5,
        title: "Project Planning",
        description: "Finalize project requirements.",
        priority: "Low",
        status: "done"
    },
    {
        id: 6,
        title: "Create Project Folder",
        description: "Set up project file structure.",
        priority: "Medium",
        status: "done"
    }
];



const statuses = ["todo", "progress", "done"];

function renderTasks() {


    document.querySelectorAll(".column").forEach(column => {

        column.querySelectorAll(".task-card").forEach(card => {
            card.remove();
        });

    });

    tasks.forEach(task => {

        const card = document.createElement("article");

        card.className = "task-card";

        card.innerHTML = `
            <span class="priority priority-${task.priority.toLowerCase()}">
                ${task.priority.toUpperCase()}
            </span>

            <h4>${task.title}</h4>

            <p>${task.description}</p>

            <div class="task-footer">

                <span>👤 Kowshick</span>

                <div class="task-actions">

                    <button
                        type="button"
                        data-action="left"
                        data-id="${task.id}"
                        ${task.status === "todo" ? "disabled" : ""}
                    >←</button>

                    <button
                        type="button"
                        data-action="right"
                        data-id="${task.id}"
                        ${task.status === "done" ? "disabled" : ""}
                    >→</button>

                    <button
                        type="button"
                        data-action="delete"
                        data-id="${task.id}"
                    >Delete</button>

                </div>

            </div>
        `;

        const column = document.querySelector(
            ".column." + task.status
        );

        if (column) {
            column.appendChild(card);
        }

    });

    statuses.forEach(status => {

        const count = tasks.filter(task => {
            return task.status === status;
        }).length;

        const column = document.querySelector(
            ".column." + status
        );

        if (column) {
            column.querySelector(".count").textContent = count;
        }

    });

}

const taskForm = document.querySelector("#task-form");

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const titleInput = document.querySelector("#task-title");

    const priorityInput = document.querySelector("#task-priority");

    const title = titleInput.value.trim();

    const priority = priorityInput.value;

    if (title === "") {

        alert("Please enter a task name!");

        return;

    }

    const newTask = {

        id: Date.now(),

        title: title,

        description: "New task added to your workspace.",

        priority: priority,

        status: "todo"

    };

    tasks.push(newTask);

    taskForm.reset();

    renderTasks();

});
document.querySelector(".board").addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const taskId = Number(button.dataset.id);

    const action = button.dataset.action;

    const task = tasks.find(task => task.id === taskId);

    if (!task) {
        return;
    }

    const currentIndex = statuses.indexOf(task.status);

    if (action === "right") {

        if (currentIndex < statuses.length - 1) {

            task.status = statuses[currentIndex + 1];

        }

    }



    else if (action === "left") {

        if (currentIndex > 0) {

            task.status = statuses[currentIndex - 1];

        }

    }

    else if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) {
            return;
        }

        tasks = tasks.filter(task => task.id !== taskId);

    }

    renderTasks();

});



renderTasks();

console.log("TaskFlow Week 2 is running successfully!");
function saveTasks() {
    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );
}
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem("tasks");

        tasks = savedTasks ? JSON.parse(savedTasks) : [];

        if (!Array.isArray(tasks)) {
            tasks = [];
        }
    } catch (error) {
        console.error("Error loading tasks:", error);
        tasks = [];
    }

    renderTasks();
}
document.addEventListener("DOMContentLoaded", loadTasks);

const importBtn = document.getElementById("importBtn");
const importMessage = document.getElementById("importMessage");

importBtn.addEventListener("click", async function () {

    importBtn.disabled = true;
    importMessage.textContent = "Importing...";

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const data = await response.json();

        const importedTasks = data.map(item => ({
            id: Date.now() + Math.random(),
            title: item.title,
            status: item.completed ? "done" : "todo"
        }));

        tasks.push(...importedTasks);

        saveTasks();
        renderTasks();

        importMessage.textContent =
            "Successfully imported 5 tasks!";

    } catch (error) {

        importMessage.textContent =
            "Unable to import tasks. Please try again.";

    } finally {
        importBtn.disabled = false;
    }

});

const searchInput = document.getElementById("searchInput");

searchInput.addEventListener("input", function () {

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    renderTasks(filteredTasks);

});
