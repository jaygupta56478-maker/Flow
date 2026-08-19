import { LayoutDashboard, CheckSquare, StickyNote, Timer, Sparkles, Settings, Sun, Moon } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare },
  { id: 'notes', label: 'Notes', icon: StickyNote },
  { id: 'pomodoro', label: 'Focus Timer', icon: Timer },
  { id: 'assistant', label: 'AI Assistant', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ active, onNavigate, darkMode, onToggleDarkMode }) {
  return (
    <aside className="w-full sm:w-56 sm:min-h-screen sm:sticky sm:top-0 border-b sm:border-b-0 sm:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex sm:flex-col">
      <div className="px-5 py-5 hidden sm:flex sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-brand-600 flex items-center justify-center text-white font-bold">F</div>
            <span className="font-semibold text-lg">Flow</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">AI Productivity Assistant</p>
        </div>
      </div>
      <nav className="flex sm:flex-col gap-1 px-2 py-2 sm:py-0 overflow-x-auto sm:overflow-visible w-full sm:flex-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              active === id
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Icon size={18} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}

        {/* Dark mode toggle: on mobile it sits inline with the nav row, on desktop it's pinned to the bottom */}
        <button
          onClick={onToggleDarkMode}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 sm:mt-auto sm:mb-4"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          <span className="hidden sm:inline">{darkMode ? 'Light mode' : 'Dark mode'}</span>
        </button>
      </nav>
    </aside>
  );
}
