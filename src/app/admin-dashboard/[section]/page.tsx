import React from 'react';
import { notFound } from 'next/navigation';
import AdminShell, { AdminSection } from '@/app/admin-dashboard/components/AdminShell';

const valid: AdminSection[] = ['bookings', 'approvals', 'users', 'services', 'audit-log'];

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!valid.includes(section as AdminSection)) notFound();
  return <AdminShell section={section as AdminSection} />;
}
