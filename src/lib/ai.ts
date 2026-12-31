import AsyncStorage from '@react-native-async-storage/async-storage';
import { type Answers, type Plan, readPlan } from './plan.ts';

const url = process.env.EXPO_PUBLIC_AI_URL;
/** False until the AI server's address is set in .env. The app then hides everything about AI. */
export const ai = !!url;

export type AiError = 'offline' | 'limit-phone' | 'limit-app' | 'no-plan';

/** A random code, used only to count plans per day. It says nothing about the person or the phone. */
async function phoneCode() {
  const saved = await AsyncStorage.getItem('ai-phone');
  if (saved) return saved;
  const code = Array.from({ length: 3 }, () => Math.random().toString(36).slice(2, 10)).join('');
  await AsyncStorage.setItem('ai-phone', code);
  return code;
}

async function post(path: string, body: object, stop?: AbortSignal) {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), 75_000);
  const abort = () => timeout.abort();
  stop?.addEventListener('abort', abort);
  try {
    const reply = await fetch(url + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...body, phone: await phoneCode() }),
      signal: timeout.signal,
    });
    return { ok: reply.ok, body: await reply.json().catch(() => null) };
  } finally {
    clearTimeout(timer);
    stop?.removeEventListener('abort', abort);
  }
}

export async function askForPlan(answers: Answers, stop: AbortSignal): Promise<Plan | AiError> {
  try {
    const { ok, body } = await post('/plan', answers, stop);
    if (!ok) return body?.error === 'limit-phone' || body?.error === 'limit-app' ? body.error : 'no-plan';
    return readPlan(body?.days, answers.days) ?? 'no-plan';
  } catch {
    return 'offline';
  }
}

export const reportPlan = (plan: Plan, reason: string) => post('/report', { plan, reason }).then((r) => r.ok, () => false);
