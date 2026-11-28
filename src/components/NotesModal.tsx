import { useState } from 'react';
import { X, StickyNote } from 'lucide-react';

interface Props {
  open: boolean;
  projectName: string;
  notes: string;
  onSave: (notes: string) => void;
  onClose: () => void;
}

export function NotesModal({ open, projectName, notes, onSave, onClose }: Props) {
  const [value, setValue] = useState(notes);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-zinc-900 border-t border-zinc-800 rounded-t-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <StickyNote className="w-4 h-4 text-emerald-400" />
            Заметки — {projectName}
          </h2>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 active:scale-95 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={6}
          placeholder="Например: проект — платформер на Roblox, используй Luau, стиль кода строгий…"
          className="w-full resize-none rounded-xl bg-zinc-800 border border-zinc-700 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition"
        />
        <p className="text-xs text-zinc-500 leading-relaxed mt-1.5 mb-4">
          Текст заметок агент видит как контекст проекта в каждом диалоге.
        </p>
        <div className="flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 active:scale-[0.98] transition"
          >
            Отмена
          </button>
          <button
            onClick={() => onSave(value.trim())}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] transition"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}
