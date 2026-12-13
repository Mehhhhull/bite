import { clearRole } from './auth';
import { toPartnerProfile, toPosts } from './normalize';
import type { FoodPost, PartnerProfile, Role } from './types';

// Empty = same origin (requests go through the /api rewrite in next.config.mjs).
const BASE = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');

const NETWORK_MESSAGE = "We can't reach the server. Check your connection and try again.";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function errorMessage(e: unknown): string {
  return e instanceof ApiError ? e.message : 'Something went wrong. Try again.';
}

function defaultMessage(status: number): string {
  if (status === 401) return 'Your session has ended. Log in again to continue.';
  if (status === 403) return "This account can't do that. Log in with the right account type.";
  if (status === 404) return "We couldn't find that.";
  if (status === 413) return 'That file is too large.';
  if (status >= 500) return 'The server had a problem. Try again in a moment.';
  return 'The request failed. Check your details and try again.';
}

function messageFrom(data: unknown): string | null {
  if (typeof data === 'object' && data !== null && 'message' in data) {
    const m = (data as { message: unknown }).message;
    if (typeof m === 'string' && m.trim()) return m;
  }
  return null;
}

let expiring = false;

/** Session is gone server-side: clear local state and send the person to log in. */
function expireSession() {
  if (typeof window === 'undefined' || expiring) return;
  expiring = true;
  clearRole();
  // Clearing the cookie via the backend avoids a login <-> feed redirect loop.
  void Promise.allSettled([
    fetch(`${BASE}/api/auth/user/logout`, { credentials: 'include' }),
    fetch(`${BASE}/api/auth/food-partner/logout`, { credentials: 'include' }),
  ]).then(() => {
    const next = encodeURIComponent(window.location.pathname);
    window.location.assign(`/login?next=${next}`);
  });
}

type RequestOptions = Omit<RequestInit, 'body'> & { json?: unknown; body?: BodyInit };

async function request<T>(path: string, { json, body, headers, ...init }: RequestOptions = {}): Promise<T> {
  const h = new Headers(headers);
  let payload = body;
  if (json !== undefined) {
    h.set('Content-Type', 'application/json');
    payload = JSON.stringify(json);
  }

  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: h,
      body: payload,
      credentials: 'include',
      cache: 'no-store',
    });
  } catch {
    throw new ApiError(NETWORK_MESSAGE, 0);
  }

  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const isAuthCall = /\/(login|register|logout)$/.test(path);
    if (res.status === 401 && !isAuthCall) expireSession();
    throw new ApiError(messageFrom(data) ?? defaultMessage(res.status), res.status);
  }
  return data as T;
}

const seg = (id: string) => encodeURIComponent(id);

export const api = {
  // Auth
  registerUser: (b: { fullName: string; email: string; password: string }) =>
    request('/api/auth/user/register', { method: 'POST', json: b }),
  loginUser: (b: { email: string; password: string }) =>
    request('/api/auth/user/login', { method: 'POST', json: b }),
  registerPartner: (b: {
    name: string;
    email: string;
    password: string;
    phone: string;
    address: string;
    contactName: string;
  }) => request('/api/auth/food-partner/register', { method: 'POST', json: b }),
  loginPartner: (b: { email: string; password: string }) =>
    request('/api/auth/food-partner/login', { method: 'POST', json: b }),
  async logout(role: Role | null) {
    const calls: string[] =
      role === 'partner'
        ? ['/api/auth/food-partner/logout']
        : role === 'customer'
          ? ['/api/auth/user/logout']
          : ['/api/auth/user/logout', '/api/auth/food-partner/logout'];
    await Promise.allSettled(calls.map((p) => request(p)));
  },

  // Food
  async getFeed(): Promise<FoodPost[]> {
    return toPosts(await request<unknown>('/api/foods'));
  },
  toggleLike: (foodId: string) => request('/api/foods/like', { method: 'POST', json: { foodId } }),
  toggleSave: (foodId: string) => request('/api/foods/save', { method: 'POST', json: { foodId } }),
  async getSaved(): Promise<FoodPost[]> {
    try {
      return toPosts(await request<unknown>('/api/foods/save'), true);
    } catch (e) {
      // The backend answers 404 when nothing is saved yet. That's an empty list.
      if (e instanceof ApiError && e.status === 404) return [];
      throw e;
    }
  },

  // Partners
  async getPartner(id: string): Promise<PartnerProfile> {
    const profile = toPartnerProfile(await request<unknown>(`/api/food-partner/${seg(id)}`));
    if (!profile) throw new ApiError("We couldn't find that restaurant.", 404);
    return profile;
  },
};

/** Multipart upload with progress (fetch can't report upload progress). */
export function createPost(form: FormData, onProgress?: (percent: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE}/api/foods`);
    xhr.withCredentials = true;
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let msg: string | null = null;
      try {
        msg = messageFrom(JSON.parse(xhr.responseText));
      } catch {
        /* non-JSON error body */
      }
      if (xhr.status === 401) expireSession();
      reject(new ApiError(msg ?? defaultMessage(xhr.status), xhr.status));
    };
    xhr.onerror = () => reject(new ApiError(NETWORK_MESSAGE, 0));
    xhr.send(form);
  });
}
