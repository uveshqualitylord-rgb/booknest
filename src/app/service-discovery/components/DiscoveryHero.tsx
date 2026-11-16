import React from 'react';
import { MapPin, ShieldCheck, Clock } from 'lucide-react';

const stats = [
  { id: 'st-1', icon: <ShieldCheck size={16} />, label: '1,240 vetted providers' },
  { id: 'st-2', icon: <Clock size={16} />, label: 'Avg. confirmation in 11 min' },
  { id: 'st-3', icon: <MapPin size={16} />, label: 'NYC · NJ · Online' },
];

export default function DiscoveryHero() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-secondary/50">
      <div className="blob-primary absolute -right-24 -top-24 h-80 w-80 opacity-20" />
      <div className="mx-auto w-full max-w-screen-2xl px-4 py-10 lg:px-8 lg:py-14 xl:px-10 2xl:px-16">
        <p className="text-xs font-bold uppercase tracking-widest text-primary">
          Wednesday, Nov 4 · 31 slots open in the next 2 hours
        </p>
        <h1 className="mt-3 max-w-3xl text-hero-xl font-extrabold text-foreground">
          Find a pro. Pick a time. Done.
        </h1>
        <p className="mt-4 max-w-xl text-base text-muted-foreground">
          Browse massage therapists, tutors, cleaners and more — every slot you see is genuinely
          open, so booking takes under a minute.
        </p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {stats?.map((s) => (
            <li
              key={s?.id}
              className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-card-foreground"
            >
              <span className="text-primary">{s?.icon}</span>
              {s?.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}