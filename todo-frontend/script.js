const form = document.querySelector('#form');
const input = document.querySelector('.task-input');
const list = document.querySelector('.task-list'); 
const clearCompletedBtn = document.querySelector('.tasks-clear'); 
const pagination = document.querySelector('.pagination');
const btnBlock = document.querySelector('.btn-block');
const tabs = document.querySelectorAll('.tab');
const error = document.querySelector('.input-error');

let tasks = [],
    currentPage = 1,
    filter = 'all';
const limit = 5;
const API_URL = 'http://localhost:3000/tasks';

function fetchTasks() {
    fetch(API_URL)
        .then(res => res.json())
        .then(data => {
            tasks = data.map(t => ({
                text: t.text,
                done: t.completed === 1,
                id: t.id 
            }));
            showTasks();
        })
        .catch(err => console.error(err));
}

fetchTasks();

function showTasks() {    
    list.innerHTML = '';
    btnBlock.innerHTML = '';

    let filteredTasks = tasks;
    if(filter === "active") filteredTasks = tasks.filter(task => !task.done);
    if(filter === "completed") filteredTasks = tasks.filter(task => task.done);

    const totalPages = Math.ceil(filteredTasks.length / limit);
    if (currentPage > totalPages) currentPage = totalPages;
    
    const start = (currentPage - 1) * limit;
    const end = start + limit;
    const visibleTasks = filteredTasks.slice(start, end);

    visibleTasks.forEach((task, i) => {
        const realIndex = tasks.indexOf(task), 
            li = document.createElement('li');

        li.innerHTML = `<input type="checkbox" ${task.done ? 'checked' : ''}>
        <span class="task-text ${task.done ? 'done' : ''}">${task.text}</span>
        <button class="task-clear">Удалить</button>`;

        const checkbox = li.querySelector('input');
        const clearBtn = li.querySelector('.task-clear');

        checkbox.addEventListener('change', function () {
        tasks[realIndex].done = checkbox.checked;
        updateTaskOnServer(tasks[realIndex]);
        showTasks();
    });
    
        clearBtn.addEventListener('click', () =>{
            if (confirm('Удалить задачу?')) {
                fetch(`${API_URL}/${task.id}`, { method: 'DELETE' })
                    .then(res => res.json())
                    .then(() => {
                        tasks.splice(realIndex, 1);
                        showTasks();
                    })
                    .catch(err => console.error(err));
            }
        });
        
        const errorEdit = li.querySelector('.input-error');
        const taskText = li.querySelector('.task-text');

        taskText.addEventListener('click', () => {
            const oldValue = task.text;
            const inputEdit = document.createElement('input');
            let isCanceled = false;

            inputEdit.type = 'text';
            inputEdit.value = oldValue;

            li.replaceChild(inputEdit, taskText);
            inputEdit.focus();

            inputEdit.addEventListener('input', () => {
                validateMaxLenght(inputEdit);
            });

            function finishEdit(save) {
                error.classList.remove('show');
                inputEdit.classList.remove('error');

                if (save && !isCanceled) {
                    task.text = inputEdit.value.trim() || oldValue;
                    updateTaskOnServer(task);
                }
                showTasks();
            }

            inputEdit.addEventListener('keydown', e => {
                if (e.key === 'Enter') finishEdit(true);
                if (e.key === 'Escape') {
                    isCanceled = true;
                    finishEdit(false);
                }
            });

            inputEdit.addEventListener('blur', () => finishEdit(true));
        });

        list.appendChild(li);
    });
    
    showPagination(totalPages);
    chooseAll();
    // deleteSelected();
    updateTabCounts();
    updateClearCompletedBtn();
}

function showPagination(totalPages) {
    pagination.innerHTML = '';

    for(let i = 1; i <= totalPages; i++) {
        const page = document.createElement('button');
        page.type = 'button';
        page.innerHTML = i;

        if(i === currentPage){
            page.classList.add('active');
        } else {
            page.addEventListener('click', () =>{
                currentPage = i;
                showTasks();
            });
        }
        pagination.appendChild(page);
    }
}

function addTask() {
    const text = input.value.trim();
    if (!text) return;

    fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text, completed: false })
    })
    .then(res => {
        if (!res.ok) throw new Error('Ошибка сервера: ' + res.status);
        return res.json();
    })
    .then(data => {
        tasks.unshift({ text: data.text, done: data.completed, id: data.id });
        currentPage = 1;
        input.value = '';
        showTasks();
    })
    .catch(err => console.error(err));
}

function chooseAll() {
    let filteredTasks = tasks;
    if(filter === "active") filteredTasks = tasks.filter(task => !task.done);
    if(filter === "completed") filteredTasks = tasks.filter(task => task.done);

    if(filteredTasks.length === 0) return;

    const label = document.createElement('label');
    label.className = 'choose-all';
    label.innerHTML = `<input type="checkbox" class="checkbox-all">Выбрать всё`;

    const checkboxAll = label.querySelector('.checkbox-all');

    checkboxAll.checked = filteredTasks.length > 0 && filteredTasks.every(task => task.done);

    checkboxAll.addEventListener('change', function () {
    filteredTasks.forEach(task => {
        task.done = checkboxAll.checked;
        updateTaskOnServer(task);
    });
    showTasks();
});
    btnBlock.appendChild(label);
}

function deleteCompleted() {
    if(confirm('Удалить все выполненные задачи?')){
        fetch(`${API_URL}/completed`, { method: 'DELETE' })
        .then(res => res.json())
        .then(() => {
            tasks = tasks.filter(task => !task.done);
            currentPage = 1;
            showTasks();
        })
        .catch(err => console.error(err));
    }
}
function updateTaskOnServer(task) {
    fetch(`${API_URL}/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: task.text, completed: task.done })
    })
    .then(res => res.json())
    .catch(err => console.error(err));
}

// function deleteSelected() {
//     const hasChecked = tasks.some(task => task.done);
//     if(!hasChecked) return;

//     const delSelectedBtn = document.createElement('button');
//     delSelectedBtn.classList.add('del-selected');
//     delSelectedBtn.innerHTML = 'Удалить выбранное';

//     btnBlock.appendChild(delSelectedBtn);

//     delSelectedBtn.addEventListener('click', function () {
//         if (confirm('Удалить выбранные задачи?')) {
//             tasks = tasks.filter(task => !task.done);
//             currentPage = 1;
//             showTasks();
//         }
//     });
// }

function updateTabCounts() {
    const allCount = tasks.length;
    const activeCount = tasks.filter(task => !task.done).length;
    const completedCount = tasks.filter(task => task.done).length;

    document.querySelector('.count-all').innerHTML = allCount;
    document.querySelector('.count-active').innerHTML = activeCount;
    document.querySelector('.count-completed').innerHTML = completedCount;
}

function updateClearCompletedBtn() {
    const hasCompleted = tasks.some(task => task.done);

    clearCompletedBtn.disabled = !hasCompleted;
}

function validateMaxLenght(inputEl) {
    if (inputEl.value.length > 250) {
        inputEl.value = inputEl.value.slice(0, 250);
        inputEl.classList.add('error');
        error.classList.add('show');
        return false;
    } else {
        inputEl.classList.remove('error');
        error.classList.remove('show');
        return true;
    }
}

form.addEventListener('submit', function(e) {
    e.preventDefault();
    addTask();
});

input.addEventListener('keydown', function(e) {
    if(e.key === 'Escape') input.value = '';
    if(e.key === 'Enter') addTask();
});

input.addEventListener('input', () => {
    validateMaxLenght(input);
});

input.addEventListener('blur', () => {
    error.classList.remove('show');
});

clearCompletedBtn.addEventListener('click', deleteCompleted);

tabs.forEach(tab => {
    tab.addEventListener('click', () =>{
        filter = tab.dataset.filter;

        tabs.forEach(tab => tab.classList.remove('active'));

        tab.classList.add('active');
        currentPage = 1;
        showTasks();
    });
});


