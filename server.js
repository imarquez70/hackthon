import express from 'express';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, 'data');
const DATA_FILE = join(DATA_DIR, 'records.json');

async function loadTasks() {
  const raw = await readFile(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

async function saveTasks(tasks) {
  await writeFile(DATA_FILE, JSON.stringify(tasks, null, 2));
}

async function seed() {
  if (!existsSync(DATA_FILE)) {
    await mkdir(DATA_DIR, { recursive: true });
    const now = new Date().toISOString();
    await saveTasks([
      { id: crypto.randomUUID(), text: 'Buy groceries', completed: false, createdAt: now },
      { id: crypto.randomUUID(), text: 'Read a book', completed: true, createdAt: now },
    ]);
  }
}

const app = express();
app.use(express.json());
app.use(express.static(join(__dirname, 'public')));

app.get('/api/tasks', async (req, res) => {
  try {
    let tasks = await loadTasks();
    const { status } = req.query;
    if (status === 'active') tasks = tasks.filter(t => !t.completed);
    else if (status === 'completed') tasks = tasks.filter(t => t.completed);
    res.json({ data: tasks, error: null });
  } catch {
    res.status(500).json({ data: null, error: 'Failed to load tasks' });
  }
});

app.post('/api/tasks', async (req, res) => {
  const text = req.body?.text?.trim();
  if (!text) {
    return res.status(400).json({ data: null, error: 'text is required' });
  }
  try {
    const tasks = await loadTasks();
    const task = { id: crypto.randomUUID(), text, completed: false, createdAt: new Date().toISOString() };
    tasks.push(task);
    await saveTasks(tasks);
    res.status(201).json({ data: task, error: null });
  } catch {
    res.status(500).json({ data: null, error: 'Failed to create task' });
  }
});

app.patch('/api/tasks/:id', async (req, res) => {
  try {
    const tasks = await loadTasks();
    const task = tasks.find(t => t.id === req.params.id);
    if (!task) return res.status(404).json({ data: null, error: 'Task not found' });
    task.completed = !task.completed;
    await saveTasks(tasks);
    res.json({ data: task, error: null });
  } catch {
    res.status(500).json({ data: null, error: 'Failed to update task' });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const tasks = await loadTasks();
    const index = tasks.findIndex(t => t.id === req.params.id);
    if (index === -1) return res.status(404).json({ data: null, error: 'Task not found' });
    const [removed] = tasks.splice(index, 1);
    await saveTasks(tasks);
    res.json({ data: removed, error: null });
  } catch {
    res.status(500).json({ data: null, error: 'Failed to delete task' });
  }
});

await seed();
app.listen(3000, () => console.log('Server running at http://localhost:3000'));
