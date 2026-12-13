import Link from 'next/link';
import type { ReactNode } from 'react';

interface Props {
  icon?: ReactNode;
  title: string;
  text: string;
  action?: { href: string; label: string } | { onClick: () => void; label: string };
}

export function EmptyState({ icon, title, text, action }: Props) {
  return (
    <div className="empty">
      {icon && <div className="empty__icon">{icon}</div>}
      <h2 className="empty__title">{title}</h2>
      <p className="muted">{text}</p>
      {action && 'href' in action && (
        <Link href={action.href} className="btn btn--dark">
          {action.label}
        </Link>
      )}
      {action && 'onClick' in action && (
        <button type="button" className="btn btn--dark" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </div>
  );
}
