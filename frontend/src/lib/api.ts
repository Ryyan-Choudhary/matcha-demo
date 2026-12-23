import { useEffect, useState } from 'react';

export type MenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number;
  tags: string[];
  featured: boolean;
};

export type Deal = {
  id: string;
  name: string;
  description: string;
  includes: string;
  price: number;
  was: number;
  valid: string;
};

export type Tier = {
  id: 'leaf' | 'weekly' | 'daily';
  name: string;
  price: number;
  summary: string;
  perks: Record<string, string>;
};

export class ApiError extends Error {
  fields: Record<string, string>;
  constructor(message: string, fields: Record<string, string> = {}) {
    super(message);
    this.fields = fields;
  }
}

const OFFLINE = "The shop's server didn't respond. Check your connection and try again.";

function cookie(name: string) {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

let csrfReady: Promise<unknown> | null = null;
function ensureCsrf() {
  if (!cookie('csrftoken')) csrfReady ??= fetch('/api/csrf/', { credentials: 'same-origin' });
  return csrfReady ?? Promise.resolve();
}

export async function getJSON<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { credentials: 'same-origin' });
  } catch {
    throw new ApiError(OFFLINE);
  }
  if (!res.ok) throw new ApiError(OFFLINE);
  return res.json() as Promise<T>;
}

export async function postJSON<T>(path: string, body: unknown): Promise<T> {
  let res: Response;
  try {
    await ensureCsrf();
    res = await fetch(path, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRFToken': cookie('csrftoken') },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(OFFLINE);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(data.error ?? OFFLINE, data.fields ?? {});
  return data as T;
}

export function useApi<T>(path: string) {
  const [state, setState] = useState<{ data: T | null; error: string | null }>({ data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    setState({ data: null, error: null });
    getJSON<T>(path)
      .then((data) => live && setState({ data, error: null }))
      .catch((e: Error) => live && setState({ data: null, error: e.message }));
    return () => {
      live = false;
    };
  }, [path, attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

export const money = (n: number) => `$${n.toFixed(2)}`;
