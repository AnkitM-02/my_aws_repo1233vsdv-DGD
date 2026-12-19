# Daylight — React practice app

A responsive task board built with React and Vite. It is a starter project for practicing components, state, event handling, derived data, forms, list rendering, and browser storage.

## Run it locally

Install [Node.js](https://nodejs.org/) if it is not already installed. Open a terminal in this folder and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). To make a production build, run `npm run build`; Vite writes the files to `dist/`.

## Features

- Add tasks and choose a category.
- Mark tasks complete, delete them, filter the list, or clear completed tasks.
- Progress and remaining-task counts update from React state.
- Tasks persist in `localStorage` on this browser.
- Responsive layout for desktop and mobile.

## Ideas to practice next

1. Add due dates and sorting.
2. Add an edit mode for tasks.
3. Split the header, form, filters, and task list into components.
4. Add dark mode with a toggle.
5. Deploy with the hosting app's root directory set to this repository root and output directory set to `dist`.
