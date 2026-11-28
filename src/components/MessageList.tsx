import { useEffect, useRef } from 'react';
import { Settings, Trash2, FileCode, ChevronRight } from 'lucide-react';
import type { Message } from '@/types';

interface Props {
  messages: Message[];
  hasKey: boolean;
  roleLabel: string;
  roleHint: string;
  onOpenSettings: () => void;
  onClearChat: () => void;
}

export function MessageList({ messages, hasKey, roleLabel, roleHint, onOpenSettings, onClearChat }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-3 pt-3 pb-1">
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center px-6 gap-3">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Settings className="w-6 h-6 text-emerald-400" strokeWidth={1.8} />
          </div>
          <p className="text-zinc-200 font-medium">Чат с ролью «{roleLabel}»</p>
          <p className="text-sm text-zinc-500 leading-relaxed">{roleHint}</p>
          {!hasKey && (
            <button
              onClick={onOpenSettings}
              className="mt-1 text-sm font-medium text-emerald-400 hover:text-emerald-300 active:scale-95 transition"
            >
              Вставить API-ключ в настройках
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {messages.map((m) => {
            // Разбиваем текст на части, чтобы найти упоминание файла
            const parts = m.content.split(/(📄 Создан файл: [^\n]+)/g);

            return (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={
                    m.error
                      ? 'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed bg-red-500/10 border border-red-500/25 text-red-200'
                      : m.role === 'user'
                        ? 'max-w-[85%] rounded-2xl rounded-br-md px-3.5 py-2.5 text-sm leading-relaxed bg-emerald-600 text-white'
                        : 'max-w-[85%] rounded-2xl rounded-bl-md px-3.5 py-2.5 text-sm leading-relaxed bg-zinc-800 border border-zinc-700/60 text-zinc-100 whitespace-pre-wrap break-words'
                  }
                >
                  {parts.map((part, index) => {
                    // Если это строка про создание файла, рисуем красивую карточку
                    if (part.startsWith('📄 Создан файл: ')) {
                      const fileName = part.replace('📄 Создан файл: ', '');
                      return (
                        <div key={index} className="mt-2 mb-1 flex items-center justify-between gap-3 p-3 rounded-xl bg-zinc-900/50 border border-zinc-700/50">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0">
                              <FileCode className="w-4 h-4 text-emerald-400" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-zinc-200 truncate">{fileName}</p>
                              <p className="text-[10px] text-zinc-500">Готов к запуску</p>
                            </div>
                          </div>
                          {/* Показываем кнопку открытия (в будущем она будет открывать превью) */}
                          <button className="text-xs font-medium text-emerald-400 flex items-center gap-0.5 hover:text-emerald-300">
                            Открыть
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    }
                    // Обычный текст
                    return <span key={index}>{part}</span>;
                  })}
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>
      )}
      {messages.length > 0 && (
        <div className="flex justify-center py-3">
          <button
            onClick={onClearChat}
            className="flex items-center gap-1.5 text-xs text-zinc-500 hover:text-red-400 active:scale-95 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Очистить чат
          </button>
        </div>
      )}
    </div>
  );
}