import { useState } from 'react';
import { X, FolderOpen, Trash2, Pencil, Check, FileCode, Play } from 'lucide-react';
import type { ProjectFile } from '@/types';

interface Props {
  open: boolean;
  files: ProjectFile[];
  onDelete: (fileId: string) => void;
  onUpdate: (fileId: string, content: string) => void;
  onClose: () => void;
}

export function FilesPanel({ open, files, onDelete, onUpdate, onClose }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [previewFile, setPreviewFile] = useState<ProjectFile | null>(null);

  if (!open) return null;

  const startEdit = (file: ProjectFile) => {
    setEditingId(file.id);
    setDraft(file.content);
  };

  const submitEdit = () => {
    if (editingId) {
      onUpdate(editingId, draft);
      setEditingId(null);
    }
  };

  const remove = (file: ProjectFile) => {
    if (window.confirm(`Удалить файл «${file.name}»?`)) {
      onDelete(file.id);
    }
  };

  // Если открыт предпросмотр (игра)
  if (previewFile) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-zinc-950">
        <div className="shrink-0 flex items-center justify-between px-4 py-3 bg-zinc-900 border-b border-zinc-800">
          <span className="text-sm font-medium text-zinc-100 truncate">{previewFile.name}</span>
          <button
            onClick={() => setPreviewFile(null)}
            className="px-3 py-1.5 rounded-lg text-sm font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 active:scale-95 transition"
          >
            Закрыть
          </button>
        </div>
        <iframe
          srcDoc={previewFile.content}
          className="flex-1 w-full bg-white border-none"
          sandbox="allow-scripts allow-same-origin allow-modals allow-forms"
          title="Предпросмотр"
        />
      </div>
    );
  }

  // Основное окно со списком файлов
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-zinc-900 border-t border-zinc-800 rounded-t-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between mb-3 shrink-0">
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-emerald-400" />
            Файлы проекта ({files.length})
          </h2>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 active:scale-95 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {files.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-10 gap-2">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <FileCode className="w-5 h-5 text-emerald-400" strokeWidth={1.8} />
            </div>
            <p className="text-zinc-200 font-medium text-sm">Пока нет файлов</p>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Попроси агента создать файл, и он появится здесь.
            </p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto -mx-1 px-1 space-y-2">
            {files.map((file) => (
              <div key={file.id} className="rounded-xl bg-zinc-800/60 border border-zinc-700/60 p-3">
                {editingId === file.id ? (
                  <>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-zinc-100 truncate">{file.name}</span>
                      <button
                        onClick={submitEdit}
                        aria-label="Сохранить"
                        className="w-8 h-8 shrink-0 flex items-center justify-center text-emerald-400 hover:text-emerald-300 active:scale-95 transition"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                    <textarea
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      rows={8}
                      className="w-full resize-none rounded-lg bg-zinc-900 border border-zinc-700 px-3 py-2 text-xs font-mono text-zinc-100 outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition"
                    />
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <FileCode className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                        <span className="text-sm font-medium text-zinc-100 truncate">{file.name}</span>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        {/* Кнопка Запустить (только для HTML) */}
                        {file.name.endsWith('.html') && (
                          <button
                            onClick={() => setPreviewFile(file)}
                            aria-label="Запустить"
                            className="w-8 h-8 flex items-center justify-center text-emerald-400 hover:text-emerald-300 active:scale-95 transition"
                            title="Запустить"
                          >
                            <Play className="w-4 h-4 fill-current" />
                          </button>
                        )}
                        <button
                          onClick={() => startEdit(file)}
                          aria-label="Редактировать"
                          className="w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-zinc-200 active:scale-95 transition"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => remove(file)}
                          aria-label="Удалить"
                          className="w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-red-400 active:scale-95 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <pre className="text-[11px] leading-relaxed text-zinc-400 font-mono whitespace-pre-wrap break-words line-clamp-3">
                      {file.content.slice(0, 200)}
                      {file.content.length > 200 ? '…' : ''}
                    </pre>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}