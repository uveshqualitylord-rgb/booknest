import React from 'react';
import { notFound } from 'next/navigation';
import CustomerShell, { CustomerSection } from '@/app/customer-dashboard/components/CustomerShell';

const valid: CustomerSection[] = ['bookings', 'reviews', 'profile'];

export default async function CustomerSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!valid.includes(section as CustomerSection)) notFound();
  return <CustomerShell section={section as CustomerSection} />;
}
