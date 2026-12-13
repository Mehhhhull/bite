'use client';

import { EmptyState } from '@/components/EmptyState';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="container notfound">
      <EmptyState
        title="Something broke on our side"
        text="Try again. If it keeps happening, come back in a few minutes."
        action={{ onClick: reset, label: 'Try again' }}
      />
    </main>
  );
}
