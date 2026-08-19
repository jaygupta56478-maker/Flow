import { useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import NoteList from './components/NoteList';
import Pomodoro from './components/Pomodoro';
import AIChat from './components/AIChat';
import SettingsPanel from './components/SettingsPanel';
import { storage } from './storage';

function getInitialDarkMode() {
  const settings = storage.getSettings();
  if (settings.theme === 'dark') return true;
  if (settings.theme === 'light') return false;
  // no explicit preference saved yet — fall back to the OS/browser setting
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [tasks, setTasks] = useState(storage.getTasks());
  const [notes, setNotes] = useState(storage.getNotes());
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    document.title = 'Flow — AI Productivity Assistant';
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    storage.setSettings({ ...storage.getSettings(), theme: darkMode ? 'dark' : 'light' });
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col sm:flex-row">
      <Sidebar active={page} onNavigate={setPage} darkMode={darkMode} onToggleDarkMode={() => setDarkMode((d) => !d)} />
      <main className="flex-1 p-4 sm:p-8 max-w-5xl mx-auto w-full">
        {page === 'dashboard' && <Dashboard tasks={tasks} notes={notes} onNavigate={setPage} />}
        {page === 'tasks' && <TaskList tasks={tasks} setTasks={setTasks} />}
        {page === 'notes' && <NoteList notes={notes} setNotes={setNotes} />}
        {page === 'pomodoro' && <Pomodoro />}
        {page === 'assistant' && <AIChat tasks={tasks} notes={notes} />}
        {page === 'settings' && <SettingsPanel />}
      </main>
    </div>
  );
}
