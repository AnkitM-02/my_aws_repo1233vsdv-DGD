import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { db } from './database.js';

const app = express();
const port = Number(process.env.PORT) || 3001;
const categories = new Set(['Learning', 'Personal', 'Work']);
const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const buildDirectory = path.resolve(serverDirectory, '../dist');

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));

function presentTask(row) {
  return { ...row, done: Boolean(row.done) };
}

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: 'connected' });
});

app.get('/api/tasks', (_request, response) => {
  const rows = db.prepare('SELECT id, title, category, done FROM tasks ORDER BY created_at DESC, id DESC').all();
  response.json(rows.map(presentTask));
});

app.post('/api/tasks', (request, response) => {
  const title = typeof request.body?.title === 'string' ? request.body.title.trim() : '';
  const category = request.body?.category;
  if (!title || title.length > 90) {
    return response.status(400).json({ error: 'Task name must be between 1 and 90 characters.' });
  }
  if (!categories.has(category)) {
    return response.status(400).json({ error: 'Choose a valid task category.' });
  }

  const result = db.prepare('INSERT INTO tasks (title, category) VALUES (?, ?)').run(title, category);
  const task = db.prepare('SELECT id, title, category, done FROM tasks WHERE id = ?').get(result.lastInsertRowid);
  response.status(201).json(presentTask(task));
});

app.patch('/api/tasks/:id', (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id) || typeof request.body?.done !== 'boolean') {
    return response.status(400).json({ error: 'A task ID and boolean done value are required.' });
  }

  const result = db.prepare('UPDATE tasks SET done = ? WHERE id = ?').run(Number(request.body.done), id);
  if (result.changes === 0) return response.status(404).json({ error: 'Task not found.' });
  const task = db.prepare('SELECT id, title, category, done FROM tasks WHERE id = ?').get(id);
  response.json(presentTask(task));
});

app.delete('/api/tasks/completed', (_request, response) => {
  const result = db.prepare('DELETE FROM tasks WHERE done = 1').run();
  response.json({ deleted: result.changes });
});

app.delete('/api/tasks/:id', (request, response) => {
  const id = Number(request.params.id);
  if (!Number.isInteger(id)) return response.status(400).json({ error: 'Task ID must be a number.' });
  const result = db.prepare('DELETE FROM tasks WHERE id = ?').run(id);
  if (result.changes === 0) return response.status(404).json({ error: 'Task not found.' });
  response.status(204).end();
});

app.use('/api', (_request, response) => {
  response.status(404).json({ error: 'API route not found.' });
});

if (existsSync(buildDirectory)) {
  app.use(express.static(buildDirectory));
  app.get(/.*/, (_request, response) => response.sendFile(path.join(buildDirectory, 'index.html')));
}

app.listen(port, () => {
  console.log(`Daylight API is running at http://localhost:${port}`);
});
