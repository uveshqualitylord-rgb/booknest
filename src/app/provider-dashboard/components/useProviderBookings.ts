'use client';

import { useMemo } from 'react';
import { useStore } from '@/lib/mockStore';
import { toDateKey, type Booking } from '@/lib/mockData';

// All bookings belonging to the signed-in provider, plus the derived request/today lists.
export function useProviderBookings() {
  const store = useStore();
  const myCode = store.myProvider?.code;

  return useMemo(() => {
    const mine: Booking[] = myCode ? store.bookings.filter((b) => b.providerId === myCode) : [];
    const todayKey = toDateKey(new Date());
    const requests = mine
      .filter((b) => b.status === 'Pending')
      .sort((a, b) => (a.dateKey ?? '').localeCompare(b.dateKey ?? ''));
    const today = mine
      .filter((b) => b.dateKey === todayKey && b.status !== 'Pending' && b.status !== 'Cancelled' && b.status !== 'Rejected')
      .sort((a, b) => toMin(a.time) - toMin(b.time));
    return { ready: store.ready, mine, requests, today };
  }, [store.bookings, store.ready, myCode]);
}

export function toMin(slot: string): number {
  const [t, ap] = slot.split(' ');
  const [h, m] = t.split(':').map(Number);
  return ((h % 12) + (ap === 'PM' ? 12 : 0)) * 60 + m;
}
