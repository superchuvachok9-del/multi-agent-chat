import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Settings, Bot, Menu } from 'lucide-react';
import { MessageList } from '@/components/MessageList';
import { ChatInput } from '@/components/ChatInput';
import { SettingsPanel } from '@/components/SettingsPanel';
import { Sidebar } from '@/components/Sidebar';
import { RoleTabs } from '@/components/RoleTabs';
import { NotesModal } from '@/components/NotesModal';
import { FilesPanel } from '@/components/FilesPanel';
import { loadState, saveState, getApiKey, saveApiKey, newProject, buildExport, parseImport } from '@/lib/storage';
import { getRole, FILE_INSTRUCTION } from '@/lib/roles';
import { streamGroqChat, GroqError } from '@/lib/groq';
import type { AppState, Message, RoleId, ProjectFile } from '@/types';

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const { projects, activeProjectId, activeRole, model } = state;
  const [apiKey, setApiKey] = useState<string>(() => getApiKey());
  const [isStreaming, setIsStreaming] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [filesOpen, setFilesOpen] = useState(false);
  const [previewFileId, setPreviewFileId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );
  const role = getRole(activeRole);
  const messages = activeProject.chats[activeRole] ?? [];

  const patchProject = useCallback((projectId: string, patch: (p: AppState['projects'][number]) => AppState['projects'][number]) => {
    setState((s) => ({
      ...s,
      projects: s.projects.map((p) => (p.id === projectId ? patch(p) : p)),
    }));
  }, []);

  const setMessages = useCallback(
    (updater: (prev: Message[]) => Message[]) => {
      patchProject(activeProject.id, (p) => ({
        ...p,
        chats: { ...p.chats, [activeRole]: updater(p.chats[activeRole] ?? []) },
      }));
    },
    [patchProject, activeProject.id, activeRole]
  );

  const processAgentResponse = useCallback(
    (rawText: string): { cleanText: string; newFiles: ProjectFile[] } => {
      const newFiles: ProjectFile[] = [];
      const regex = /\[CREATE_FILE:\s*([^\]]+)\]([\s\S]*?)\[\/CREATE_FILE\]/g;
      let match;
      while ((match = regex.exec(rawText)) !== null) {
        const fileName = match[1].trim();
        const content = match[2].trim();
        if (fileName) {
          newFiles.push({
            id: newId(),
            name: fileName,
            content,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          });
        }
      }
      const cleanText = rawText.replace(regex, (_, fileName) => `📄 Создан файл: ${fileName.trim()}`).trim();
      return { cleanText, newFiles };
    },
    []
  );

  const handleSelectProject = (id: string) => {
    setPreviewFileId(null);
    setState((s) => ({ ...s, activeProjectId: id }));
  };
  const handleSelectRole = (r: RoleId) => setState((s) => ({ ...s, activeRole: r }));

  const handleCreateProject = () => {
    const p = newProject(`Проект ${projects.length + 1}`);
    setPreviewFileId(null);
    setState((s) => ({ ...s, projects: [...s.projects, p], activeProjectId: p.id }));
  };

  const handleRenameProject = (id: string, name: string) => patchProject(id, (p) => ({ ...p, name }));

  const handleDeleteProject = (id: string) => {
    setPreviewFileId(null);
    setState((s) => {
      const rest = s.projects.filter((p) => p.id !== id);
      const projectsRest = rest.length > 0 ? rest : [newProject('Первый проект')];
      return {
        ...s,
        projects: projectsRest,
        activeProjectId: s.activeProjectId === id ? projectsRest[0].id : s.activeProjectId,
      };
    });
  };

  const handleSaveNotes = (notes: string) => {
    patchProject(activeProject.id, (p) => ({ ...p, notes }));
    setNotesOpen(false);
  };

  const handleSaveSettings = (key: string, nextModel: string) => {
    setApiKey(key);
    saveApiKey(key);
    setState((s) => ({ ...s, model: nextModel }));
    setSettingsOpen(false);
  };

  const handleExport = () => {
    const blob = new Blob([buildExport(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `ai-workspace-backup-${date}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImport = async (file: File) => {
    let text = '';
    try {
      text = await file.text();
    } catch {
      window.alert('Не удалось прочитать файл.');
      return;
    }
    const imported = parseImport(text);
    if (!imported) {
      window.alert('Неверный файл. Нужен JSON-файл, который был получен через «Экспорт».');
      return;
    }
    const ok = window.confirm(
      `Заменить все текущие проекты (${projects.length}) на проекты из файла (${imported.length})? Это действие нельзя отменить.`
    );
    if (!ok) return;
    if (isStreaming) abortRef.current?.abort();
    setPreviewFileId(null);
    setState((s) => ({ ...s, projects: imported, activeProjectId: imported[0].id }));
    setSettingsOpen(false);
  };

  const handleClearChat = () => {
    if (isStreaming) abortRef.current?.abort();
    setMessages(() => []);
  };

  const handleDeleteFile = (fileId: string) => {
    if (previewFileId === fileId) setPreviewFileId(null);
    patchProject(activeProject.id, (p) => ({
      ...p,
      files: p.files.filter((f) => f.id !== fileId),
    }));
  };

  const handleUpdateFile = (fileId: string, content: string) => {
    patchProject(activeProject.id, (p) => ({
      ...p,
      files: p.files.map((f) =>
        f.id === fileId ? { ...f, content, updatedAt: Date.now() } : f
      ),
    }));
  };

  // Открыть файл из карточки в чате:
  // .html запускается сразу, остальные показываются в списке файлов
  const handleOpenFile = (fileName: string) => {
    const file = [...activeProject.files].reverse().find((f) => f.name === fileName);
    if (file && file.name.toLowerCase().endsWith('.html')) {
      setPreviewFileId(file.id);
    } else {
      setFilesOpen(true);
    }
  };

  const handleSend = useCallback(
    async (text: string) => {
      if (isStreaming) return;
      const userMsg: Message = { id: newId(), role: 'user', content: text, createdAt: Date.now() };
      const history = [...messages, userMsg];
      const assistantId = newId();
      setMessages((prev) => [...prev, userMsg, { id: assistantId, role: 'assistant', content: '', createdAt: Date.now() }]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      let rawBuffer = '';

      const update = (patch: (m: Message) => Message) => {
        setMessages((prev) => prev.map((m) => (m.id === assistantId ? patch(m) : m)));
      };

      const notes = activeProject.notes.trim();
      const filesContext = activeProject.files.length
        ? `\n\nФайлы проекта (${activeProject.files.length}): ${activeProject.files.map((f) => f.name).join(', ')}`
        : '';

      const systemPrompt = notes
        ? `${role.prompt}${FILE_INSTRUCTION}\n\nКонтекст проекта «${activeProject.name}»:\n${notes}${filesContext}`
        : `${role.prompt}${FILE_INSTRUCTION}${filesContext}`;

      try {
        await streamGroqChat(
          apiKey,
          model,
          systemPrompt,
          history,
          (delta) => {
            rawBuffer += delta;
            update((m) => ({ ...m, content: rawBuffer }));
          },
          controller.signal
        );

        const { cleanText, newFiles } = processAgentResponse(rawBuffer);

        if (newFiles.length > 0) {
          patchProject(activeProject.id, (p) => ({
            ...p,
            files: [...p.files, ...newFiles],
          }));
        }

        update((m) =>
          cleanText
            ? { ...m, content: cleanText }
            : { ...m, content: 'Получен пустой ответ.', error: true }
        );
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          update((m) => (m.content ? m : { ...m, content: 'Генерация остановлена.' }));
        } else {
          const text =
            err instanceof GroqError
              ? err.message
              : 'Не удалось связаться с сервером. Проверьте подключение к интернету.';
          update((m) => ({ ...m, content: text, error: true }));
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [apiKey, model, activeProject, role, isStreaming, messages, setMessages, patchProject, processAgentResponse]
  );

  const handleStop = () => abortRef.current?.abort();

  return (
    <div className="h-dvh flex flex-col bg-zinc-950 text-zinc-100">
      <div className="flex-1 flex min-h-0 justify-center">
        <div className="w-full max-w-3xl flex flex-col min-h-0">
          <header className="shrink-0 border-b border-zinc-800 bg-zinc-900/95 backdrop-blur px-3 py-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setMenuOpen(true)}
                aria-label="Открыть меню проектов"
                className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 active:scale-95 transition"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-emerald-400" strokeWidth={1.8} />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm font-semibold leading-tight truncate">{activeProject.name}</h1>
                <p className="text-[11px] leading-tight text-zinc-500">
                  {apiKey ? `${role.label} · ключ подключён` : 'Ключ не задан'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSettingsOpen(true)}
              aria-label="Настройки"
              className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 active:scale-95 transition"
            >
              <Settings className="w-5 h-5" />
            </button>
          </header>

          <RoleTabs
            active={activeRole}
            onChange={handleSelectRole}
            onOpenNotes={() => setNotesOpen(true)}
            onOpenFiles={() => setFilesOpen(true)}
          />

          <MessageList
            messages={messages}
            hasKey={Boolean(apiKey)}
            roleLabel={role.label}
            roleHint={role.prompt}
            onOpenSettings={() => setSettingsOpen(true)}
            onClearChat={handleClearChat}
            onOpenFile={handleOpenFile}
          />

          <ChatInput
            disabled={!apiKey}
            isStreaming={isStreaming}
            onSend={handleSend}
            onStop={handleStop}
          />
        </div>
      </div>

      <Sidebar
        open={menuOpen}
        projects={projects}
        activeProjectId={activeProject.id}
        onSelect={handleSelectProject}
        onCreate={handleCreateProject}
        onRename={handleRenameProject}
        onDelete={handleDeleteProject}
        onClose={() => setMenuOpen(false)}
      />

      <NotesModal
        open={notesOpen}
        projectName={activeProject.name}
        notes={activeProject.notes}
        onSave={handleSaveNotes}
        onClose={() => setNotesOpen(false)}
      />

      <FilesPanel
        open={filesOpen}
        files={activeProject.files}
        previewFileId={previewFileId}
        onPreview={setPreviewFileId}
        onDelete={handleDeleteFile}
        onUpdate={handleUpdateFile}
        onClose={() => setFilesOpen(false)}
      />

      <SettingsPanel
        open={settingsOpen}
        currentKey={apiKey}
        currentModel={model}
        onSave={handleSaveSettings}
        onExport={handleExport}
        onImport={handleImport}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}