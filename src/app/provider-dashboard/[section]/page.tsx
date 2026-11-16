import React from 'react';
import { notFound } from 'next/navigation';
import ProviderShell, { ProviderSection } from '@/app/provider-dashboard/components/ProviderShell';

const valid: ProviderSection[] = ['requests', 'calendar', 'availability', 'services', 'earnings'];

export default async function ProviderSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!valid.includes(section as ProviderSection)) notFound();
  return <ProviderShell section={section as ProviderSection} />;
}
