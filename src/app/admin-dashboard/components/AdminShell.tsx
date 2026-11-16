'use client';

import React from 'react';
import AppLayout from '@/components/AppLayout';
import { adminNav } from '@/lib/navConfig';
import AdminDashboardContent from '@/app/admin-dashboard/components/AdminDashboardContent';
import AdminSectionContent from '@/app/admin-dashboard/components/AdminSectionContent';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/lib/mockStore';

export type AdminSection = 'overview' | 'bookings' | 'approvals' | 'users' | 'services' | 'audit-log';

const navIdBySection: Record<AdminSection, string> = {
  overview: 'a-overview',
  bookings: 'a-bookings',
  approvals: 'a-approvals',
  users: 'a-users',
  services: 'a-services',
  'audit-log': 'a-audit',
};

export default function AdminShell({ section = 'overview' }: { section?: AdminSection }) {
  const { profile } = useAuth();
  const { users } = useStore();
  const pending = users.filter((u) => u.status === 'Pending Approval').length;
  return (
    <AppLayout
      navItems={adminNav(navIdBySection[section]).map((i) => (i.id === 'a-approvals' ? { ...i, badge: pending || undefined } : i))}
      workspaceLabel="Platform admin"
      workspaceSub="BookNest Ops"
      userName={profile?.full_name ?? 'Admin'}
      userRole="admin"
      userImage={profile?.avatar_url || '/assets/images/no_image.png'}
      userAlt={`${profile?.full_name ?? 'Admin'} profile photo`}
      notificationCount={pending}
    >
      {section === 'overview' ? <AdminDashboardContent /> : <AdminSectionContent section={section} />}
    </AppLayout>
  );
}