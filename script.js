let input = document.getElementById("goalInput");
let addBtn = document.getElementById("addBtn");
let list = document.getElementById("goalList");
let goalType = document.getElementById("goalType");
let progressBar = document.getElementById("progressBar");
let toast = document.getElementById("toast");

// Load previous goals
let goals = JSON.parse(localStorage.getItem("bucketGoals")) || [];
showGoals();

// Add goal
addBtn.addEventListener("click", addGoal);
input.addEventListener("keypress", (e) => { if(e.key === 'Enter') addGoal(); });

function addGoal() {
    let text = input.value.trim();
    if (text === "") return;

    let goal = {
        name: text,
        done: false,
        type: goalType.value
    };

    goals.push(goal);
    input.value = "";
    saveData();
    showGoals();
    showToast("Goal added! ✨");
}

// Display goals
function showGoals() {
    list.innerHTML = "";
    goals.forEach((g, index) => {
        let li = document.createElement("li");

        if (g.done) li.classList.add("completed");

        li.innerHTML = `
            <span class="goal-text">${g.type} ${g.name}</span>
            <div class="actions">
                <i class="fa-solid fa-check" onclick="toggleDone(${index})"></i>
                <i class="fa-solid fa-trash delete-btn" onclick="deleteGoal(${index})"></i>
            </div>
        `;

        list.appendChild(li);
        li.setAttribute("draggable", true);

        // Drag events
        li.addEventListener('dragstart', () => { li.classList.add('dragging'); });
        li.addEventListener('dragend', () => { li.classList.remove('dragging'); saveData(); showGoals(); });
    });

    // Update progress
    updateProgress();

    // Enable drag-and-drop
    enableDragDrop();
}

// Toggle done
function toggleDone(i) {
    goals[i].done = !goals[i].done;
    saveData();
    showGoals();
    showToast(goals[i].done ? "Congrats! Goal completed! 🎉" : "Goal marked incomplete!");
}

// Delete goal
function deleteGoal(i) {
    let li = list.children[i];
    li.style.opacity = 0;
    li.style.transform = "translateX(100%)";
    setTimeout(() => {
        goals.splice(i, 1);
        saveData();
        showGoals();
    }, 300);
}

// Save to localStorage
function saveData() {
    localStorage.setItem("bucketGoals", JSON.stringify(goals));
}

// Update progress bar
function updateProgress() {
    let doneCount = goals.filter(g => g.done).length;
    let percent = goals.length ? (doneCount / goals.length) * 100 : 0;
    progressBar.style.width = percent + "%";

    // Confetti if 100%
    if(percent === 100 && goals.length > 0) {
        confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.6 }
        });
        showToast("All goals completed! 🎉🎉");
    }
}

// Toast notification
function showToast(message) {
    toast.textContent = message;
    toast.style.opacity = 1;
    toast.style.transform = "translateX(-50%) translateY(0)";
    setTimeout(() => {
        toast.style.opacity = 0;
        toast.style.transform = "translateX(-50%) translateY(20px)";
    }, 2000);
}

// Drag and drop functionality
function enableDragDrop() {
    const draggables = document.querySelectorAll('#goalList li');
    const container = list;

    draggables.forEach(draggable => {
        draggable.addEventListener('dragover', (e) => {
            e.preventDefault();
            const afterElement = getDragAfterElement(container, e.clientY);
            const dragging = document.querySelector('.dragging');
            if (!afterElement) container.appendChild(dragging);
            else container.insertBefore(dragging, afterElement);
        });
    });
}

// Helper for drag-and-drop
function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll('li:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if(offset < 0 && offset > closest.offset) return { offset: offset, element: child };
        else return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}
