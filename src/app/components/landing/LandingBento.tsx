import React from 'react';
import { CalendarCheck2, Search, ShieldCheck, Star, MousePointerClick } from 'lucide-react';

export default function LandingBento() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-secondary/60 py-20 lg:py-28">
      <div className="mx-auto w-full max-w-screen-2xl px-4 lg:px-8 xl:px-10 2xl:px-16">
        <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
          How it works
        </p>
        <h2 className="mt-3 max-w-2xl font-display text-4xl leading-tight text-foreground lg:text-5xl">
          Three taps from “I need someone” to “confirmed.”
        </h2>

        <div className="mt-12 grid gap-4 lg:grid-cols-6 lg:grid-rows-2">
          <div className="landing-card relative overflow-hidden rounded-3xl bg-primary p-8 text-primary-foreground lg:col-span-3 lg:row-span-2 lg:p-10">
            <div
              className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-white/10 blur-3xl"
              aria-hidden="true"
            />
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <Search size={22} />
            </span>
            <h3 className="mt-6 font-display text-3xl lg:text-4xl">Find who fits</h3>
            <p className="mt-3 max-w-sm text-base leading-relaxed text-primary-foreground/75">
              Filter by category, price and rating. Every profile shows real reviews from people
              who actually had the appointment.
            </p>

            <div className="mt-10 space-y-2.5" aria-hidden="true">
              {[
                { id: 'fm-1', name: 'Deep tissue massage', meta: '60 min', price: '$85' },
                { id: 'fm-2', name: 'Math tutoring', meta: '45 min', price: '$55' },
                { id: 'fm-3', name: 'Apartment deep clean', meta: '3 hrs', price: '$140' },
              ]?.map((r) => (
                <div
                  key={r?.id}
                  className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3 backdrop-blur"
                >
                  <div>
                    <p className="text-sm font-semibold">{r?.name}</p>
                    <p className="text-xs text-primary-foreground/60">{r?.meta}</p>
                  </div>
                  <span className="text-sm font-bold tabular">{r?.price}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="landing-card rounded-3xl border border-border bg-card p-8 lg:col-span-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-foreground">
                  <CalendarCheck2 size={20} />
                </span>
                <h3 className="mt-5 font-display text-2xl text-card-foreground">
                  Only real open times
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                  Taken slots disappear instantly, so double-booking is blocked before it can
                  happen.
                </p>
              </div>
              <div className="hidden grid-cols-2 gap-1.5 sm:grid" aria-hidden="true">
                {['9:00', '9:30', '10:00', '10:30']?.map((t, i) => (
                  <span
                    key={t}
                    className={`rounded-lg border px-2.5 py-1.5 text-center text-xs font-semibold ${
                      i === 1
                        ? 'border-transparent bg-muted text-muted-foreground/60 line-through'
                        : 'border-border text-card-foreground'
                    }`}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="landing-card rounded-3xl border border-border bg-card p-8 lg:col-span-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-foreground">
              <MousePointerClick size={20} />
            </span>
            <h3 className="mt-5 font-display text-2xl text-card-foreground">
              Confirm in one click
            </h3>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Pick a provider, pick a time, confirm. Reschedule or cancel from your dashboard
              whenever plans change.
            </p>
          </div>
        </div>

        <div id="trust" className="mt-20 scroll-mt-24 grid gap-4 lg:grid-cols-[1.2fr_1fr_1fr]">
          <div className="landing-card rounded-3xl border border-border bg-card p-8 lg:p-10">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <ShieldCheck size={20} />
            </span>
            <h3 className="mt-5 font-display text-3xl text-card-foreground">
              Vetted before they go live
            </h3>
            <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
              Every provider is manually approved by our team before their first booking can be
              made. No approval, no listing.
            </p>
          </div>
          <div className="landing-card rounded-3xl border border-border bg-card p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-foreground">
              <Star size={20} />
            </span>
            <h3 className="mt-5 font-display text-2xl text-card-foreground">Honest reviews</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Only customers with a completed appointment can leave a review.
            </p>
          </div>
          <div className="landing-card rounded-3xl border border-border bg-card p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-foreground">
              <CalendarCheck2 size={20} />
            </span>
            <h3 className="mt-5 font-display text-2xl text-card-foreground">Clear status</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Pending, confirmed, completed — always know where your booking stands.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
