'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { Booking } from '@/lib/mockData';
import { useStore, cancelBookingInStore, submitReviewInStore } from '@/lib/mockStore';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import CustomerKpiGrid from '@/app/customer-dashboard/components/CustomerKpiGrid';
import BookingsTabs from '@/app/customer-dashboard/components/BookingsTabs';
import ProfileForm from '@/app/customer-dashboard/components/ProfileForm';
import SpendChart from '@/app/customer-dashboard/components/SpendChart';
import CancelBookingModal from '@/app/customer-dashboard/components/CancelBookingModal';
import ReviewModal from '@/app/customer-dashboard/components/ReviewModal';
import Skeleton from '@/components/ui/Skeleton';

export default function CustomerDashboardContent() {
  const toast = useToast();
  const store = useStore();
  const { profile } = useAuth();
  const bookings = useMemo(
    () => store.bookings.filter((b) => b.customerEmail === profile?.email),
    [store.bookings, profile?.email]
  );
  const loading = !store.ready;
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const confirmCancel = async (reason: string) => {
    if (!cancelTarget) return;
    const target = cancelTarget;
    setCancelTarget(null);
    setRemovingId(target.id);
    const res = await cancelBookingInStore(target.id, target.customerName, reason);
    setRemovingId(null);
    if (res.ok) {
      toast.push('success', `Booking ${target.id} cancelled — slot released (${reason.toLowerCase()})`);
    } else {
      toast.push('error', res.reason ?? 'Could not cancel this booking');
    }
  };

  const submitReview = async (rating: number, comment: string) => {
    if (!reviewTarget) return false;
    const res = await submitReviewInStore(reviewTarget.id, rating, comment);
    if (!res.ok) {
      toast.push('error', res.reason === 'already_reviewed' ? 'You already reviewed this booking' : res.reason ?? 'Could not post your review');
      return false;
    }
    toast.push('success', `Thanks! Your ${rating}★ review for ${reviewTarget.providerName} is live`);
    setReviewTarget(null);
    return true;
  };

  const firstName = (profile?.full_name ?? '').split(' ')[0] || 'there';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">My BookNest</p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground">Welcome back, {firstName}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Track upcoming appointments, review past visits and manage your profile.
          </p>
        </div>
        <Link
          href="/service-discovery"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-95"
        >
          <Search size={16} /> Book another service
        </Link>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Skeleton className="h-40 md:col-span-2" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      ) : (
        <CustomerKpiGrid bookings={bookings} />
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <BookingsTabs
          bookings={bookings}
          loading={loading}
          removingId={removingId}
          onCancel={setCancelTarget}
          onReview={setReviewTarget}
        />
        <SpendChart />
      </div>

      <ProfileForm />

      <CancelBookingModal
        booking={cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={confirmCancel}
      />
      <ReviewModal
        booking={reviewTarget}
        onClose={() => setReviewTarget(null)}
        onSubmit={submitReview}
      />
    </div>
  );
}