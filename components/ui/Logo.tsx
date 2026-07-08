import Link from 'next/link';

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-2xl bg-freedom-gradient text-white shadow-glow">
        <span className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 transition group-hover:opacity-100" />
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path
            d="M4 12a8 8 0 0 1 8-8 8 8 0 0 1 8 8c0 4.418-3.582 7-8 7-.9 0-1.77-.12-2.59-.35L4 20l1.2-3.2A7.8 7.8 0 0 1 4 12Z"
            stroke="white"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="12" r="1.1" fill="white" />
          <circle cx="14.5" cy="12" r="1.1" fill="white" />
        </svg>
      </span>
      {!compact && (
        <span className="text-lg font-extrabold tracking-tight text-ink">
          Hey <span className="gradient-text">It’s Me</span>
        </span>
      )}
    </Link>
  );
}
