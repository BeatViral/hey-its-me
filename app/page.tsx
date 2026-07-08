import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';

const USE_CASES = [
  { icon: '☎', title: 'Call Mum every Sunday', text: 'A warm weekly check-in that keeps family close.' },
  { icon: '❋', title: 'Check in with old friends', text: 'Reconnect before relationships quietly fade.' },
  { icon: '◈', title: 'Follow up with clients', text: 'Never let a warm lead go cold again.' },
  { icon: '✚', title: 'Call pharmacy or tradies', text: 'Handle the small admin calls you keep putting off.' },
  { icon: '⛟', title: 'Coordinate deliveries', text: 'Confirm times and details without the back-and-forth.' },
  { icon: '❐', title: 'Summarize conversations', text: 'Get clean notes and action items every time.' },
];

const STEPS = [
  { n: '01', title: 'Add your people', text: 'Import or add contacts and sort them into relationship circles.' },
  { n: '02', title: 'Set rules', text: 'Decide who to reach, how often, and what your proxy should say.' },
  { n: '03', title: 'Approve outreach', text: 'Review exactly who will be contacted and why before anything happens.' },
  { n: '04', title: 'Your proxy reaches out', text: 'It opens with clear AI disclosure, asks permission, and stays warm.' },
  { n: '05', title: 'You get the summary', text: 'Mood, key points, action items, and anything that needs you personally.' },
];

const TIERS = [
  { name: 'Free', price: '$0', tagline: 'Try the idea', features: ['5 contacts', '3 simulated outreach tests', 'Manual summaries', 'Basic safety check-in'] },
  { name: 'Personal', price: '$12', tagline: 'Stay connected', features: ['100 contacts', 'Scheduled outreach', 'AI summaries', 'Wellness Gate', 'Trusted safety circle'], highlight: true },
  { name: 'Family', price: '$24', tagline: 'Care together', features: ['Multiple family members', 'Elder check-ins', 'Shared safety circle', 'Family summaries'] },
  { name: 'Pro', price: '$39', tagline: 'For your work', features: ['Business follow-ups', 'Client check-ins', 'Lead follow-up', 'CRM export (soon)'] },
  { name: 'Business', price: 'Custom', tagline: 'For teams', features: ['Team agents', 'Reception workflows', 'API / integrations (soon)', 'Compliance controls'] },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-aurora-mesh">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/50 bg-canvas/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-semibold text-ink-soft md:flex">
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#safety" className="hover:text-ink">Safety Gate</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
            <Link href="/dashboard" className="hover:text-ink">Sign in</Link>
          </nav>
          <Link href="/onboarding" className="btn-primary px-4 py-2.5 text-xs sm:text-sm">
            Create My Proxy
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="chip mx-auto mb-6 bg-white/80 text-aurora-indigo shadow-soft">
              ✦ The AI presence layer for human life
            </span>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Never miss a call, follow-up,{' '}
              <span className="gradient-text">or check-in again.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-soft">
              Hey It’s Me is your AI proxy for calls, errands, and relationship check-ins. It reaches
              out on your behalf, clearly identifies itself, and sends you the summary.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/onboarding" className="btn-primary w-full px-7 py-4 text-base sm:w-auto">
                Create My Proxy
              </Link>
              <a href="#how" className="btn-ghost w-full px-7 py-4 text-base sm:w-auto">
                See How It Works
              </a>
            </div>
            <p className="mt-6 text-sm font-semibold text-ink-muted">
              🔒 Never impersonates. Always represents.
            </p>
          </div>

          {/* Floating call preview */}
          <div className="mx-auto mt-16 max-w-2xl">
            <div className="glow-ring animate-floaty rounded-4xl border border-white/70 bg-white/85 p-6 shadow-lift backdrop-blur">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-freedom-gradient text-white">☏</span>
                <div>
                  <p className="text-sm font-bold text-ink">Mahmood’s AI Assistant</p>
                  <p className="text-xs text-safe-deep">● Live · disclosure sent</p>
                </div>
              </div>
              <div className="space-y-3 text-sm">
                <p className="rounded-2xl bg-canvas-sunken px-4 py-3 text-ink-soft">
                  “Hey, this is <b>Mahmood’s AI assistant</b> calling on his behalf. He asked me to
                  check in and send him a short summary. Is now okay?”
                </p>
                <p className="ml-auto max-w-[80%] rounded-2xl bg-aurora-indigo/10 px-4 py-3 text-right text-ink">
                  “Yeah, that’s fine.”
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Before / After story */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-8 text-center">
          <p className="section-eyebrow mb-2">One check-in, told in human terms</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">
            From “I keep meaning to” → to done.
          </h2>
        </div>
        <div className="grid items-stretch gap-4 md:grid-cols-3">
          <div className="card-tight flex flex-col justify-between">
            <span className="chip self-start bg-alert/10 text-alert">Before</span>
            <p className="mt-4 text-lg font-semibold text-ink">
              “I haven’t called Ahmed in six months.”
            </p>
            <p className="mt-2 text-sm text-ink-muted">The follow-up you keep meaning to do — and never quite get to.</p>
          </div>

          <div className="card-tight flex flex-col justify-between bg-gradient-to-br from-aurora-indigo/10 via-white to-white ring-1 ring-aurora-indigo/20">
            <span className="chip self-start bg-aurora-indigo/10 text-aurora-indigo">Hey It’s Me</span>
            <div className="mt-4">
              <p className="rounded-2xl bg-white/80 px-4 py-3 text-sm text-ink-soft shadow-soft">
                “Hi, this is <b>Mahmood’s AI assistant</b>, reaching out on his behalf to see how you’ve been.”
              </p>
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-safe-deep">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-safe text-white">✓</span>
                AI check-in completed
              </p>
            </div>
          </div>

          <div className="card-tight flex flex-col justify-between">
            <span className="chip self-start bg-safe/15 text-safe-deep">After</span>
            <p className="mt-4 text-lg font-semibold text-ink">
              “Ahmed asked about your project and wants a weekend call.”
            </p>
            <p className="mt-2 text-sm text-ink-muted">You get the summary and the one action that needs you personally.</p>
          </div>
        </div>
      </section>

      {/* Problem / Solution */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card">
            <p className="section-eyebrow mb-3">The problem</p>
            <h2 className="text-2xl font-extrabold text-ink">Life is loud. Presence slips.</h2>
            <p className="mt-4 text-ink-soft">
              We miss calls, lose touch with people who matter, and forget the follow-ups that keep
              life moving. Every unanswered message becomes invisible social and admin pressure —
              until relationships quietly go cold.
            </p>
          </div>
          <div className="card">
            <p className="section-eyebrow mb-3">The solution</p>
            <h2 className="text-2xl font-extrabold text-ink">An AI proxy that represents you.</h2>
            <p className="mt-4 text-ink-soft">
              Your proxy can check in, follow up, call service providers, summarize conversations,
              and escalate what’s important — always disclosing that it’s your AI assistant, never
              pretending to be you.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <p className="section-eyebrow mb-2">How it works</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">Five calm steps</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-5">
          {STEPS.map((s) => (
            <div key={s.n} className="card-tight">
              <p className="gradient-text text-2xl font-extrabold">{s.n}</p>
              <h3 className="mt-3 text-base font-bold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm text-ink-muted">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <p className="section-eyebrow mb-2">Use cases</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">
            Your AI proxy for calls, check-ins, errands, and follow-ups.
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {USE_CASES.map((u) => (
            <div key={u.title} className="card-tight flex gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-freedom-gradient text-white">
                {u.icon}
              </span>
              <div>
                <h3 className="text-base font-bold text-ink">{u.title}</h3>
                <p className="mt-1 text-sm text-ink-muted">{u.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Safety Gate */}
      <section id="safety" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="card overflow-hidden bg-gradient-to-br from-safe/10 via-white to-white">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <p className="section-eyebrow mb-3 text-safe-deep">The Safety Gate</p>
              <h2 className="text-3xl font-extrabold tracking-tight text-ink">
                Outreach pauses when your real presence is unconfirmed.
              </h2>
              <p className="mt-4 text-ink-soft">
                If you haven’t checked in, your agent stops acting like life is normal. It pauses
                everyday outreach and — if configured — quietly alerts your trusted safety contacts.
              </p>
              <p className="mt-4 rounded-2xl bg-white/70 p-4 text-sm font-semibold text-ink">
                “Your agent should never pretend life is normal when you have not checked in.”
              </p>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Normal Mode', text: 'You checked in recently. Approved outreach continues.', tone: 'bg-safe/15 text-safe-deep' },
                { label: 'Paused Mode', text: 'You missed a check-in. Non-essential outreach is paused.', tone: 'bg-amber/15 text-amber-deep' },
                { label: 'Safety Escalation', text: 'Only trusted safety contacts are reached, cautiously.', tone: 'bg-alert/12 text-alert' },
              ].map((m) => (
                <div key={m.label} className="rounded-2xl border border-white/70 bg-white/80 p-4">
                  <span className={`chip ${m.tone}`}>● {m.label}</span>
                  <p className="mt-2 text-sm text-ink-muted">{m.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Compliance / trust */}
      <section className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <p className="section-eyebrow mb-3">Compliance &amp; trust</p>
        <h2 className="text-3xl font-extrabold tracking-tight text-ink">
          Hey It’s Me does not pretend to be you.
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-ink-soft">
          Every outreach begins with clear disclosure that it is your AI assistant. It asks
          permission, stays respectful, stops when asked, and never contacts people who’ve opted
          out.
        </p>
        <p className="mx-auto mt-6 max-w-xl rounded-2xl bg-white/80 p-4 text-sm font-semibold text-ink shadow-soft">
          Every outreach starts with clear AI disclosure.
        </p>
      </section>

      {/* Pricing teaser */}
      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <p className="section-eyebrow mb-2">Pricing</p>
          <h2 className="text-3xl font-extrabold tracking-tight text-ink">Start free. Grow when you’re ready.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={`card-tight flex flex-col ${
                t.highlight ? 'ring-2 ring-aurora-indigo' : ''
              }`}
            >
              {t.highlight && <span className="chip mb-2 self-start bg-aurora-indigo/10 text-aurora-indigo">Popular</span>}
              <h3 className="text-lg font-extrabold text-ink">{t.name}</h3>
              <p className="text-xs text-ink-muted">{t.tagline}</p>
              <p className="mt-3 text-2xl font-extrabold text-ink">
                {t.price}
                {t.price !== 'Custom' && <span className="text-sm font-medium text-ink-muted">/mo</span>}
              </p>
              <ul className="mt-4 space-y-2 text-sm text-ink-soft">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <span className="text-safe">✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-ink-muted">Pricing shown is a placeholder — no payment is taken in this preview.</p>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <div className="glow-ring rounded-4xl bg-freedom-gradient p-10 text-center text-white shadow-lift sm:p-14">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Build the proxy that keeps you present.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/85">
            Set it up in minutes. It represents you clearly, follows up reliably, and keeps you safe.
          </p>
          <Link href="/onboarding" className="btn-amber mt-8 px-8 py-4 text-base">
            Create My Proxy
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/60 bg-canvas/70 py-10 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <Logo />
          <p className="text-xs text-ink-muted">Never impersonates. Always represents. · Demo MVP</p>
        </div>
      </footer>
    </div>
  );
}
