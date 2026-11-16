'use client';

import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { hydrateStore, clearStore, startRealtime, stopRealtime } from '@/lib/mockStore';

// Loads database content into the shared store and re-hydrates whenever the signed-in user changes.
export default function StoreHydrator() {
  const { user, loading } = useAuth();
  const uid = user?.id ?? null;

  useEffect(() => {
    if (loading) return;
    clearStore();
    void hydrateStore();
    startRealtime();
    return () => {
      stopRealtime();
    };
  }, [uid, loading]);

  return null;
}
