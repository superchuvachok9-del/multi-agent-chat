# Project memory

## Product intent & audience

- AI chat app powered by Groq API, targeting Russian-speaking users.
- Supports multiple agent roles for different tasks: coding, research, and Roblox/Luau help.
- Organizes conversations into projects, each with its own chat history per role.

## Brand personality & voice

- Russian-language UI throughout.
- Practical, developer-focused tone.
- Clear, concise labeling; prompts written in Russian.

## Visual design & UX direction

- Dark theme; mobile-first responsive layout.
- Sliding sidebar for projects on mobile (drawer behavior).
- Role tabs above chat: Coder, Researcher, Roblox Expert.
- Sticky-note icon opens project notes panel.
- Icons from lucide-react (e.g., pencil for rename, trash for delete, sticky note for notes).
- Empty chat state shows a hint describing the selected role's purpose.

## Decisions, constraints & rationale

- Framework: Vite + React, Tailwind CSS, lucide-react, `@/` alias — no new libraries.
- Single localStorage structure stores: projects, per-role chat history, project notes, selected role, selected model.
- Legacy chat history migrated into a default project named «Первый проект».
- Each role has a short Russian system prompt; project notes are appended to that prompt as context.
- Groq API integration and model selection logic left unchanged.
- Projects support create, rename, delete (with confirmation).

## Open questions & assumptions

- Roles and their prompts are assumed fixed at three (Coder, Researcher, Roblox Expert); extensibility not yet requested.
- localStorage is sole persistence; no backend/sync assumed.
- Old history migration assumes prior single conversation existed; behavior with no prior history is untested.