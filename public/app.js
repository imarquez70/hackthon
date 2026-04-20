const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const list = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const filterButtons = document.querySelectorAll('.btn-filter');

let currentFilter = 'all';

async function apiFetch(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error);
  return json.data;
}

function renderTask(task) {
  const li = document.createElement('li');
  li.className = 'task-card';
  li.dataset.id = task.id;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', 'Mark complete');

  const span = document.createElement('span');
  span.className = 'task-text' + (task.completed ? ' completed' : '');
  span.textContent = task.text;

  const del = document.createElement('button');
  del.className = 'btn-delete';
  del.textContent = '×';
  del.setAttribute('aria-label', 'Delete task');

  checkbox.addEventListener('change', async () => {
    try {
      const updated = await apiFetch(`/api/tasks/${task.id}`, { method: 'PATCH' });
      span.className = 'task-text' + (updated.completed ? ' completed' : '');
      checkbox.checked = updated.completed;
    } catch (err) {
      checkbox.checked = !checkbox.checked;
      alert(err.message);
    }
  });

  del.addEventListener('click', async () => {
    try {
      await apiFetch(`/api/tasks/${task.id}`, { method: 'DELETE' });
      li.remove();
      updateEmptyState();
    } catch (err) {
      alert(err.message);
    }
  });

  li.append(checkbox, span, del);
  return li;
}

function updateEmptyState() {
  const isEmpty = list.children.length === 0;
  emptyState.classList.toggle('hidden', !isEmpty);
}

async function loadTasks() {
  const url = currentFilter === 'all' ? '/api/tasks' : `/api/tasks?status=${currentFilter}`;
  const tasks = await apiFetch(url);
  list.innerHTML = '';
  tasks.forEach(task => list.appendChild(renderTask(task)));
  updateEmptyState();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  try {
    const task = await apiFetch('/api/tasks', {
      method: 'POST',
      body: JSON.stringify({ text }),
    });
    list.appendChild(renderTask(task));
    updateEmptyState();
    input.value = '';
    input.focus();
  } catch (err) {
    alert(err.message);
  }
});

filterButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    loadTasks();
  });
});

loadTasks();
