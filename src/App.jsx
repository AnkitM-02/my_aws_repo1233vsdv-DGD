import { useEffect, useMemo, useState } from 'react';

const starterTasks = [
  { id: 1, title: 'Make a fresh cup of coffee', category: 'Personal', done: true },
  { id: 2, title: 'Review React state and props', category: 'Learning', done: false },
  { id: 3, title: 'Build a reusable task card', category: 'Learning', done: false },
  { id: 4, title: 'Take a short screen break', category: 'Personal', done: false },
];
const filters = ['All', 'Active', 'Completed'];

function readTasks() {
  try {
    const saved = localStorage.getItem('daylight-tasks');
    return saved ? JSON.parse(saved) : starterTasks;
  } catch {
    return starterTasks;
  }
}

function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [filter, setFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Learning');

  useEffect(() => {
    localStorage.setItem('daylight-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const completedCount = tasks.filter((task) => task.done).length;
  const activeCount = tasks.length - completedCount;
  const visibleTasks = useMemo(() => {
    if (filter === 'Active') return tasks.filter((task) => !task.done);
    if (filter === 'Completed') return tasks.filter((task) => task.done);
    return tasks;
  }, [filter, tasks]);
  const dateLabel = new Intl.DateTimeFormat('en', {
    weekday: 'long', month: 'long', day: 'numeric',
  }).format(new Date());

  function addTask(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setTasks((current) => [{ id: Date.now(), title: cleanTitle, category, done: false }, ...current]);
    setTitle('');
  }

  function toggleTask(id) {
    setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task));
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="wordmark" href="#top"><span className="sun-mark" aria-hidden="true">✳</span> daylight</a>
        <span className="topbar-note">A little progress goes a long way</span>
        <div className="avatar" aria-label="Your profile">A</div>
      </header>

      <section className="intro" id="top">
        <div>
          <p className="eyebrow">{dateLabel}</p>
          <h1>Make today <em>count.</em></h1>
          <p className="intro-copy">A clear mind starts with a short list. Pick one thing and get going.</p>
        </div>
        <div className="progress-card" aria-label={`${completedCount} of ${tasks.length} tasks completed`}>
          <div className="progress-top"><span>Daily progress</span><strong>{tasks.length ? Math.round(completedCount / tasks.length * 100) : 0}%</strong></div>
          <div className="progress-track"><span style={{ width: `${tasks.length ? completedCount / tasks.length * 100 : 0}%` }} /></div>
          <p>{completedCount} of {tasks.length} tasks complete</p>
        </div>
      </section>

      <section className="board" aria-labelledby="tasks-heading">
        <div className="board-heading">
          <div><p className="eyebrow">Your workspace</p><h2 id="tasks-heading">Today’s tasks <span className="count-pill">{activeCount}</span></h2></div>
          <button className="text-button" type="button" onClick={() => setTasks((current) => current.filter((task) => !task.done))} disabled={!completedCount}>Clear completed</button>
        </div>

        <form className="add-form" onSubmit={addTask}>
          <label className="sr-only" htmlFor="task-title">Task name</label>
          <input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What would you like to work on?" maxLength={90} />
          <label className="sr-only" htmlFor="task-category">Task category</label>
          <select id="task-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>Learning</option><option>Personal</option><option>Work</option>
          </select>
          <button className="add-button" type="submit">Add task <span aria-hidden="true">＋</span></button>
        </form>

        <div className="list-toolbar">
          <div className="filters" role="group" aria-label="Filter tasks">
            {filters.map((item) => <button className={filter === item ? 'filter-button selected' : 'filter-button'} key={item} onClick={() => setFilter(item)} type="button" aria-pressed={filter === item}>{item}</button>)}
          </div>
          <span className="task-total">{activeCount} left to do</span>
        </div>

        <ul className="task-list">
          {visibleTasks.map((task) => (
            <li className={task.done ? 'task-row completed' : 'task-row'} key={task.id}>
              <button className="check-button" type="button" onClick={() => toggleTask(task.id)} aria-label={task.done ? `Mark ${task.title} as active` : `Complete ${task.title}`} aria-pressed={task.done}>{task.done && <span aria-hidden="true">✓</span>}</button>
              <span className="task-title">{task.title}</span>
              <span className={`category category-${task.category.toLowerCase()}`}>{task.category}</span>
              <button className="delete-button" type="button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><span aria-hidden="true">×</span></button>
            </li>
          ))}
          {visibleTasks.length === 0 && <li className="empty-state"><span className="empty-icon" aria-hidden="true">☀</span><strong>{filter === 'Completed' ? 'Nothing completed yet' : 'You’re all caught up'}</strong><span>{filter === 'Completed' ? 'Finish a task and it will show up here.' : 'Add a task above whenever you’re ready.'}</span></li>}
        </ul>

        <footer className="board-footer"><span>Tip: check off a task to save your progress on this device.</span><span>Built for practice <span aria-hidden="true">✦</span></span></footer>
      </section>
      <p className="page-note">A calm plan for a good day.</p>
    </main>
  );
}

export default App;
