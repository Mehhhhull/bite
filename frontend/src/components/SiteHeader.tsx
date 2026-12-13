'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/Logo';
import { useRole } from '@/hooks/useRole';
import { api } from '@/lib/api';
import { clearRole, homeFor } from '@/lib/auth';

export function SiteHeader() {
  const { role, ready } = useRole();
  const pathname = usePathname();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const links =
    role === 'partner'
      ? [{ href: '/partner/upload', label: 'Upload video' }]
      : role === 'customer'
        ? [
            { href: '/feed', label: 'Discover' },
            { href: '/saved', label: 'Saved' },
          ]
        : [];

  async function logout() {
    setBusy(true);
    await api.logout(role);
    clearRole();
    router.replace('/login');
    router.refresh();
  }

  return (
    <header className="header">
      <div className="container header__in">
        <Logo href={role ? homeFor(role) : '/'} />
        <nav className="header__nav" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={pathname === l.href ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="header__end">
          {ready && role && (
            <button type="button" className="btn btn--line btn--sm" onClick={logout} disabled={busy}>
              {busy ? 'Logging out' : 'Log out'}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
