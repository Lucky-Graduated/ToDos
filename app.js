const input = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const list = document.getElementById('todo-list');
const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const clearAllBtn = document.getElementById('clear-all-btn');
const taskTab = document.getElementById('task-tab');
const gameTab = document.getElementById('game-tab');
const chatTab = document.getElementById('chat-tab');
const taskSection = document.getElementById('task-section');
const gameSection = document.getElementById('game-section');
const chatSection = document.getElementById('chat-section');

// Try to load saved todos from localStorage (if any)
const saved = localStorage.getItem('todos');
let todos = saved ? JSON.parse(saved) : [];

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// Create a DOM node for a todo object
function createTodoNode(todo, index) {
    const li = document.createElement('li');
    li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    
    // Custom Checkbox
    const label = document.createElement('label');
    label.className = 'checkbox-wrapper';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = !!todo.completed;
    checkbox.addEventListener("change", () => {
        todo.completed = checkbox.checked;
        li.classList.toggle('completed', todo.completed);
        updateStats();
        saveTodos();
    });

    const checkmark = document.createElement('span');
    checkmark.className = 'checkmark';

    label.appendChild(checkbox);
    label.appendChild(checkmark);

    // Numbering
    const numberSpan = document.createElement('span');
    numberSpan.className = 'todo-number';
    numberSpan.textContent = `${index + 1}.`;
    numberSpan.style.color = 'var(--text-muted)';
    numberSpan.style.fontSize = '0.8rem';
    numberSpan.style.marginRight = '4px';

    // Text of the todo
    const textSpan = document.createElement("span");
    textSpan.className = 'todo-text';
    textSpan.textContent = todo.text;
    
    // Inline Edit Logic
    textSpan.addEventListener("click", () => {
        if (li.classList.contains('editing')) return;
        
        li.classList.add('editing');
        const originalText = todo.text;
        
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.value = originalText;
        editInput.className = 'todo-edit-input';
        editInput.style.flex = '1';
        editInput.style.background = 'transparent';
        editInput.style.border = 'none';
        editInput.style.color = 'white';
        editInput.style.outline = 'none';
        editInput.style.fontSize = '1rem';
        
        const saveEdit = () => {
            const newText = editInput.value.trim();
            if (newText && newText !== originalText) {
                todo.text = newText;
                textSpan.textContent = newText;
                saveTodos();
            } else {
                textSpan.textContent = originalText;
            }
            li.replaceChild(textSpan, editInput);
            li.classList.remove('editing');
        };

        editInput.addEventListener('blur', saveEdit);
        editInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') saveEdit();
            if (e.key === 'Escape') {
                li.replaceChild(textSpan, editInput);
                li.classList.remove('editing');
            }
        });

        li.replaceChild(editInput, textSpan);
        editInput.focus();
    });

    // Delete Button (SVG Icon)
    const delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            <line x1="10" y1="11" x2="10" y2="17"></line>
            <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>
    `;
    delBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        todos.splice(index, 1);
        render();
        saveTodos();
    });

    li.appendChild(label);
    li.appendChild(numberSpan);
    li.appendChild(textSpan);
    li.appendChild(delBtn);
    
    // Add staggered animation delay
    li.style.animationDelay = `${index * 0.05}s`;
    
    return li;
}

// Render the whole todo list
function render() {
    list.innerHTML = '';
    todos.forEach((todo, index) => {
        const node = createTodoNode(todo, index);
        list.appendChild(node);
    });
    updateStats();
}

function updateStats() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;
    totalTasksEl.textContent = `${total} task${total !== 1 ? 's' : ''}`;
    completedTasksEl.textContent = `${completed} completed`;
}

function addTodo() {
    const text = input.value.trim();
    if (!text) return;

    todos.push({ text: text, completed: false });
    input.value = '';
    render();
    saveTodos();
}

addBtn.addEventListener("click", addTodo);
input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTodo();
});

clearAllBtn.addEventListener('click', () => {
    if (todos.length === 0) return;
    if (confirm('Are you sure you want to delete all tasks?')) {
        todos = [];
        render();
        saveTodos();
    }
});

// Tab Switching logic
function switchTab(activeTab, activeSection) {
    [taskTab, gameTab, chatTab].forEach(tab => tab.classList.remove('active'));
    [taskSection, gameSection, chatSection].forEach(sec => sec.classList.add('hidden'));
    
    activeTab.classList.add('active');
    activeSection.classList.remove('hidden');
}

taskTab.addEventListener('click', () => switchTab(taskTab, taskSection));
gameTab.addEventListener('click', () => switchTab(gameTab, gameSection));
chatTab.addEventListener('click', () => switchTab(chatTab, chatSection));

// Add default tasks if none exist
if (todos.length === 0) {
    todos.push({ text: "🏓 Play Ping Pong", completed: false });
    todos.push({ text: "💬 Chat with friend about project", completed: false });
    saveTodos();
}

// Initial render
render();