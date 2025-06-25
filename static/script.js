window.onload = function () {
    const toggleBtn = document.getElementById('darkModeToggle');

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            document.body.classList.toggle('dark');
            localStorage.setItem('darkMode', document.body.classList.contains('dark'));
        });
    }

    if (localStorage.getItem('darkMode') === 'true') {
        document.body.classList.add('dark');
    }

    document.getElementById('taskInput').addEventListener('keypress', function (e) {
        if (e.key === 'Enter') addTask();
    });

    renderTasks();
};

async function addTask() {
    const taskInput = document.getElementById('taskInput');
    const dueDateInput = document.getElementById('dueDate');
    const title = taskInput.value.trim();
    const due_date = dueDateInput.value;

    if (title === '') return;

    await fetch('/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, due_date })
    });

    taskInput.value = '';
    dueDateInput.value = '';
    renderTasks();
}

async function renderTasks() {
    const taskList = document.getElementById('taskList');
    if (!taskList) return;

    const response = await fetch('/tasks');
    const tasks = await response.json();

    taskList.innerHTML = '';

    if (tasks.length === 0) {
        const emptyMsg = document.createElement('li');
        emptyMsg.textContent = "No tasks yet!";
        emptyMsg.style.textAlign = "center";
        taskList.appendChild(emptyMsg);
        return;
    }

    tasks.forEach(task => {
        const li = document.createElement('li');
        if (task.completed) li.classList.add('completed');

        const span = document.createElement('span');
        span.textContent = task.title;
        span.onclick = () => completeTask(task.id);

        li.appendChild(span);

        if (task.due_date) {
            const small = document.createElement('small');
            small.textContent = `Due: ${task.due_date}`;
            li.appendChild(small);
        }

        const btn = document.createElement('button');
        btn.textContent = '❌';
        btn.className = 'delete-btn';
        btn.onclick = () => deleteTask(task.id);

        li.appendChild(btn);
        taskList.appendChild(li);
    });
}

async function deleteTask(id) {
    await fetch(`/delete/${id}`, {
        method: 'POST'
    });
    renderTasks();
}

async function completeTask(id) {
    await fetch(`/complete/${id}`, {
        method: 'POST'
    });
    renderTasks();
}
