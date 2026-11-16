'use client';

import React from 'react';
import AppLayout from '@/components/AppLayout';
import { providerNav } from '@/lib/navConfig';
import ProviderDashboardContent from '@/app/provider-dashboard/components/ProviderDashboardContent';
import ProviderSectionContent from '@/app/provider-dashboard/components/ProviderSectionContent';
import { useAuth } from '@/contexts/AuthContext';
import { useStore } from '@/lib/mockStore';

export type ProviderSection = 'today' | 'requests' | 'calendar' | 'availability' | 'services' | 'earnings';

const navIdBySection: Record<ProviderSection, string> = {
  today: 'p-today',
  requests: 'p-requests',
  calendar: 'p-calendar',
  availability: 'p-availability',
  services: 'p-services',
  earnings: 'p-earnings',
};

export default function ProviderShell({ section = 'today' }: { section?: ProviderSection }) {
  const { profile } = useAuth();
  const { providers, myProvider } = useStore();
  const mine = providers.find((p) => p.uuid === myProvider?.uuid);
  return (
    <AppLayout
      navItems={providerNav(navIdBySection[section], myProvider?.code)}
      workspaceLabel={mine?.business || profile?.full_name || 'Provider workspace'}
      workspaceSub={profile?.status === 'Pending Approval' ? 'Provider · Awaiting approval' : 'Provider · Active'}
      userName={profile?.full_name ?? 'Provider'}
      userRole="provider"
      userImage={profile?.avatar_url || mine?.image || '/assets/images/no_image.png'}
      userAlt={`${profile?.full_name ?? 'Provider'} profile photo`}
      notificationCount={0}
    >
      {section === 'today' ? <ProviderDashboardContent /> : <ProviderSectionContent section={section} />}
    </AppLayout>
  );
}