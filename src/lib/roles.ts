import type { RoleId } from '@/types';

export interface AgentRole {
  id: RoleId;
  label: string;
  prompt: string;
}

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
