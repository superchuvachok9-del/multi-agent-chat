import type { AppState, Message, Project, ProjectFile, RoleId } from '@/types';
import { DEFAULT_MODEL, MODELS } from '@/lib/groq';
import { ROLES, DEFAULT_ROLE } from '@/lib/roles';

const STATE_KEY = 'chat.appState.v2';
const LEGACY_MESSAGES_KEY = 'chat.messages.v1';
const LEGACY_API_KEY = 'groq.apiKey';
const LEGACY_MODEL_KEY = 'groq.model';

const ROLE_IDS: RoleId[] = ROLES.map((r) => r.id);

function emptyChats(): Record<RoleId, Message[]> {
  return { coder: [], researcher: [], roblox: [] };
}

function emptyFiles(): ProjectFile[] {
  return [];
}

function newProject(name: string): Project {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    notes: '',
    chats: emptyChats(),
    files: emptyFiles(),
  };
}

function sanitizeChats(raw: unknown): Record<RoleId, Message[]> {
  const chats = emptyChats();
  if (!raw || typeof raw !== 'object') return chats;
  for (const roleId of ROLE_IDS) {
    const list = (raw as Record<string, unknown>)[roleId];
    if (!Array.isArray(list)) continue;
    chats[roleId] = list.filter(
      (m): m is Message =>
        !!m &&
        typeof m.id === 'string' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string'
    );
  }
  return chats;
}

function sanitizeFiles(raw: unknown): ProjectFile[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (f): f is ProjectFile =>
        !!f &&
        typeof f.id === 'string' &&
        typeof f.name === 'string' &&
        typeof f.content === 'string'
    )
    .map((f) => ({
      ...f,
      createdAt: typeof f.createdAt === 'number' ? f.createdAt : Date.now(),
      updatedAt: typeof f.updatedAt === 'number' ? f.updatedAt : Date.now(),
    }));
}

function sanitizeProject(raw: unknown): Project | null {
  if (!raw || typeof raw !== 'object') return null;
  const p = raw as Record<string, unknown>;
  if (typeof p.id !== 'string' || typeof p.name !== 'string') return null;
  return {
    id: p.id,
    name: p.name,
    notes: typeof p.notes === 'string' ? p.notes : '',
    chats: sanitizeChats(p.chats),
    files: sanitizeFiles(p.files),
  };
}

function migrateLegacyState(): AppState {
  let legacyMessages: Message[] = [];
  try {
    const raw = localStorage.getItem(LEGACY_MESSAGES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) legacyMessages = sanitizeChats({ coder: parsed }).coder;
    }
  } catch {
    // ignore
  }

  let model = '';
  let apiKey = '';
  try {
    model = localStorage.getItem(LEGACY_MODEL_KEY) ?? '';
    apiKey = localStorage.getItem(LEGACY_API_KEY) ?? '';
  } catch {
    // ignore
  }
  const knownModel = MODELS.some((m) => m.id === model) ? model : DEFAULT_MODEL;

  const first = newProject('Первый проект');
  first.chats.coder = legacyMessages;

  const state: AppState = {
    projects: [first],
    activeProjectId: first.id,
    activeRole: DEFAULT_ROLE,
    model: knownModel,
  };

  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
    localStorage.removeItem(LEGACY_MESSAGES_KEY);
    if (apiKey) localStorage.setItem(LEGACY_API_KEY, apiKey);
  } catch {
    // ignore
  }
  return state;
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return migrateLegacyState();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return migrateLegacyState();

    const projects = Array.isArray(parsed.projects)
      ? parsed.projects
          .map(sanitizeProject)
          .filter((p: Project | null): p is Project => p !== null)
      : [];
    if (projects.length === 0) {
      const fallback = newProject('Первый проект');
      return {
        projects: [fallback],
        activeProjectId: fallback.id,
        activeRole: DEFAULT_ROLE,
        model: DEFAULT_MODEL,
      };
    }

    const activeProjectId = projects.some((p: Project) => p.id === parsed.activeProjectId)
      ? parsed.activeProjectId
      : projects[0].id;
    const activeRole: RoleId = ROLE_IDS.includes(parsed.activeRole) ? parsed.activeRole : DEFAULT_ROLE;
    const model = MODELS.some((m) => m.id === parsed.model) ? parsed.model : DEFAULT_MODEL;

    return { projects, activeProjectId, activeRole, model };
  } catch {
    return migrateLegacyState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // storage full or unavailable — keep working in memory
  }
}

export function getApiKey(): string {
  try {
    return localStorage.getItem(LEGACY_API_KEY) ?? '';
  } catch {
    return '';
  }
}

export function saveApiKey(key: string): void {
  try {
    if (key) localStorage.setItem(LEGACY_API_KEY, key);
    else localStorage.removeItem(LEGACY_API_KEY);
  } catch {
    // ignore
  }
}

export function buildExport(state: AppState): string {
  // API key is intentionally NOT included
  return JSON.stringify(
    {
      app: 'ai-workspace',
      version: 1,
      exportedAt: new Date().toISOString(),
      model: state.model,
      projects: state.projects,
    },
    null,
    2
  );
}

export function parseImport(text: string): Project[] | null {
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || !Array.isArray(data.projects)) return null;
    const projects = data.projects
      .map(sanitizeProject)
      .filter((p: Project | null): p is Project => p !== null);
    return projects.length > 0 ? projects : null;
  } catch {
    return null;
  }
}

export { newProject };