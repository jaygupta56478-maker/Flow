import { useState } from 'react';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { storage } from '../storage';
import { api } from '../api';

export default function SettingsPanel() {
  const [settings, setSettings] = useState(storage.getSettings());
  const [status, setStatus] = useState(null); // null | 'checking' | 'ok' | 'error'
  const [statusMsg, setStatusMsg] = useState('');

  function update(field, value) {
    const next = { ...settings, [field]: value };
    setSettings(next);
    storage.setSettings(next);
  }

  async function testConnection() {
    setStatus('checking');
    try {
      await api.healthCheck();
      setStatus('ok');
      setStatusMsg('Backend is reachable.');
    } catch (err) {
      setStatus('error');
      setStatusMsg(err.message || 'Could not reach backend.');
    }
  }

  function exportData() {
    const data = {
      tasks: storage.getTasks(),
      notes: storage.getNotes(),
      pomodoro: storage.getPomodoroStats(),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-slate-500 text-sm mt-1">Connect your backend and manage your data.</p>
      </div>

      <div className="card p-4 space-y-3">
        <label className="text-sm font-medium">Backend URL</label>
        <input
          className="input"
          value={settings.backendUrl}
          onChange={(e) => update('backendUrl', e.target.value)}
          placeholder="http://localhost:5000"
        />
        <p className="text-xs text-slate-400">
          Point this at your deployed backend (e.g. Render URL) once you deploy it. Locally, leave as
          http://localhost:5000.
        </p>
        <div className="flex items-center gap-3">
          <button onClick={testConnection} className="btn-secondary flex items-center gap-2 text-xs">
            {status === 'checking' && <Loader2 size={14} className="animate-spin" />}
            Test connection
          </button>
          {status === 'ok' && (
            <span className="text-xs text-emerald-600 flex items-center gap-1">
              <CheckCircle2 size={14} /> {statusMsg}
            </span>
          )}
          {status === 'error' && (
            <span className="text-xs text-rose-600 flex items-center gap-1">
              <XCircle size={14} /> {statusMsg}
            </span>
          )}
        </div>
      </div>

      <div className="card p-4 space-y-3">
        <label className="text-sm font-medium">Your data</label>
        <p className="text-xs text-slate-400">
          All tasks, notes and stats live only in this browser's local storage — nothing is sent to any
          server except your chat messages (to generate AI replies). Export a backup anytime.
        </p>
        <button onClick={exportData} className="btn-secondary text-xs">
          Export data as JSON
        </button>
      </div>

      <div className="card p-4 space-y-1">
        <label className="text-sm font-medium">About Flow</label>
        <p className="text-xs text-slate-400">
          Flow is a free, self-hosted productivity assistant. Frontend deploys free on Vercel/Netlify,
          backend deploys free on Render/Railway. See the README for full deployment instructions.
        </p>
      </div>
    </div>
  );
}
