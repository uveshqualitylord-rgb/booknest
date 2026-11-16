import React from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarClock, LayoutDashboard, Wallet } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';

const perks = [
  { id: 'pk-1', icon: <CalendarClock size={18} />, label: 'Set weekly hours and buffers' },
  { id: 'pk-2', icon: <LayoutDashboard size={18} />, label: 'Accept or decline requests in one queue' },
  { id: 'pk-3', icon: <Wallet size={18} />, label: 'Track earnings from completed jobs' },
];

const footerLinks = [
  { id: 'fl-1', label: 'Discover services', href: '/service-discovery' },
  { id: 'fl-2', label: 'Sign in', href: '/sign-up-login-screen' },
  { id: 'fl-3', label: 'Terms', href: '/terms' },
  { id: 'fl-4', label: 'Privacy', href: '/privacy' },
];

export default function LandingCta() {
  return (
    <>
      <section id="providers" className="scroll-mt-24 py-20 lg:py-28">
        <div className="mx-auto w-full max-w-screen-2xl px-4 lg:px-8 xl:px-10 2xl:px-16">
          <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-14 text-primary-foreground sm:px-12 lg:px-16 lg:py-20">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="landing-grid-dark pointer-events-none absolute inset-0"
              aria-hidden="true"
            />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-primary-foreground/60">
                  For providers
                </p>
                <h2 className="mt-3 max-w-xl font-display text-4xl leading-tight lg:text-5xl">
                  Fill your calendar without chasing messages.
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-primary-foreground/70">
                  List your services, set when you are free, and let customers book straight into
                  your open slots.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/sign-up-login-screen"
                    className="group inline-flex h-12 items-center gap-2 rounded-full bg-background px-7 text-sm font-semibold text-foreground transition-all duration-200 hover:-translate-y-0.5 active:scale-95"
                  >
                    Become a provider
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                  <Link
                    href="/service-discovery"
                    className="inline-flex h-12 items-center rounded-full border border-white/25 px-7 text-sm font-semibold text-primary-foreground transition-colors hover:bg-white/10"
                  >
                    Browse as a customer
                  </Link>
                </div>
              </div>
              <ul className="space-y-3">
                {perks?.map((p) => (
                  <li
                    key={p?.id}
                    className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                      {p?.icon}
                    </span>
                    <span className="text-sm font-medium">{p?.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between lg:px-8 xl:px-10 2xl:px-16">
          <div className="flex items-center gap-2.5">
            <AppLogo size={28} />
            <span className="font-display text-lg text-foreground">BookNest</span>
          </div>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {footerLinks?.map((l) => (
              <li key={l?.id}>
                <Link
                  href={l?.href}
                  className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {l?.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">© 2026 BookNest Labs, Inc.</p>
        </div>
      </footer>
    </>
  );
}
