const modal = document.getElementById("taskModal");
const addTaskBtn = document.getElementById("addTaskBtn");
const saveTask = document.getElementById("saveTask");
const cancelTask = document.getElementById("cancelTask");

const titleInput = document.getElementById("title");
const descInput = document.getElementById("description");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");
const searchInput = document.getElementById("search");

let tasks = JSON.parse(localStorage.getItem("kanbanTasks")) || [];

let editId = null;

addTaskBtn.onclick = () => {
    modal.style.display = "flex";
    clearForm();
};

cancelTask.onclick = () => {
    modal.style.display = "none";
};

saveTask.onclick = () => {

    if(titleInput.value.trim()===""){
        alert("Enter Task Title");
        return;
    }

    if(editId){

        const task = tasks.find(t=>t.id===editId);

        task.title=titleInput.value;
        task.description=descInput.value;
        task.priority=priorityInput.value;
        task.date=dueDateInput.value;

        editId=null;

    }else{

        tasks.push({

            id:Date.now(),

            title:titleInput.value,

            description:descInput.value,

            priority:priorityInput.value,

            date:dueDateInput.value,

            status:"backlog"

        });

    }

    saveData();

    renderTasks();

    modal.style.display="none";

};

function clearForm(){

    titleInput.value="";

    descInput.value="";

    priorityInput.value="Medium";

    dueDateInput.value="";

}

function saveData(){

    localStorage.setItem("kanbanTasks",JSON.stringify(tasks));

}

function renderTasks(){

    document.querySelectorAll(".task-list").forEach(col=>{

        col.innerHTML="";

    });

    tasks.forEach(task=>{

        createCard(task);

    });

    updateCounts();

    enableDrag();

}
function createCard(task){

    const card=document.createElement("div");

    card.className="task";

    card.draggable=true;

    card.dataset.id=task.id;

    let priorityClass="medium";

    if(task.priority==="High") priorityClass="high";
    if(task.priority==="Low") priorityClass="low";

    card.innerHTML=`

        <h3>${task.title}</h3>

        <p>${task.description}</p>

        <span class="priority ${priorityClass}">
            ${task.priority}
        </span>

        <div class="date">
            📅 ${task.date || "No Due Date"}
        </div>

        <div class="actions">

            <button class="edit">
                Edit
            </button>

            <button class="delete">
                Delete
            </button>

        </div>

    `;

    card.querySelector(".edit").onclick=()=>{

        editId=task.id;

        titleInput.value=task.title;
        descInput.value=task.description;
        priorityInput.value=task.priority;
        dueDateInput.value=task.date;

        modal.style.display="flex";

    };

    card.querySelector(".delete").onclick=()=>{

        if(confirm("Delete this task?")){

            tasks=tasks.filter(t=>t.id!==task.id);

            saveData();

            renderTasks();

        }

    };

    document.getElementById(task.status).appendChild(card);

}

function updateCounts(){

    document.getElementById("totalTasks").textContent=tasks.length;

    document.getElementById("progressTasks").textContent=
        tasks.filter(t=>t.status==="progress").length;

    document.getElementById("doneTasks").textContent=
        tasks.filter(t=>t.status==="done").length;

    document.querySelectorAll(".column").forEach(column=>{

        const status=column.dataset.column;

        const total=tasks.filter(t=>t.status===status).length;

        column.querySelector(".count").textContent=total;

    });

}

searchInput.addEventListener("keyup",()=>{

    const value=searchInput.value.toLowerCase();

    document.querySelectorAll(".task").forEach(card=>{

        card.style.display=
            card.innerText.toLowerCase().includes(value)
            ? "block"
            : "none";

    });

});
function enableDrag() {

    const cards = document.querySelectorAll(".task");

    const lists = document.querySelectorAll(".task-list");

    cards.forEach(card => {

        card.addEventListener("dragstart", () => {
            card.classList.add("dragging");
        });

        card.addEventListener("dragend", () => {

            card.classList.remove("dragging");

            saveData();

            updateCounts();

        });

    });

    lists.forEach(list => {

        list.addEventListener("dragover", e => {

            e.preventDefault();

            list.classList.add("drag-over");

        });

        list.addEventListener("dragleave", () => {

            list.classList.remove("drag-over");

        });

        list.addEventListener("drop", () => {

            list.classList.remove("drag-over");

            const card = document.querySelector(".dragging");

            if (!card) return;

            list.appendChild(card);

            const id = Number(card.dataset.id);

            const task = tasks.find(t => t.id === id);

            if (task) {

                task.status = list.id;

                saveData();

                updateCounts();

            }

        });

    });

}

window.onclick = function (e) {

    if (e.target === modal) {

        modal.style.display = "none";

    }

};

renderTasks();