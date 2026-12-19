import { useEffect, useMemo, useState } from 'react';

const filters = ['All', 'Active', 'Completed'];

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.');
  return data;
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Learning');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest('/api/tasks')
      .then((items) => { if (active) setTasks(items); })
      .catch((requestError) => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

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

  async function addTask(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle || saving) return;
    setSaving(true);
    setError('');
    try {
      const task = await apiRequest('/api/tasks', {
        method: 'POST', body: JSON.stringify({ title: cleanTitle, category }),
      });
      setTasks((current) => [task, ...current]);
      setTitle('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    setError('');
    try {
      const updated = await apiRequest(`/api/tasks/${task.id}`, {
        method: 'PATCH', body: JSON.stringify({ done: !task.done }),
      });
      setTasks((current) => current.map((item) => item.id === updated.id ? updated : item));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteTask(id) {
    setError('');
    try {
      await apiRequest(`/api/tasks/${id}`, { method: 'DELETE' });
      setTasks((current) => current.filter((task) => task.id !== id));
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function clearCompleted() {
    setError('');
    try {
      await apiRequest('/api/tasks/completed', { method: 'DELETE' });
      setTasks((current) => current.filter((task) => !task.done));
    } catch (requestError) {
      setError(requestError.message);
    }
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
          <button className="text-button" type="button" onClick={clearCompleted} disabled={!completedCount}>Clear completed</button>
        </div>

        {error && <p className="error-message" role="alert">{error} Make sure the backend server is running.</p>}

        <form className="add-form" onSubmit={addTask}>
          <label className="sr-only" htmlFor="task-title">Task name</label>
          <input id="task-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What would you like to work on?" maxLength={90} />
          <label className="sr-only" htmlFor="task-category">Task category</label>
          <select id="task-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>Learning</option><option>Personal</option><option>Work</option>
          </select>
          <button className="add-button" type="submit" disabled={saving}>{saving ? 'Saving...' : 'Add task'} <span aria-hidden="true">+</span></button>
        </form>

        <div className="list-toolbar">
          <div className="filters" role="group" aria-label="Filter tasks">
            {filters.map((item) => <button className={filter === item ? 'filter-button selected' : 'filter-button'} key={item} onClick={() => setFilter(item)} type="button" aria-pressed={filter === item}>{item}</button>)}
          </div>
          <span className="task-total">{activeCount} left to do</span>
        </div>

        <ul className="task-list">
          {loading && <li className="empty-state"><strong>Loading your tasks...</strong></li>}
          {!loading && visibleTasks.map((task) => (
            <li className={task.done ? 'task-row completed' : 'task-row'} key={task.id}>
              <button className="check-button" type="button" onClick={() => toggleTask(task)} aria-label={task.done ? `Mark ${task.title} as active` : `Complete ${task.title}`} aria-pressed={task.done}>{task.done && <span aria-hidden="true">✓</span>}</button>
              <span className="task-title">{task.title}</span>
              <span className={`category category-${task.category.toLowerCase()}`}>{task.category}</span>
              <button className="delete-button" type="button" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}><span aria-hidden="true">×</span></button>
            </li>
          ))}
          {!loading && !error && visibleTasks.length === 0 && <li className="empty-state"><span className="empty-icon" aria-hidden="true">&#9728;</span><strong>{filter === 'Completed' ? 'Nothing completed yet' : 'You’re all caught up'}</strong><span>{filter === 'Completed' ? 'Finish a task and it will show up here.' : 'Add a task above whenever you’re ready.'}</span></li>}
        </ul>

        <footer className="board-footer"><span>Tasks are saved by the backend in its SQLite database.</span><span>Built for practice <span aria-hidden="true">✦</span></span></footer>
      </section>
      <p className="page-note">A calm plan for a good day.</p>
    </main>
  );
}

export default App;
