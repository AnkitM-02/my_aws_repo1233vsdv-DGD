import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const serverDirectory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.join(serverDirectory, 'data');
fs.mkdirSync(dataDirectory, { recursive: true });

export const db = new Database(path.join(dataDirectory, 'daylight.sqlite'));
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL CHECK(length(title) BETWEEN 1 AND 90),
    category TEXT NOT NULL CHECK(category IN ('Learning', 'Personal', 'Work')),
    done INTEGER NOT NULL DEFAULT 0 CHECK(done IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

const taskCount = db.prepare('SELECT COUNT(*) AS count FROM tasks').get().count;
if (taskCount === 0) {
  const insert = db.prepare('INSERT INTO tasks (title, category, done) VALUES (?, ?, ?)');
  const seedTasks = db.transaction(() => {
    insert.run('Make a fresh cup of coffee', 'Personal', 1);
    insert.run('Review React state and props', 'Learning', 0);
    insert.run('Build a reusable task card', 'Learning', 0);
    insert.run('Take a short screen break', 'Personal', 0);
  });
  seedTasks();
}
