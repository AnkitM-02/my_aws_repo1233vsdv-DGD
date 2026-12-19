# Daylight — Full-stack React practice app

A small task board you can use to practice a complete web app:

- **Frontend:** React and Vite
- **Backend:** Node.js and Express REST API
- **Database:** SQLite, stored locally in `server/data/daylight.sqlite`

The API creates, lists, completes, and deletes tasks. New tasks are saved in SQLite, so they remain after you restart the app on the same computer.

## Requirements

Install Node.js 20 or newer. SQLite is included through the `better-sqlite3` package; you do not need to install a separate database server.

## Run the full app locally

From this repository folder, run:

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal, usually `http://localhost:5173`. The React dev server forwards `/api` requests to Express on port `3001`.

The backend also offers `http://localhost:3001/api/health` as a simple status check. On first start, it creates the SQLite database and inserts example tasks.

## Build and run the production version locally

```bash
npm run build
npm start
```

Then open `http://localhost:3001`. The SQLite file is ignored by Git; the source code and database schema are committed, but your personal task data stays on your computer.

## API routes to explore

- `GET /api/tasks` — list tasks
- `POST /api/tasks` — add a task
- `PATCH /api/tasks/:id` — mark a task complete or active
- `DELETE /api/tasks/:id` — delete a task
- `DELETE /api/tasks/completed` — clear completed tasks
- `GET /api/health` — check that the backend is running

## Ideas to practice next

1. Add task editing and due dates.
2. Add a search endpoint and connect it to a search field.
3. Add user accounts and associate tasks with users.
4. Replace SQLite with PostgreSQL when you are ready to practice a server database.

This is a learning project without user authentication. It runs as a full stack app locally. GitHub stores the source code; it does not run the Express server or SQLite database. Hosting the full stack online requires a Node.js server and persistent database hosting. The existing Amplify static hosting setup will not run this Express backend by itself.