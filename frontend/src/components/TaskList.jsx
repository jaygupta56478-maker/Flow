import { useState } from 'react';
import { Plus, Trash2, Sparkles, Loader2, ChevronDown, ChevronRight } from 'lucide-react';
import { storage, uid } from '../storage';
import { api } from '../api';

const PRIORITIES = ['low', 'medium', 'high'];
const PRIORITY_COLORS = {
  low: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  high: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
};

export default function TaskList({ tasks, setTasks }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [filter, setFilter] = useState('all');
  const [loadingSubtasksFor, setLoadingSubtasksFor] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [error, setError] = useState('');

  function persist(next) {
    setTasks(next);
    storage.setTasks(next);
  }

  function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const newTask = {
      id: uid(),
      title: title.trim(),
      completed: false,
      priority,
      dueDate: dueDate || null,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };
    persist([newTask, ...tasks]);
    setTitle('');
    setDueDate('');
  }

  function toggleTask(id) {
    persist(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }

  function deleteTask(id) {
    persist(tasks.filter((t) => t.id !== id));
  }

  function toggleSubtask(taskId, subId) {
    persist(
      tasks.map((t) =>
        t.id === taskId
          ? { ...t, subtasks: t.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)) }
          : t
      )
    );
  }

  async function getAiSubtasks(task) {
    setError('');
    setLoadingSubtasksFor(task.id);
    try {
      const { subtasks } = await api.suggestSubtasks(task.title);
      const newSubs = (subtasks || []).map((s) => ({ id: uid(), text: s, done: false }));
      persist(tasks.map((t) => (t.id === task.id ? { ...t, subtasks: [...t.subtasks, ...newSubs] } : t)));
      setExpanded((prev) => ({ ...prev, [task.id]: true }));
    } catch (err) {
      setError(err.message || 'Could not reach the AI backend. Is it running?');
    } finally {
      setLoadingSubtasksFor(null);
    }
  }

  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Tasks</h1>
        <p className="text-slate-500 text-sm mt-1">Capture, prioritize, and break down your work.</p>
      </div>

      <form onSubmit={addTask} className="card p-4 flex flex-col sm:flex-row gap-3">
        <input
          className="input flex-1"
          placeholder="Add a new task…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select className="input sm:w-36" value={priority} onChange={(e) => setPriority(e.target.value)}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p[0].toUpperCase() + p.slice(1)}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="input sm:w-44"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
        />
        <button type="submit" className="btn-primary flex items-center gap-1 justify-center">
          <Plus size={16} /> Add
        </button>
      </form>

      {error && <p className="text-sm text-rose-600">{error}</p>}

      <div className="flex gap-2">
        {['all', 'active', 'completed'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              filter === f ? 'bg-brand-600 text-white' : 'btn-secondary'
            }`}
          >
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {visibleTasks.length === 0 && (
          <div className="card p-8 text-center text-slate-400 text-sm">No tasks here yet.</div>
        )}
        {visibleTasks.map((task) => (
          <div key={task.id} className="card p-4">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
                className="mt-1 h-4 w-4 accent-brand-600"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-sm font-medium ${task.completed ? 'line-through text-slate-400' : ''}`}>
                    {task.title}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_COLORS[task.priority]}`}>
                    {task.priority}
                  </span>
                  {task.dueDate && (
                    <span className="text-xs text-slate-400">Due {task.dueDate}</span>
                  )}
                </div>

                {task.subtasks.length > 0 && (
                  <button
                    className="mt-2 text-xs text-slate-500 flex items-center gap-1"
                    onClick={() => setExpanded((p) => ({ ...p, [task.id]: !p[task.id] }))}
                  >
                    {expanded[task.id] ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    {task.subtasks.filter((s) => s.done).length}/{task.subtasks.length} subtasks
                  </button>
                )}

                {expanded[task.id] && task.subtasks.length > 0 && (
                  <ul className="mt-2 space-y-1 pl-1">
                    {task.subtasks.map((s) => (
                      <li key={s.id} className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={s.done}
                          onChange={() => toggleSubtask(task.id, s.id)}
                          className="h-3.5 w-3.5 accent-brand-600"
                        />
                        <span className={s.done ? 'line-through text-slate-400' : 'text-slate-600 dark:text-slate-300'}>
                          {s.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                title="Ask AI to break this into subtasks"
                onClick={() => getAiSubtasks(task)}
                disabled={loadingSubtasksFor === task.id}
                className="text-slate-400 hover:text-brand-600 p-1"
              >
                {loadingSubtasksFor === task.id ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Sparkles size={16} />
                )}
              </button>
              <button title="Delete task" onClick={() => deleteTask(task.id)} className="text-slate-400 hover:text-rose-600 p-1">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
