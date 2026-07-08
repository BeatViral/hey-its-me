'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/ui/Logo';
import { ModeBadge } from '@/components/ui/Badge';
import { useStore } from '@/lib/store';
import { resolveMode } from '@/lib/safetyEngine';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: '◎' },
  { href: '/people', label: 'My People', icon: '❋' },
  { href: '/planner', label: 'Outreach Planner', icon: '◷' },
  { href: '/call-room', label: 'Call Room', icon: '☏' },
  { href: '/summaries', label: 'Summaries', icon: '❐' },
  { href: '/safety', label: 'Safety', icon: '✚' },
  { href: '/settings', label: 'Settings', icon: '⚙' },
  { href: '/pricing', label: 'Pricing', icon: '◈' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { wellness, user } = useStore();
  const [open, setOpen] = useState(false);
  const mode = resolveMode(wellness);

  return (
    <div className="min-h-screen bg-aurora-mesh">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/60 bg-canvas/80 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <button
          onClick={() => setOpen((o) => !o)}
          className="btn-ghost px-3 py-2"
          aria-label="Toggle navigation"
        >
          {open ? '✕' : '☰'}
        </button>
      </header>

      <div className="mx-auto flex w-full max-w-[1400px]">
        {/* Sidebar */}
        <aside
          className={`${
            open ? 'block' : 'hidden'
          } fixed inset-x-0 top-[57px] z-20 border-b border-white/60 bg-canvas/95 p-4 backdrop-blur lg:sticky lg:top-0 lg:block lg:h-screen lg:w-72 lg:border-b-0 lg:border-r lg:bg-transparent`}
        >
          <div className="hidden pb-6 pt-6 lg:block">
            <Logo />
          </div>

          <div className="mb-4 rounded-3xl border border-white/70 bg-white/70 p-3 shadow-soft">
            <p className="px-1 text-xs font-semibold text-ink-muted">Proxy status</p>
            <div className="mt-2 px-1">
              <ModeBadge value={mode} />
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            {NAV.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? 'bg-freedom-gradient text-white shadow-glow'
                      : 'text-ink-soft hover:bg-white/70'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 rounded-3xl border border-white/70 bg-white/60 p-4">
            <p className="text-xs font-semibold text-ink">{user.name}</p>
            <p className="text-xs text-ink-muted">{user.proxy_name}</p>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-muted">
              Never impersonates. Always represents.
            </p>
            <p className="mt-3 border-t border-ink/5 pt-3 text-[10px] leading-relaxed text-ink-muted">
              © {new Date().getFullYear()} Beat Viral. Hey It’s Me™.<br />
              <a href="mailto:mahmoodkhanteam@gmail.com" className="hover:underline">mahmoodkhanteam@gmail.com</a>
            </p>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-h-screen flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="section-eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-ink-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
