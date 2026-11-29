import type { RoleId } from '@/types';

export interface AgentRole {
  id: RoleId;
  label: string;
  prompt: string;
}

export const FILE_INSTRUCTION = `

ПРАВИЛА РАБОТЫ:
1. Если пользователь просит объяснить, рассказать, научить или дать гайд — отвечай обычным текстом.
2. Если пользователь просит СОЗДАТЬ игру, сайт, скрипт или файл — ты ОБЯЗАН выдать результат строго в таком формате:
[CREATE_FILE: имя_файла.расширение]
(сюда пиши только сам код)
[/CREATE_FILE]
НИКОГДА не используй markdown-разметку (например, три обратные кавычки и html) внутри файла.`;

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