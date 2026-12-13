import type { Role } from './types';

/**
 * The backend's JWT cookie is httpOnly, so the browser can't read it (good).
 * To know which navigation to show we keep a separate, non-sensitive cookie
 * with just the role. It is UI-only: the backend is the source of truth and
 * rejects wrong-role calls with 401/403.
 */
const ROLE_COOKIE = 'bite_role';

export function getRole(): Role | null {
  if (typeof document === 'undefined') return null;
  const m = document.cookie.match(/(?:^|; )bite_role=(customer|partner)(?:;|$)/);
  return m ? (m[1] as Role) : null;
}

export function setRole(role: Role) {
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${ROLE_COOKIE}=${role}; Path=/; Max-Age=${60 * 60 * 24 * 7}; SameSite=Lax${secure}`;
}

export function clearRole() {
  document.cookie = `${ROLE_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function homeFor(role: Role): string {
  return role === 'partner' ? '/partner/upload' : '/feed';
}

/** Only allow same-site relative redirects (blocks open-redirect via ?next=). */
export function safeNext(next: string | null, fallback: string): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}
