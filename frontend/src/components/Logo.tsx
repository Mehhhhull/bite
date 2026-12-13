import Link from 'next/link';

export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <mask id="bite-mark">
          <rect width="64" height="64" fill="#fff" />
          <circle cx="46" cy="19" r="9" fill="#000" />
        </mask>
      </defs>
      <rect width="64" height="64" rx="16" fill="#D92B3F" />
      <circle cx="32" cy="34" r="17" fill="#fff" mask="url(#bite-mark)" />
    </svg>
  );
}

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label="Bite home">
      <LogoMark />
      <span className="logo__word">Bite</span>
    </Link>
  );
}
