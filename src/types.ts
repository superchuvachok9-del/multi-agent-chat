export type Role = 'user' | 'assistant';

export type RoleId = 'coder' | 'researcher' | 'roblox';

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
  error?: boolean;
}

// Новый тип для файла в песочнице
export interface ProjectFile {
  id: string;
  name: string;      // например "script.lua"
  content: string;   // сам код или текст
  createdAt: number;
  updatedAt: number;
}

export interface Project {
  id: string;
  name: string;
  notes: string;
  chats: Record<RoleId, Message[]>;
  files: ProjectFile[];  // НОВОЕ: файлы проекта
}

export interface AppState {
  projects: Project[];
  activeProjectId: string;
  activeRole: RoleId;
  model: string;
}