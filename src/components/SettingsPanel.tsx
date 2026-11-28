import { useRef, useState } from 'react';
import { X, Eye, EyeOff, KeyRound, ExternalLink, Cpu, Download, Upload } from 'lucide-react';
import { MODELS } from '@/lib/groq';

interface Props {
  open: boolean;
  currentKey: string;
  currentModel: string;
  onSave: (key: string, model: string) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onClose: () => void;
}

export function SettingsPanel({ open, currentKey, currentModel, onSave, onExport, onImport, onClose }: Props) {
  const [value, setValue] = useState(currentKey);
  const [model, setModel] = useState(currentModel);
  const [visible, setVisible] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative w-full max-w-md bg-zinc-900 border-t border-zinc-800 rounded-t-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-zinc-100 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-emerald-400" />
            Настройки
          </h2>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 active:scale-95 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <label className="block text-sm font-medium text-zinc-300 mb-1.5">
          Groq API-ключ
        </label>
        <div className="relative mb-1.5">
          <input
            type={visible ? 'text' : 'password'}
            value={value}
            onChange={(e) => setValue(e.target.value.trim())}
            placeholder="gsk_…"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl bg-zinc-800 border border-zinc-700 px-3.5 py-2.5 pr-11 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition"
          />
          <button
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Скрыть ключ' : 'Показать ключ'}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-zinc-500 hover:text-zinc-300 transition"
          >
            {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-xs text-zinc-500 leading-relaxed mb-1.5">
          Ключ хранится только на вашем устройстве и отправляется напрямую в Groq.
        </p>
        <a
          href="https://console.groq.com/keys"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 mb-4 transition"
        >
          Получить бесплатный ключ
          <ExternalLink className="w-3 h-3" />
        </a>

        <label className="block text-sm font-medium text-zinc-300 mb-1.5">
          Модель
        </label>
        <div className="relative mb-5">
          <Cpu className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full appearance-none rounded-xl bg-zinc-800 border border-zinc-700 pl-10 pr-9 py-2.5 text-sm text-zinc-100 outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition"
          >
            {MODELS.map((m) => (
              <option key={m.id} value={m.id} className="bg-zinc-900">
                {m.label}
              </option>
            ))}
          </select>
          <svg
            className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <label className="block text-sm font-medium text-zinc-300 mb-1.5">
          Резервная копия
        </label>
        <div className="flex gap-2.5 mb-2">
          <button
            onClick={onExport}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 active:scale-[0.98] transition flex items-center justify-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Экспорт
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 active:scale-[0.98] transition flex items-center justify-center gap-1.5"
          >
            <Upload className="w-4 h-4" />
            Импорт
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) onImport(file);
            }}
          />
        </div>
        <p className="text-xs text-zinc-500 leading-relaxed mb-5">
          В файл попадают проекты, заметки и чаты. API-ключ не сохраняется.
        </p>

        <div className="flex gap-2.5">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 active:scale-[0.98] transition"
          >
            Отмена
          </button>
          <button
            onClick={() => onSave(value.trim(), model)}
            className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] transition"
          >
            Сохранить
          </button>
        </div>
      </div>
    </div>
  );
}
