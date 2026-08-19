import { storage } from './storage';

function getBaseUrl() {
  const settings = storage.getSettings();
  return (settings.backendUrl || 'http://localhost:5000').replace(/\/$/, '');
}

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  async chat(message, { context, history } = {}) {
    const res = await fetch(`${getBaseUrl()}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, context, history }),
    });
    return handleResponse(res);
  },

  async suggestSubtasks(task) {
    const res = await fetch(`${getBaseUrl()}/api/ai/suggest-subtasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ task }),
    });
    return handleResponse(res);
  },

  async healthCheck() {
    const res = await fetch(`${getBaseUrl()}/api/health`);
    return handleResponse(res);
  },
};
