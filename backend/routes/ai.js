const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

const SYSTEM_PROMPT = `You are an embedded productivity assistant inside a task/notes/pomodoro app.
Be concise and practical. When the user shares their current tasks or notes as context,
use them directly instead of asking generic questions. Prefer short, actionable bullet
points over long paragraphs. You can help with: prioritizing tasks, breaking work into
subtasks, drafting notes, planning a day/week, and general productivity coaching.`;

function getModel(systemInstruction) {
  return genAI.getGenerativeModel({
    model: MODEL_NAME,
    systemInstruction,
  });
}

// POST /api/ai/chat
// body: { message: string, context?: { tasks?: [], notes?: [] }, history?: [{role, content}] }
router.post('/chat', async (req, res, next) => {
  try {
    const { message, context, history } = req.body || {};

    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ error: 'A non-empty "message" string is required.' });
    }
    if (message.length > 4000) {
      return res.status(400).json({ error: 'Message too long (max 4000 characters).' });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'Server is missing GEMINI_API_KEY. Add it to backend/.env (see .env.example).',
      });
    }

    // Build a light-weight context block from the user's local tasks/notes, if provided
    let contextBlock = '';
    if (context?.tasks?.length) {
      const taskLines = context.tasks
        .slice(0, 30)
        .map((t) => `- [${t.completed ? 'x' : ' '}] ${t.title}${t.priority ? ` (priority: ${t.priority})` : ''}${t.dueDate ? ` (due: ${t.dueDate})` : ''}`)
        .join('\n');
      contextBlock += `\n\nUser's current tasks:\n${taskLines}`;
    }
    if (context?.notes?.length) {
      const noteLines = context.notes
        .slice(0, 10)
        .map((n) => `- ${n.title}: ${(n.content || '').slice(0, 200)}`)
        .join('\n');
      contextBlock += `\n\nUser's recent notes:\n${noteLines}`;
    }

    // Gemini's chat history uses role "user" / "model" (not "assistant"), and each
    // entry must be shaped as { role, parts: [{ text }] }.
    const historyForGemini = [];
    if (Array.isArray(history)) {
      for (const turn of history.slice(-10)) {
        if (turn && (turn.role === 'user' || turn.role === 'assistant') && typeof turn.content === 'string') {
          historyForGemini.push({
            role: turn.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: turn.content }],
          });
        }
      }
    }
    // Drop a trailing "user" entry from history if present, since we send the
    // latest message separately below (Gemini expects history to end on "model").
    if (historyForGemini.length && historyForGemini[historyForGemini.length - 1].role === 'user') {
      historyForGemini.pop();
    }

    const model = getModel(SYSTEM_PROMPT);
    const chat = model.startChat({
      history: historyForGemini,
      generationConfig: { maxOutputTokens: 800 },
    });

    const result = await chat.sendMessage(message + contextBlock);
    const reply = result.response.text();

    res.json({
      reply,
      model: MODEL_NAME,
      usage: result.response.usageMetadata || null,
    });
  } catch (err) {
    if (err?.status === 401 || err?.message?.includes('API key')) {
      return res.status(401).json({ error: 'Invalid Gemini API key.' });
    }
    if (err?.status === 429) {
      return res.status(429).json({ error: 'Gemini API rate limit reached. Try again shortly.' });
    }
    next(err);
  }
});

// POST /api/ai/suggest-subtasks
// body: { task: string }
router.post('/suggest-subtasks', async (req, res, next) => {
  try {
    const { task } = req.body || {};
    if (!task || typeof task !== 'string' || !task.trim()) {
      return res.status(400).json({ error: 'A non-empty "task" string is required.' });
    }
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Server is missing GEMINI_API_KEY.' });
    }

    const model = getModel(
      'Break the given task into 3-6 concrete, actionable subtasks. Respond ONLY with a JSON array of short strings, nothing else, no markdown fences.'
    );

    const result = await model.generateContent(`Task: ${task}`);
    const text = result.response.text();

    let subtasks = [];
    try {
      const cleaned = (text || '[]').replace(/```json|```/g, '').trim();
      subtasks = JSON.parse(cleaned);
    } catch {
      subtasks = [];
    }

    res.json({ subtasks });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
