import type { Message } from '@/types';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const DEFAULT_MODEL = 'openai/gpt-oss-120b';

export const MODELS: { id: string; label: string }[] = [
  { id: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B (умнее)' },
  { id: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B (быстрее)' },
];

export class GroqError extends Error {}

export async function streamGroqChat(
  apiKey: string,
  model: string,
  systemPrompt: string,
  messages: Message[],
  onDelta: (text: string) => void,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    signal: signal ?? null,
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
      ],
      stream: true,
      temperature: 0.7,
      max_tokens: 2048,
    }),
  });

  if (!res.ok) {
    let detail = '';
    try {
      const data = await res.json();
      detail = data?.error?.message ?? '';
    } catch {
      // ignore body parse failure
    }
    if (detail) throw new GroqError(`Ошибка (${res.status}): ${detail}`);
    if (res.status === 401) throw new GroqError('Ошибка (401): неверный API-ключ. Проверьте его в настройках.');
    if (res.status === 429) throw new GroqError('Ошибка (429): слишком много запросов. Подождите немного и попробуйте снова.');
    throw new GroqError(`Ошибка сервера (${res.status}).`);
  }

  if (!res.body) throw new GroqError('Пустой ответ от сервера.');

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const payload = trimmed.slice(5).trim();
      if (payload === '[DONE]') return;
      try {
        const json = JSON.parse(payload);
        const delta: string | undefined = json?.choices?.[0]?.delta?.content;
        if (delta) onDelta(delta);
      } catch {
        // skip malformed chunk
      }
    }
  }
}
