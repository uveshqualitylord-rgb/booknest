'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import { useAuth } from '@/contexts/AuthContext';
import { roleHome, type Role } from '@/lib/mockData';

const links = [
  { id: 'ln-1', label: 'Services', href: '#categories' },
  { id: 'ln-2', label: 'How it works', href: '#how-it-works' },
  { id: 'ln-3', label: 'Why BookNest', href: '#trust' },
  { id: 'ln-4', label: 'For providers', href: '#providers' },
];

export default function LandingHeader() {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const role = profile?.role as Role | undefined;
  const signedIn = !!user && !!role;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 ${
        scrolled
          ? 'border-b border-border bg-background/85 backdrop-blur-md' :'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-[4.25rem] w-full max-w-screen-2xl items-center gap-6 px-4 lg:px-8 xl:px-10 2xl:px-16">
        <Link href="/" className="flex items-center gap-2.5" aria-label="BookNest home">
          <AppLogo size={34} />
          <span className="font-display text-xl text-foreground">BookNest</span>
        </Link>

        <nav className="ml-8 hidden items-center gap-1 md:flex" aria-label="Primary">
          {links.map((l) => (
            <a
              key={l.id}
              href={l.href}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {signedIn ? (
            <Link
              href={roleHome[role as Role]}
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-95"
            >
              Go to dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/sign-up-login-screen"
                className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up-login-screen"
                className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-95"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
          className="ml-auto rounded-full p-2 text-foreground transition-colors hover:bg-muted md:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="animate-fade-in border-t border-border bg-background px-4 py-4 md:hidden">
          {links.map((l) => (
            <a
              key={`m-${l.id}`}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-3 py-3 text-sm font-medium text-foreground hover:bg-muted"
            >
              {l.label}
            </a>
          ))}
          <div className="mt-3 grid gap-2">
            {signedIn ? (
              <Link
                href={roleHome[role as Role]}
                className="rounded-full bg-primary py-3 text-center text-sm font-semibold text-primary-foreground"
              >
                Go to dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/sign-up-login-screen"
                  className="rounded-full border border-input py-3 text-center text-sm font-semibold text-foreground"
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up-login-screen"
                  className="rounded-full bg-primary py-3 text-center text-sm font-semibold text-primary-foreground"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
