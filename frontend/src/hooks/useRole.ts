'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getRole, homeFor } from '@/lib/auth';
import type { Role } from '@/lib/types';

export function useRole() {
  const [role, setRole] = useState<Role | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setRole(getRole());
    setReady(true);
  }, []);
  return { role, ready };
}

/** Redirects away if the signed-in role doesn't match. Returns true once the page may render. */
export function useRequireRole(required: Role): boolean {
  const router = useRouter();
  const { role, ready } = useRole();
  useEffect(() => {
    if (!ready || role === required) return;
    router.replace(role ? homeFor(role) : `/login?next=${encodeURIComponent(window.location.pathname)}`);
  }, [ready, role, required, router]);
  return ready && role === required;
}
