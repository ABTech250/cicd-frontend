import { useEffect, useMemo, useState } from 'react';
import { createTask, deleteTask, getTasks, toggleTask, updateTask } from './api';

function Header() {
  return (
    <header className="bg-indigo-600 text-white">
      <div className="mx-auto max-w-3xl px-4 py-4">
        <h1 className="text-2xl font-semibold">Todo App</h1>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto max-w-3xl px-4 py-6 text-sm text-gray-600">
        <p>
          Backend: Express + Sequelize (Postgres) · Frontend: React + Tailwind ·{' '}
          <code>/api</code> requests proxied to <code>http://localhost:3000</code> in dev
        </p>
      </div>
    </footer>
  );
}

function TaskRow({ task, onToggle, onDelete, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);

  useEffect(() => setTitle(task.title), [task.title]);

  const save = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    await onUpdate(task.id, { title: trimmed });
    setEditing(false);
  };

  return (
    <li
      className="flex items-center gap-3 rounded-lg border bg-white p-3 shadow-sm"
      data-task-id={task.id}
    >
      <input
        aria-label="Toggle completed"
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        className="h-5 w-5 accent-indigo-600"
      />

      {editing ? (
        <input
          className="flex-1 rounded border px-2 py-1"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') save();
            if (e.key === 'Escape') {
              setTitle(task.title);
              setEditing(false);
            }
          }}
          autoFocus
        />
      ) : (
        <span
          className={`flex-1 ${task.completed ? 'text-gray-400 line-through' : ''}`}
          onDoubleClick={() => setEditing(true)}
          role="textbox"
          aria-label="Task title"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter') setEditing(true);
          }}
        >
          {task.title}
        </span>
      )}

      {task.dueDate && (
        <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
          Due {task.dueDate}
        </span>
      )}

      {editing ? (
        <button
          onClick={save}
          className="rounded bg-emerald-600 px-3 py-1 text-sm text-white hover:bg-emerald-700"
        >
          Save
        </button>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="rounded border px-3 py-1 text-sm hover:bg-gray-50"
        >
          Edit
        </button>
      )}

      <button
        onClick={() => onDelete(task.id)}
        className="rounded bg-rose-600 px-3 py-1 text-sm text-white hover:bg-rose-700"
      >
        Delete
      </button>
    </li>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    return { total, completed, remaining: total - completed };
  }, [tasks]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getTasks()
      .then((data) => {
        if (active) {
          setTasks(data);
          setErr(null);
        }
      })
      .catch((e) => active && setErr(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    const t = title.trim();
    if (!t) return;
    try {
      const created = await createTask({ title: t, dueDate: dueDate || null });
      setTasks((prev) => [...prev, created]);
      setTitle('');
      setDueDate('');
      setErr(null);
    } catch (e) {
      setErr(e.message);
    }
  };

  const toggle = async (id) => {
    try {
      const updated = await toggleTask(id);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (e) {
      setErr(e.message);
    }
  };

  const remove = async (id) => {
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (e) {
      setErr(e.message);
    }
  };

  const update = async (id, data) => {
    try {
      const updated = await updateTask(id, data);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <div className="flex min-h-full flex-col">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <section className="mb-6">
          <form
            onSubmit={addTask}
            className="flex flex-col gap-3 rounded-lg border bg-white p-4 shadow-sm sm:flex-row"
          >
            <input
              className="flex-1 rounded border px-3 py-2"
              placeholder="Add a new task..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Task title"
            />
            <input
              className="rounded border px-3 py-2"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              aria-label="Due date"
            />
            <button
              type="submit"
              className="rounded bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700"
            >
              Add
            </button>
          </form>
          <div className="mt-2 text-sm text-gray-600">
            {stats.total > 0 ? (
              <span>
                {stats.completed} completed · {stats.remaining} remaining
              </span>
            ) : (
              <span>No tasks yet — add your first one!</span>
            )}
          </div>
        </section>

        {err && (
          <div className="mb-4 rounded border border-rose-300 bg-rose-50 p-3 text-rose-700">
            {err}
          </div>
        )}

        <section>
          {loading ? (
            <div className="text-gray-500">Loading…</div>
          ) : (
            <ul className="flex flex-col gap-2">
              {tasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={toggle}
                  onDelete={remove}
                  onUpdate={update}
                />
              ))}
            </ul>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
