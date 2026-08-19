import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { storage, uid } from '../storage';

export default function NoteList({ notes, setNotes }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [openNote, setOpenNote] = useState(null);

  function persist(next) {
    setNotes(next);
    storage.setNotes(next);
  }

  function addNote(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const note = {
      id: uid(),
      title: title.trim(),
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };
    persist([note, ...notes]);
    setTitle('');
    setContent('');
  }

  function deleteNote(id) {
    persist(notes.filter((n) => n.id !== id));
    if (openNote?.id === id) setOpenNote(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Notes</h1>
        <p className="text-slate-500 text-sm mt-1">Jot down ideas, meeting notes, and references.</p>
      </div>

      <form onSubmit={addNote} className="card p-4 space-y-3">
        <input
          className="input"
          placeholder="Note title…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="input min-h-[90px] resize-y"
          placeholder="Write something…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <button type="submit" className="btn-primary flex items-center gap-1">
          <Plus size={16} /> Add Note
        </button>
      </form>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {notes.length === 0 && (
          <div className="card p-8 text-center text-slate-400 text-sm col-span-full">No notes yet.</div>
        )}
        {notes.map((note) => (
          <div key={note.id} onClick={() => setOpenNote(note)} className="card p-4 cursor-pointer hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-medium text-sm">{note.title}</h3>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteNote(note.id);
                }}
                className="text-slate-400 hover:text-rose-600"
              >
                <Trash2 size={14} />
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2 line-clamp-3 whitespace-pre-wrap">{note.content}</p>
            <p className="text-[11px] text-slate-400 mt-3">{new Date(note.createdAt).toLocaleDateString()}</p>
          </div>
        ))}
      </div>

      {openNote && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50" onClick={() => setOpenNote(null)}>
          <div className="card p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-lg font-semibold">{openNote.title}</h2>
              <button onClick={() => setOpenNote(null)} className="text-slate-400 hover:text-slate-700">
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-4 whitespace-pre-wrap">{openNote.content}</p>
          </div>
        </div>
      )}
    </div>
  );
}
