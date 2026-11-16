import React from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarCheck2, Check, ShieldCheck, Star } from 'lucide-react';
import AppImage from '@/components/ui/AppImage';

const trustPoints = [
{ id: 'tp-1', label: 'No double-bookings' },
{ id: 'tp-2', label: 'Manually vetted providers' },
{ id: 'tp-3', label: 'Free to browse' }];


const slots = [
{ id: 'sl-1', time: '9:30 AM', state: 'open' },
{ id: 'sl-2', time: '10:00 AM', state: 'taken' },
{ id: 'sl-3', time: '11:30 AM', state: 'selected' },
{ id: 'sl-4', time: '1:00 PM', state: 'open' },
{ id: 'sl-5', time: '2:30 PM', state: 'open' },
{ id: 'sl-6', time: '4:00 PM', state: 'taken' }];


const slotStyle: Record<string, string> = {
  open: 'border-border bg-card text-card-foreground',
  taken: 'border-transparent bg-muted text-muted-foreground/60 line-through',
  selected: 'border-primary bg-primary text-primary-foreground shadow-md'
};

export default function LandingHero() {
  return (
    <section className="relative overflow-hidden">
      <div className="landing-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-gradient-to-br from-muted via-secondary to-transparent blur-3xl"
        aria-hidden="true" />
      

      <div className="relative mx-auto grid w-full max-w-screen-2xl items-center gap-14 px-4 pb-20 pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:pb-28 lg:pt-20 xl:px-10 2xl:px-16">
        <div>
          <p className="landing-rise inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-xs font-semibold text-card-foreground shadow-sm backdrop-blur">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-foreground/40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-foreground" />
            </span>
            Live availability, updated as people book
          </p>

          <h1
            className="landing-rise mt-6 max-w-2xl text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.02] text-foreground"
            style={{ animationDelay: '80ms' }}>
            
            Book local pros in{' '}
            <span className="relative inline-block">
              <span className="relative z-10 italic">under a minute.</span>
              <span
                className="absolute -bottom-1 left-0 right-0 z-0 h-3 rounded-sm bg-secondary"
                aria-hidden="true" />
              
            </span>
          </h1>

          <p
            className="landing-rise mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground"
            style={{ animationDelay: '160ms' }}>
            
            Massage therapists, tutors, cleaners and more. See the times that are genuinely free,
            pick one, and you are confirmed — no phone calls, no back-and-forth.
          </p>

          <div
            className="landing-rise mt-9 flex flex-wrap items-center gap-3"
            style={{ animationDelay: '240ms' }}>
            
            <Link
              href="/service-discovery"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl active:scale-95">
              
              Browse services
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-1" />
              
            </Link>
            <Link
              href="/sign-up-login-screen"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-input bg-card px-7 text-sm font-semibold text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:bg-muted active:scale-95">
              
              Create free account
            </Link>
          </div>

          <ul
            className="landing-rise mt-9 flex flex-wrap gap-x-6 gap-y-2"
            style={{ animationDelay: '320ms' }}>
            
            {trustPoints.map((t) =>
            <li
              key={t.id}
              className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              
                <Check size={15} className="text-foreground" /> {t.label}
              </li>
            )}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            className="landing-rise relative ml-auto aspect-[4/5] w-[88%] overflow-hidden rounded-[2rem] shadow-2xl"
            style={{ animationDelay: '200ms' }}>
            
            <AppImage
              src="https://img.rocket.new/generatedImages/rocket_gen_img_4c0cac2bb-1794584141111.png"
              alt="Therapist preparing a calm massage treatment room with warm lighting"
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 90vw, 40vw" />
            
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/40 via-transparent to-transparent" />
            <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full bg-card/95 px-3 py-1.5 text-xs font-semibold text-card-foreground shadow-md backdrop-blur">
              <ShieldCheck size={13} /> Vetted provider
            </div>
          </div>

          <div
            className="landing-float absolute -left-2 bottom-6 w-[68%] rounded-2xl border border-border bg-card p-4 shadow-2xl sm:-left-6"
            aria-label="Example booking card">
            
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-card-foreground">Deep tissue massage</p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Star size={12} className="fill-foreground text-foreground" /> 4.9 · 60 min
                </p>
              </div>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted text-foreground">
                <CalendarCheck2 size={17} />
              </span>
            </div>
            <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Pick a time
            </p>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              {slots.map((s) =>
              <span
                key={s.id}
                className={`rounded-lg border px-1 py-1.5 text-center text-[11px] font-semibold ${slotStyle[s.state]}`}>
                
                  {s.time}
                </span>
              )}
            </div>
            <div className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-xs font-semibold text-primary-foreground">
              <Check size={13} /> Confirm 11:30 AM
            </div>
          </div>
        </div>
      </div>
    </section>);

}