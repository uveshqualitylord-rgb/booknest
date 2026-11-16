import React from 'react';
import { CalendarCheck2, ShieldCheck, Star } from 'lucide-react';
import AppLogo from '@/components/ui/AppLogo';
import AppImage from '@/components/ui/AppImage';

const highlights = [
{
  id: 'hl-1',
  icon: <CalendarCheck2 size={18} />,
  title: 'Real open slots only',
  body: 'Every time you see is genuinely free — double-booking is blocked at the source.'
},
{
  id: 'hl-2',
  icon: <ShieldCheck size={18} />,
  title: 'Vetted providers',
  body: 'Each provider is manually approved before their first booking goes live.'
},
{
  id: 'hl-3',
  icon: <Star size={18} />,
  title: 'Reviews you can trust',
  body: 'Only customers with a completed appointment can leave a review.'
}];


export default function AuthBrandPanel() {
  return (
    <section className="relative hidden overflow-hidden bg-foreground lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
      <div className="absolute inset-0">
        <AppImage
          src="https://img.rocket.new/generatedImages/rocket_gen_img_1108e0c59-1772183047749.png"
          alt="Calm spa treatment room with soft lighting and a therapist preparing towels"
          fill
          className="object-cover opacity-30"
          sizes="50vw"
          priority />
        
        <div className="absolute inset-0 bg-gradient-to-t from-foreground via-foreground/80 to-foreground/40" />
      </div>
      <div className="blob-primary absolute -left-24 -top-24 h-96 w-96 opacity-40" />
      <div className="blob-accent absolute -bottom-32 right-0 h-96 w-96 opacity-25" />

      <div className="relative flex items-center gap-3">
        <AppLogo size={44} />
        <span className="text-2xl font-extrabold tracking-tight text-background">BookNest</span>
      </div>

      <div className="relative max-w-xl">
        <h1 className="text-hero-xl font-extrabold text-background">
          Book the right person, at the right time.
        </h1>
        <p className="mt-5 max-w-md text-base text-background/75">
          Browse trusted local providers, pick an open time, and confirm your appointment online —
          no phone calls needed.
        </p>

        <ul className="mt-10 space-y-5">
          {highlights?.map((h) =>
          <li key={h?.id} className="flex gap-4">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                {h?.icon}
              </span>
              <div>
                <p className="text-sm font-semibold text-background">{h?.title}</p>
                <p className="text-sm text-background/65">{h?.body}</p>
              </div>
            </li>
          )}
        </ul>
      </div>

    </section>);

}