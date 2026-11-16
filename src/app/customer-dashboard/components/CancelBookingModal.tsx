'use client';

import React, { useState } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import type { Booking } from '@/lib/mockData';

interface CancelBookingModalProps {
  booking: Booking | null;
  onClose: () => void;
  onConfirm: (reason: string) => void | Promise<void>;
}

const reasons = [
  'Schedule conflict',
  'Found another provider',
  'Booked by mistake',
  'Feeling unwell',
  'Other',
];

export default function CancelBookingModal({ booking, onClose, onConfirm }: CancelBookingModalProps) {
  const [reason, setReason] = useState(reasons[0]);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await onConfirm(reason);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={booking !== null}
      onClose={onClose}
      title="Cancel this appointment?"
      description={booking ? `${booking.serviceTitle} · ${booking.date}, ${booking.time}` : undefined}
      footer={
        <>
          <button
            onClick={onClose}
            disabled={busy}
            className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-card-foreground transition-all duration-150 hover:bg-muted active:scale-95 disabled:opacity-50"
          >
            Keep appointment
          </button>
          <button
            onClick={submit}
            disabled={busy}
            className="flex min-w-[160px] items-center justify-center gap-2 rounded-lg bg-destructive px-4 py-2 text-sm font-semibold text-destructive-foreground transition-all duration-150 hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {busy ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Cancelling…
              </>
            ) : (
              'Cancel booking'
            )}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-3 rounded-xl border border-warning/30 bg-warning/10 p-3.5">
          <AlertTriangle size={18} className="mt-0.5 shrink-0 text-warning" />
          <p className="text-sm text-card-foreground">
            This frees the slot for other customers and cannot be undone. You will be refunded{' '}
            <span className="font-bold tabular">${booking?.price ?? 0}</span> within 3–5 business days.
          </p>
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-card-foreground">Why are you cancelling?</legend>
          <div className="space-y-1.5">
            {reasons.map((r) => (
              <label
                key={`reason-${r}`}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition-all duration-150 ${
                  reason === r
                    ? 'border-primary bg-primary/5 font-semibold text-primary' :'border-input text-card-foreground hover:bg-muted'
                }`}
              >
                <input
                  type="radio"
                  name="cancel-reason"
                  checked={reason === r}
                  onChange={() => setReason(r)}
                  className="accent-primary"
                />
                {r}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
    </Modal>
  );
}