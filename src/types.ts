export type Role = 'user' | 'assistant';

export type RoleId = 'coder' | 'researcher' | 'roblox';

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
  error?: boolean;
}

export interface Project {
  id: string;
  name: string;
  notes: string;
  chats: Record<RoleId, Message[]>;
}

export interface AppState {
  projects: Project[];
  activeProjectId: string;
  activeRole: RoleId;
  model: string;
}
