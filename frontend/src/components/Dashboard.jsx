import { CheckSquare, StickyNote, Timer, Flame } from 'lucide-react';
import { storage } from '../storage';

export default function Dashboard({ tasks, notes, onNavigate }) {
  const stats = storage.getPomodoroStats();
  const activeTasks = tasks.filter((t) => !t.completed);
  const completedToday = tasks.filter(
    (t) => t.completed && new Date(t.createdAt).toDateString() === new Date().toDateString()
  );
  const highPriority = activeTasks.filter((t) => t.priority === 'high');

  const cards = [
    { label: 'Active tasks', value: activeTasks.length, icon: CheckSquare, id: 'tasks' },
    { label: 'Notes saved', value: notes.length, icon: StickyNote, id: 'notes' },
    { label: 'Focus sessions today', value: stats.sessionsToday, icon: Timer, id: 'pomodoro' },
    { label: 'High priority open', value: highPriority.length, icon: Flame, id: 'tasks' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Good to see you 👋</h1>
        <p className="text-slate-500 text-sm mt-1">Here's a snapshot of where things stand.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {cards.map(({ label, value, icon: Icon, id }) => (
          <button
            key={label}
            onClick={() => onNavigate(id)}
            className="card p-4 text-left hover:shadow-md transition-shadow"
          >
            <Icon size={18} className="text-brand-600" />
            <p className="text-2xl font-semibold mt-2">{value}</p>
            <p className="text-xs text-slate-500 mt-1">{label}</p>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium text-sm">Top priority tasks</h2>
            <button onClick={() => onNavigate('tasks')} className="text-xs text-brand-600 hover:underline">
              View all
            </button>
          </div>
          {highPriority.length === 0 ? (
            <p className="text-sm text-slate-400">No high-priority tasks right now. 🎉</p>
          ) : (
            <ul className="space-y-2">
              {highPriority.slice(0, 5).map((t) => (
                <li key={t.id} className="text-sm flex items-center justify-between">
                  <span>{t.title}</span>
                  {t.dueDate && <span className="text-xs text-slate-400">{t.dueDate}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium text-sm">Recent notes</h2>
            <button onClick={() => onNavigate('notes')} className="text-xs text-brand-600 hover:underline">
              View all
            </button>
          </div>
          {notes.length === 0 ? (
            <p className="text-sm text-slate-400">No notes yet — jot something down!</p>
          ) : (
            <ul className="space-y-2">
              {notes.slice(0, 5).map((n) => (
                <li key={n.id} className="text-sm truncate">
                  {n.title}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <button
        onClick={() => onNavigate('assistant')}
        className="card p-4 w-full text-left flex items-center justify-between hover:shadow-md transition-shadow bg-gradient-to-r from-brand-50 to-white dark:from-brand-900/30 dark:to-slate-900"
      >
        <div>
          <p className="font-medium text-sm">Ask your AI assistant for a plan</p>
          <p className="text-xs text-slate-500 mt-1">It already sees your tasks and notes — just ask.</p>
        </div>
        <span className="text-brand-600 text-sm font-medium">Open →</span>
      </button>
    </div>
  );
}
