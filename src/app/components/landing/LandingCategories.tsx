import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import AppImage from '@/components/ui/AppImage';

const tiles = [
{
  id: 'ct-1',
  name: 'Massage & Spa',
  blurb: 'Deep tissue, sports, relaxation',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_49f09e697-1794584139416.png",
  alt: 'Spa setting with stacked towels, candles and green leaves',
  span: 'sm:col-span-2 sm:row-span-2',
  tall: true
},
{
  id: 'ct-2',
  name: 'Home Cleaning',
  blurb: 'Recurring or one-off',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1fdc7d837-1772152005578.png",
  alt: 'Cleaner wiping a bright kitchen counter with a cloth',
  span: '',
  tall: false
},
{
  id: 'ct-3',
  name: 'Tutoring',
  blurb: 'Math, languages, test prep',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_4fa5faebe-1794584144090.png",
  alt: 'Tutor and student working through a notebook at a desk',
  span: '',
  tall: false
},
{
  id: 'ct-4',
  name: 'Personal Training',
  blurb: '1:1 sessions, gym or home',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_13d130bf1-1772736278914.png",
  alt: 'Personal trainer coaching a client lifting a kettlebell',
  span: '',
  tall: false
},
{
  id: 'ct-5',
  name: 'Hair & Beauty',
  blurb: 'Cuts, colour, styling',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_4845e75d9-1794584140515.png",
  alt: 'Stylist cutting hair in a bright salon chair',
  span: '',
  tall: false
},
{
  id: 'ct-6',
  name: 'Pet Care & Photography',
  blurb: 'Walks, grooming, portraits',
  image: "https://images.unsplash.com/photo-1715547116204-662426286ba8",
  alt: 'Person walking a happy golden retriever on a sunny path',
  span: 'sm:col-span-2',
  tall: false
}];


export default function LandingCategories() {
  return (
    <section id="categories" className="scroll-mt-24 py-20 lg:py-28">
      <div className="mx-auto w-full max-w-screen-2xl px-4 lg:px-8 xl:px-10 2xl:px-16">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
              Services
            </p>
            <h2 className="mt-3 max-w-xl font-display text-4xl leading-tight text-foreground lg:text-5xl">
              Whatever you need, someone nearby is free.
            </h2>
          </div>
          <Link
            href="/service-discovery"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            
            View all services
            <ArrowUpRight
              size={16}
              className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            
          </Link>
        </div>

        <div className="mt-12 grid auto-rows-[15rem] gap-4 sm:grid-cols-4">
          {tiles?.map((t) =>
          <Link
            key={t?.id}
            href="/service-discovery"
            className={`group relative overflow-hidden rounded-3xl bg-muted ${t?.span}`}>
            
              <AppImage
              src={t?.image}
              alt={t?.alt}
              fill
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, 40vw" />
            
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <div>
                  <p className={`font-display text-white ${t?.tall ? 'text-3xl' : 'text-2xl'}`}>
                    {t?.name}
                  </p>
                  <p className="mt-1 text-sm text-white/80">{t?.blurb}</p>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/95 text-black transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight size={18} />
                </span>
              </div>
            </Link>
          )}
        </div>
      </div>
    </section>);

}