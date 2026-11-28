import { StickyNote, FolderOpen } from 'lucide-react';
import { ROLES } from '@/lib/roles';
import type { RoleId } from '@/types';

interface Props {
  active: RoleId;
  onChange: (role: RoleId) => void;
  onOpenNotes: () => void;
  onOpenFiles: () => void;
}

export function RoleTabs({ active, onChange, onOpenNotes, onOpenFiles }: Props) {
  return (
    <div className="shrink-0 flex items-center gap-1.5 px-3 py-2 border-b border-zinc-800 bg-zinc-950 overflow-x-auto">
      {ROLES.map((r) => (
        <button
          key={r.id}
          onClick={() => onChange(r.id)}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition active:scale-95 ${
            active === r.id
              ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
              : 'text-zinc-400 border border-zinc-800 hover:text-zinc-200 hover:border-zinc-700'
          }`}
        >
          {r.label}
        </button>
      ))}
      <button
        onClick={onOpenFiles}
        aria-label="Файлы проекта"
        className="shrink-0 ml-auto w-8 h-8 flex items-center justify-center rounded-full text-zinc-400 hover:text-emerald-300 hover:bg-zinc-800 active:scale-95 transition"
      >
        <FolderOpen className="w-4 h-4" />
      </button>
      <button
        onClick={onOpenNotes}
        aria-label="Заметки проекта"
        className="shrink-0 w-8 h-8 flex items-center justify-center rounded-full text-zinc-400 hover:text-emerald-300 hover:bg-zinc-800 active:scale-95 transition"
      >
        <StickyNote className="w-4 h-4" />
      </button>
    </div>
  );
}