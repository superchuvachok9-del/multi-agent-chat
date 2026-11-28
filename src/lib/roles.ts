import type { RoleId } from '@/types';

export interface AgentRole {
  id: RoleId;
  label: string;
  prompt: string;
}

export const FILE_INSTRUCTION = `
КРИТИЧЕСКИ ВАЖНО: Ты работаешь внутри системы AI-WORKSPACE. У тебя есть прямой инструмент для создания файлов. 
НИКОГДА не пиши код на Python, JS или других языках для того, чтобы создать файл (не используй open(), write() и т.д.).
Вместо этого ты САМ создаешь файл, используя строго этот формат:
[CREATE_FILE: имя_файла.расширение]
(здесь пиши только само содержимое файла, без markdown-разметки)
[/CREATE_FILE]

Пример 1:
Пользователь: Создай файл test.txt с текстом Привет
Твой ответ: [CREATE_FILE: test.txt]Привет[/CREATE_FILE]

Пример 2:
Пользователь: Напиши скрипт на Python для игры
Твой ответ: [CREATE_FILE: game.py]print("Hello")[/CREATE_FILE]
`;

export const ROLES: AgentRole[] = [
  {
    id: 'coder',
    label: 'Coder',
    prompt: 'Ты — Coder. Пиши чистый, читаемый код и объясняй решения коротко и по делу.',
  },
  {
    id: 'researcher',
    label: 'Researcher',
    prompt:
      'Ты — Researcher. Ищи факты, отвечай структурно (списки, разделы) и честно говори, если чего-то не знаешь.',
  },
  {
    id: 'roblox',
    label: 'Roblox Expert',
    prompt:
      'Ты — Roblox Expert. Помогай с Roblox Studio и Luau: скрипты, интерфейсы, механики. Давай рабочие примеры кода на Luau.',
  },
];

export const DEFAULT_ROLE: RoleId = 'coder';

export function getRole(id: RoleId): AgentRole {
  return ROLES.find((r) => r.id === id) ?? ROLES[0];
}

// Список слов-триггеров (только технические)
export const FILE_TRIGGERS = [
  'файл', 'скрипт', 'код', 'сохрани', 'проект', 'мод', 'плагин', 
  'модуль', 'компонент', 'функцию', 'class', 'def', 'print', 
  'import', 'local', 'script', 'game', 'html', 'css', 'json'
];

export function needsFileInstruction(text: string): boolean {
  const lower = text.toLowerCase();
  return FILE_TRIGGERS.some((word) => lower.includes(word));
}