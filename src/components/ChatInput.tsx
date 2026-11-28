import { useRef, useState } from 'react';
import { ArrowUp, Square, Loader2 } from 'lucide-react';

interface Props {
  disabled: boolean;
  isStreaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}

export function ChatInput({ disabled, isStreaming, onSend, onStop }: Props) {
  const [text, setText] = useState('');
  const areaRef = useRef<HTMLTextAreaElement>(null);

  const submit = () => {
    const value = text.trim();
    if (!value || disabled || isStreaming) return;
    onSend(value);
    setText('');
    requestAnimationFrame(() => areaRef.current?.focus());
  };

  return (
    <div className="border-t border-zinc-800 bg-zinc-900/95 backdrop-blur px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
      <div className="flex items-end gap-2">
        <textarea
          ref={areaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          rows={1}
          placeholder={disabled ? 'Сначала укажите API-ключ' : 'Сообщение…'}
          disabled={disabled}
          className="flex-1 resize-none max-h-32 rounded-2xl bg-zinc-800 border border-zinc-700 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 transition disabled:opacity-50"
        />
        {isStreaming ? (
          <button
            onClick={onStop}
            aria-label="Остановить"
            className="w-11 h-11 shrink-0 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-200 hover:bg-zinc-600 active:scale-95 transition"
          >
            <Square className="w-4 h-4 fill-current" />
          </button>
        ) : (
          <button
            onClick={submit}
            disabled={disabled || !text.trim()}
            aria-label="Отправить"
            className="w-11 h-11 shrink-0 rounded-full bg-emerald-600 flex items-center justify-center text-white hover:bg-emerald-500 active:scale-95 disabled:opacity-40 disabled:hover:bg-emerald-600 transition"
          >
            <ArrowUp className="w-5 h-5" strokeWidth={2.5} />
          </button>
        )}
      </div>
      {isStreaming && (
        <div className="flex items-center gap-1.5 mt-1.5 text-xs text-zinc-500">
          <Loader2 className="w-3 h-3 animate-spin" />
          Агент печатает…
        </div>
      )}
    </div>
  );
}
