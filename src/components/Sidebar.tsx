import { useEffect, useState } from 'react';
import { X, Plus, Folder, Pencil, Trash2, Check } from 'lucide-react';
import type { Project } from '@/types';

interface Props {
  open: boolean;
  projects: Project[];
  activeProjectId: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function Sidebar({ open, projects, activeProjectId, onSelect, onCreate, onRename, onDelete, onClose }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!open) setEditingId(null);
  }, [open]);

  const startRename = (p: Project) => {
    setEditingId(p.id);
    setDraft(p.name);
  };

  const submitRename = () => {
    const name = draft.trim();
    if (editingId && name) onRename(editingId, name);
    setEditingId(null);
  };

  const remove = (p: Project) => {
    if (window.confirm(`Удалить проект «${p.name}»? История чатов и заметки будут потеряны.`)) {
      onDelete(p.id);
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity md:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-zinc-900 border-r border-zinc-800 flex flex-col transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
          <h2 className="text-sm font-semibold text-zinc-100">Проекты</h2>
          <button
            onClick={onClose}
            aria-label="Закрыть меню"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 active:scale-95 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {projects.map((p) => (
            <div
              key={p.id}
              className={`group flex items-center gap-1 rounded-xl px-2 py-1 mb-0.5 transition ${
                p.id === activeProjectId ? 'bg-emerald-500/10 border border-emerald-500/25' : 'border border-transparent hover:bg-zinc-800/60'
              }`}
            >
              {editingId === p.id ? (
                <>
                  <input
                    autoFocus
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitRename();
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    className="flex-1 min-w-0 bg-zinc-800 rounded-lg px-2 py-1.5 text-sm text-zinc-100 outline-none border border-emerald-500/50"
                  />
                  <button
                    onClick={submitRename}
                    aria-label="Сохранить название"
                    className="w-8 h-8 shrink-0 flex items-center justify-center text-emerald-400 hover:text-emerald-300 active:scale-95 transition"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      onSelect(p.id);
                      onClose();
                    }}
                    className="flex-1 min-w-0 flex items-center gap-2 py-2 text-left"
                  >
                    <Folder className={`w-4 h-4 shrink-0 ${p.id === activeProjectId ? 'text-emerald-400' : 'text-zinc-500'}`} />
                    <span className={`text-sm truncate ${p.id === activeProjectId ? 'text-zinc-100 font-medium' : 'text-zinc-300'}`}>
                      {p.name}
                    </span>
                  </button>
                  <button
                    onClick={() => startRename(p)}
                    aria-label="Переименовать проект"
                    className="w-8 h-8 shrink-0 flex items-center justify-center text-zinc-500 hover:text-zinc-200 active:scale-95 transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => remove(p)}
                    aria-label="Удалить проект"
                    className="w-8 h-8 shrink-0 flex items-center justify-center text-zinc-500 hover:text-red-400 active:scale-95 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-zinc-800">
          <button
            onClick={onCreate}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 hover:bg-emerald-500/20 active:scale-[0.98] transition"
          >
            <Plus className="w-4 h-4" />
            Новый проект
          </button>
        </div>
      </aside>
    </>
  );
}
