'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Star } from 'lucide-react';
import type { Booking } from '@/lib/mockData';
import { useStore, cancelBookingInStore, submitReviewInStore } from '@/lib/mockStore';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/Toast';
import type { CustomerSection } from '@/app/customer-dashboard/components/CustomerShell';
import BookingsTabs from '@/app/customer-dashboard/components/BookingsTabs';
import ProfileForm from '@/app/customer-dashboard/components/ProfileForm';
import SpendChart from '@/app/customer-dashboard/components/SpendChart';
import CancelBookingModal from '@/app/customer-dashboard/components/CancelBookingModal';
import ReviewModal from '@/app/customer-dashboard/components/ReviewModal';
import BookingRow from '@/app/customer-dashboard/components/BookingRow';
import EmptyState from '@/components/ui/EmptyState';
import Skeleton from '@/components/ui/Skeleton';

const meta: Record<Exclude<CustomerSection, 'overview'>, { title: string; sub: string }> = {
  bookings: { title: 'My bookings', sub: 'Upcoming, past and cancelled appointments. Open one for full details.' },
  reviews: { title: 'Reviews to write', sub: 'Share how your completed appointments went to help other customers.' },
  profile: { title: 'Profile', sub: 'Keep your contact details and preferences up to date.' },
};

export default function CustomerSectionContent({ section }: { section: Exclude<CustomerSection, 'overview'> }) {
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

  const toReview = bookings.filter((b) => b.status === 'Completed' && !b.reviewed);
  const reviewed = bookings.filter((b) => b.status === 'Completed' && b.reviewed);
  const m = meta[section];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-primary">My BookNest</p>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground">{m.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{m.sub}</p>
        </div>
        {section !== 'profile' && (
          <Link
            href="/service-discovery"
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-95"
          >
            <Search size={16} /> Book another service
          </Link>
        )}
      </div>

      {section === 'bookings' && (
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
      )}

      {section === 'reviews' && (
        <div className="space-y-6">
          <section className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold text-card-foreground">Waiting for your review ({toReview.length})</h2>
            <div className="mt-4">
              {loading ? (
                <Skeleton className="h-24" />
              ) : toReview.length === 0 ? (
                <EmptyState
                  icon={<Star size={24} />}
                  title="You're all caught up"
                  description="Completed appointments that need a review will show up here."
                />
              ) : (
                <ul className="space-y-3">
                  {toReview.map((b) => (
                    <BookingRow key={b.id} booking={b} removing={false} onCancel={setCancelTarget} onReview={setReviewTarget} />
                  ))}
                </ul>
              )}
            </div>
          </section>
          {reviewed.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-5">
              <h2 className="text-base font-bold text-card-foreground">Already reviewed ({reviewed.length})</h2>
              <ul className="mt-4 space-y-3">
                {reviewed.map((b) => (
                  <BookingRow key={b.id} booking={b} removing={false} onCancel={setCancelTarget} onReview={setReviewTarget} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {section === 'profile' && <ProfileForm />}

      <CancelBookingModal booking={cancelTarget} onClose={() => setCancelTarget(null)} onConfirm={confirmCancel} />
      <ReviewModal booking={reviewTarget} onClose={() => setReviewTarget(null)} onSubmit={submitReview} />
    </div>
  );
}
