// All app data (tasks, notes, pomodoro stats, settings) lives in the browser's
// localStorage. This keeps the app 100% free to run — no database, no
// per-user backend storage costs. Only AI chat requests hit the backend.

const KEYS = {
  tasks: 'flow.tasks',
  notes: 'flow.notes',
  pomodoro: 'flow.pomodoro',
  settings: 'flow.settings',
  chatHistory: 'flow.chatHistory',
};

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to save to localStorage', err);
  }
}

export const storage = {
  getTasks: () => load(KEYS.tasks, []),
  setTasks: (tasks) => save(KEYS.tasks, tasks),

  getNotes: () => load(KEYS.notes, []),
  setNotes: (notes) => save(KEYS.notes, notes),

  getPomodoroStats: () => load(KEYS.pomodoro, { sessionsToday: 0, totalFocusMinutes: 0, lastDate: null }),
  setPomodoroStats: (stats) => save(KEYS.pomodoro, stats),

  getSettings: () => load(KEYS.settings, { backendUrl: 'http://localhost:5000', theme: 'light' }),
  setSettings: (settings) => save(KEYS.settings, settings),

  getChatHistory: () => load(KEYS.chatHistory, []),
  setChatHistory: (history) => save(KEYS.chatHistory, history),
};

export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
