import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { storage } from '../storage';

const MODES = {
  focus: { label: 'Focus', minutes: 25 },
  short: { label: 'Short Break', minutes: 5 },
  long: { label: 'Long Break', minutes: 15 },
};

export default function Pomodoro() {
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [stats, setStats] = useState(storage.getPomodoroStats());
  const intervalRef = useRef(null);

  useEffect(() => {
    const today = new Date().toDateString();
    if (stats.lastDate !== today) {
      const reset = { sessionsToday: 0, totalFocusMinutes: stats.totalFocusMinutes, lastDate: today };
      setStats(reset);
      storage.setPomodoroStats(reset);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setSecondsLeft(MODES[mode].minutes * 60);
    setRunning(false);
  }, [mode]);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            handleComplete();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  function handleComplete() {
    setRunning(false);
    if (mode === 'focus') {
      const next = {
        sessionsToday: stats.sessionsToday + 1,
        totalFocusMinutes: stats.totalFocusMinutes + MODES.focus.minutes,
        lastDate: new Date().toDateString(),
      };
      setStats(next);
      storage.setPomodoroStats(next);
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification(mode === 'focus' ? 'Focus session complete! Take a break.' : 'Break over — back to focus.');
    }
  }

  function reset() {
    setRunning(false);
    setSecondsLeft(MODES[mode].minutes * 60);
  }

  function requestNotifPermission() {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const progress = 1 - secondsLeft / (MODES[mode].minutes * 60);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Focus Timer</h1>
        <p className="text-slate-500 text-sm mt-1">Pomodoro technique to stay in flow.</p>
      </div>

      <div className="flex gap-2">
        {Object.entries(MODES).map(([key, m]) => (
          <button
            key={key}
            onClick={() => setMode(key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
              mode === key ? 'bg-brand-600 text-white' : 'btn-secondary'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="card p-10 flex flex-col items-center gap-6">
        <div className="relative h-56 w-56">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
            <circle cx="50" cy="50" r="45" strokeWidth="6" className="stroke-slate-200 dark:stroke-slate-800" fill="none" />
            <circle
              cx="50"
              cy="50"
              r="45"
              strokeWidth="6"
              strokeLinecap="round"
              className="stroke-brand-600 transition-all duration-1000"
              fill="none"
              strokeDasharray={2 * Math.PI * 45}
              strokeDashoffset={2 * Math.PI * 45 * (1 - progress)}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-4xl font-semibold tabular-nums">{mins}:{secs}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              requestNotifPermission();
              setRunning((r) => !r);
            }}
            className="btn-primary flex items-center gap-2 px-6"
          >
            {running ? <Pause size={16} /> : <Play size={16} />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button onClick={reset} className="btn-secondary flex items-center gap-2">
            <RotateCcw size={16} /> Reset
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="card p-4 text-center">
          <p className="text-2xl font-semibold">{stats.sessionsToday}</p>
          <p className="text-xs text-slate-500 mt-1">Sessions today</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-semibold">{stats.totalFocusMinutes}</p>
          <p className="text-xs text-slate-500 mt-1">Total focus minutes</p>
        </div>
      </div>
    </div>
  );
}
