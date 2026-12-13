import type { Metadata } from 'next';
import { EmptyState } from '@/components/EmptyState';
import { Logo } from '@/components/Logo';

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };

export default function NotFound() {
  return (
    <main id="main" className="container notfound">
      <Logo />
      <EmptyState
        title="This page isn't on the menu"
        text="The link may be broken or the page may have moved."
        action={{ href: '/', label: 'Go to home' }}
      />
    </main>
  );
}
