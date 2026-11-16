import React from 'react';
import Link from 'next/link';
import { CalendarDays, Clock, Star, XCircle, RotateCcw, Download, CreditCard } from 'lucide-react';
import AppImage from '@/components/ui/AppImage';
import Badge from '@/components/ui/Badge';
import PaymentBadge from '@/components/ui/PaymentBadge';
import type { Booking } from '@/lib/mockData';

interface BookingRowProps {
  booking: Booking;
  removing: boolean;
  onCancel: (b: Booking) => void;
  onReview: (b: Booking) => void;
}

export default function BookingRow({ booking, removing, onCancel, onReview }: BookingRowProps) {
  const canCancel = booking.status === 'Confirmed' || booking.status === 'Pending';
  const canReview = booking.status === 'Completed' && !booking.reviewed;

  return (
    <li
      className={`flex flex-col gap-4 overflow-hidden rounded-xl border border-border bg-background p-3 transition-all duration-300 hover:border-primary/40 sm:flex-row sm:items-center ${
        removing ? 'max-h-0 scale-95 p-0 opacity-0' : 'max-h-96 opacity-100'
      }`}
    >
      <AppImage
        src={booking.image}
        alt={booking.alt}
        width={112}
        height={84}
        className="h-[84px] w-full shrink-0 rounded-lg object-cover sm:w-28"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/bookings/${booking.id}`} className="truncate text-sm font-bold text-foreground hover:text-primary hover:underline">
            {booking.serviceTitle}
          </Link>
          <Badge status={booking.status} />
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">with {booking.providerName}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={13} /> {booking.date}
          </span>
          <span className="flex items-center gap-1.5 tabular">
            <Clock size={13} /> {booking.time} · {booking.durationMin} min
          </span>
          <PaymentBadge status={booking.payment} />
        </div>
      </div>
      <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end">
        <p className="text-lg font-extrabold text-foreground tabular">${booking.price}</p>
        <div className="flex items-center gap-2">
          {booking.payment === 'Paid' && booking.receiptNo && (
            <Link
              href={`/bookings/${booking.id}/receipt`}
              className="flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-xs font-semibold text-foreground transition-all duration-150 hover:bg-muted active:scale-95"
            >
              <Download size={13} /> Receipt
            </Link>
          )}
          {(booking.payment === 'Unpaid' || booking.payment === 'Failed') && canCancel && (
            <Link
              href={`/bookings/${booking.id}`}
              className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-95"
            >
              <CreditCard size={13} /> Pay now
            </Link>
          )}
          {canReview && (
            <button
              onClick={() => onReview(booking)}
              className="flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground transition-all duration-150 hover:opacity-90 active:scale-95"
            >
              <Star size={13} /> Write review
            </button>
          )}
          {booking.status === 'Completed' && booking.reviewed && (
            <span className="rounded-lg bg-success/10 px-2.5 py-1.5 text-xs font-semibold text-success">
              Reviewed ✓
            </span>
          )}
          {canCancel && (
            <button
              onClick={() => onCancel(booking)}
              className="flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-xs font-semibold text-destructive transition-all duration-150 hover:bg-destructive/10 active:scale-95"
            >
              <XCircle size={13} /> Cancel
            </button>
          )}
          {(booking.status === 'Cancelled' || booking.status === 'Rejected' || booking.status === 'Completed') && (
            <Link
              href="/service-details"
              className="flex items-center gap-1.5 rounded-lg border border-input px-3 py-1.5 text-xs font-semibold text-foreground transition-all duration-150 hover:bg-muted active:scale-95"
            >
              <RotateCcw size={13} /> Rebook
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}