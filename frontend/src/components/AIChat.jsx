import { useEffect, useRef, useState } from 'react';
import { Send, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { storage } from '../storage';
import { api } from '../api';

const QUICK_PROMPTS = [
  'Help me plan my day from my current tasks',
  'What should I prioritize today?',
  'Summarize my open tasks',
  'Give me a 3-step plan to tackle my biggest task',
];

export default function AIChat({ tasks, notes }) {
  const [messages, setMessages] = useState(storage.getChatHistory());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  function persist(next) {
    setMessages(next);
    storage.setChatHistory(next);
  }

  async function send(text) {
    const trimmed = (text ?? input).trim();
    if (!trimmed || loading) return;
    setError('');
    const userMsg = { role: 'user', content: trimmed };
    const nextMessages = [...messages, userMsg];
    persist(nextMessages);
    setInput('');
    setLoading(true);
    try {
      const { reply } = await api.chat(trimmed, {
        context: { tasks, notes },
        history: nextMessages.slice(-10),
      });
      persist([...nextMessages, { role: 'assistant', content: reply }]);
    } catch (err) {
      setError(err.message || 'Failed to reach the AI backend. Make sure it is running and GEMINI_API_KEY is set.');
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    persist([]);
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3rem)] sm:h-[calc(100vh-2.5rem)]">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <Sparkles size={22} className="text-brand-600" /> AI Assistant
          </h1>
          <p className="text-slate-500 text-sm mt-1">Ask about your tasks, get plans, or just brainstorm.</p>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="btn-secondary flex items-center gap-1 text-xs">
            <Trash2 size={14} /> Clear
          </button>
        )}
      </div>

      <div className="card flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center gap-4 py-10">
              <Sparkles size={32} className="text-brand-300" />
              <p className="text-slate-400 text-sm max-w-sm">
                Ask me anything about your productivity — I can see your current tasks and notes to give
                grounded suggestions.
              </p>
              <div className="flex flex-wrap gap-2 justify-center max-w-md">
                {QUICK_PROMPTS.map((p) => (
                  <button key={p} onClick={() => send(p)} className="btn-secondary text-xs">
                    {p}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-brand-600 text-white rounded-br-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-bl-sm'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-sm px-4 py-2.5 flex items-center gap-2 text-sm text-slate-500">
                <Loader2 size={14} className="animate-spin" /> Thinking…
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {error && <p className="text-xs text-rose-600 px-4 pb-2">{error}</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="border-t border-slate-200 dark:border-slate-800 p-3 flex gap-2"
        >
          <input
            className="input flex-1"
            placeholder="Ask your assistant…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-1">
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
