/* Simple Task Manager — uses localStorage for persistence */

/* Helper to escape text when inserting into HTML (avoid XSS) */
function escapeHTML(str) {
  if (!str) return "";
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

/* App state */
let tasks = [];

/* DOM elements */
const form = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const descInput = document.getElementById('task-desc');
const tasksContainer = document.getElementById('tasks-container');
const searchInput = document.getElementById('search');
const filterSelect = document.getElementById('filter');
const clearCompletedBtn = document.getElementById('clear-completed');

/* Load from localStorage */
function loadTasks() {
  try {
    const raw = localStorage.getItem('tasks_v1');
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Could not parse tasks from localStorage', e);
    tasks = [];
  }
}

/* Save to localStorage */
function saveTasks() {
  localStorage.setItem('tasks_v1', JSON.stringify(tasks));
}

/* Render tasks to page with search + filter */
function renderTasks() {
  const q = (searchInput.value || '').toLowerCase();
  const filter = filterSelect.value;
  tasksContainer.innerHTML = '';

  const filtered = tasks
    .filter(t => {
      if (filter === 'active') return !t.completed;
      if (filter === 'completed') return t.completed;
      return true;
    })
    .filter(t => (t.title + ' ' + (t.description || '')).toLowerCase().includes(q))
    .sort((a,b) => b.createdAt - a.createdAt);

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'card';
    empty.style.textAlign = 'center';
    empty.textContent = 'No tasks found. Add your first task!';
    tasksContainer.appendChild(empty);
    return;
  }

  filtered.forEach(task => {
    const card = document.createElement('div');
    card.className = 'task-card' + (task.completed ? ' completed' : '');

    const left = document.createElement('div');
    left.className = 'task-left';
    const h3 = document.createElement('h3');
    h3.className = 'task-title';
    h3.innerHTML = escapeHTML(task.title);
    const p = document.createElement('p');
    p.className = 'task-desc';
    p.innerHTML = escapeHTML(task.description || '');

    left.appendChild(h3);
    left.appendChild(p);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'complete-btn';
    toggleBtn.textContent = task.completed ? 'Unmark' : 'Complete';
    toggleBtn.addEventListener('click', () => toggleComplete(task.id));

    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => editTask(task.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(toggleBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    card.appendChild(left);
    card.appendChild(actions);

    tasksContainer.appendChild(card);
  });
}

/* Add new task */
function addTask(title, desc) {
  const trimmed = title.trim();
  if (!trimmed) {
    alert('Please provide a task title.');
    return;
  }
  const task = {
    id: Date.now().toString() + Math.floor(Math.random()*1000),
    title: trimmed,
    description: desc ? desc.trim() : '',
    completed: false,
    createdAt: Date.now()
  };
  tasks.push(task);
  saveTasks();
  renderTasks();
}

/* Toggle complete */
function toggleComplete(id) {
  tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
  saveTasks();
  renderTasks();
}

/* Edit task (simple prompt method for beginners) */
function editTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  const newTitle = prompt('Edit task title:', task.title);
  if (newTitle === null) return; // cancelled
  const newDesc = prompt('Edit description (optional):', task.description || '');
  if (newTitle.trim() === '') { alert('Title cannot be empty.'); return; }
  task.title = newTitle.trim();
  task.description = newDesc ? newDesc.trim() : '';
  saveTasks();
  renderTasks();
}

/* Delete task */
function deleteTask(id) {
  if (!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

/* Clear completed tasks */
function clearCompleted() {
  if (!confirm('Remove ALL completed tasks?')) return;
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  renderTasks();
}

/* Wire up events */
form.addEventListener('submit', (e) => {
  e.preventDefault();
  addTask(titleInput.value, descInput.value);
  titleInput.value = '';
  descInput.value = '';
  titleInput.focus();
});

searchInput.addEventListener('input', renderTasks);
filterSelect.addEventListener('change', renderTasks);
clearCompletedBtn.addEventListener('click', clearCompleted);

/* Initialize app */
loadTasks();
renderTasks();
