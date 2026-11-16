'use client';

import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import { useStore } from '@/lib/mockStore';

export interface ServiceFormValues {
  title: string;
  category: string;
  price: number;
  durationMin: number;
  description: string;
}

interface ServiceFormModalProps {
  open: boolean;
  initial: { title: string; category: string; price: number; durationMin: number; description: string } | null;
  onClose: () => void;
  onSave: (v: ServiceFormValues) => void | Promise<void>;
}

export default function ServiceFormModal({ open, initial, onClose, onSave }: ServiceFormModalProps) {
  const { categories: dbCategories } = useStore();
  const categories = ['All', ...dbCategories];
  const [busy, setBusy] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ServiceFormValues>({
    defaultValues: { title: '', category: categories[1] ?? '', price: 60, durationMin: 60, description: '' },
  });

  useEffect(() => {
    if (open) {
      reset(
        initial
          ? {
              title: initial.title,
              category: initial.category,
              price: initial.price,
              durationMin: initial.durationMin,
              description: initial.description,
            }
          : { title: '', category: categories[1] ?? '', price: 60, durationMin: 60, description: '' }
      );
    }
  }, [open, initial, reset]);

  const submit = async (values: ServiceFormValues) => {
    setBusy(true);
    try {
      await onSave(values);
    } finally {
      setBusy(false);
    }
  };

  const input =
    'w-full rounded-lg border bg-card px-3.5 py-2.5 text-sm text-card-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initial ? 'Edit service' : 'Create a new service'}
      description="Customers see this on your public profile and in search results."
      widthClass="max-w-xl"
      footer={
        <>
          <button
            onClick={onClose}
            disabled={busy}
            className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-card-foreground transition-all duration-150 hover:bg-muted active:scale-95 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit(submit)}
            disabled={busy}
            className="flex min-w-[150px] items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {busy ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Saving…
              </>
            ) : initial ? (
              'Save changes'
            ) : (
              'Publish service'
            )}
          </button>
        </>
      }
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
        <div>
          <label htmlFor="svc-title" className="mb-1.5 block text-sm font-semibold text-card-foreground">
            Service title
          </label>
          <input
            id="svc-title"
            type="text"
            placeholder="e.g. Deep Tissue Massage — 60 min"
            className={`${input} ${errors.title ? 'border-destructive' : 'border-input'}`}
            {...register('title', {
              required: 'Service title is required',
              minLength: { value: 8, message: 'Use at least 8 characters' },
            })}
          />
          {errors.title && <p className="mt-1 text-xs font-medium text-destructive">{errors.title.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="svc-cat" className="mb-1.5 block text-sm font-semibold text-card-foreground">
              Category
            </label>
            <select id="svc-cat" className={`${input} border-input`} {...register('category')}>
              {categories
                .filter((c) => c !== 'All')
                .map((c) => (
                  <option key={`opt-${c}`} value={c}>
                    {c}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label htmlFor="svc-price" className="mb-1.5 block text-sm font-semibold text-card-foreground">
              Price (USD)
            </label>
            <input
              id="svc-price"
              type="number"
              className={`${input} ${errors.price ? 'border-destructive' : 'border-input'}`}
              {...register('price', {
                required: 'Price is required',
                min: { value: 5, message: 'Minimum $5' },
                max: { value: 1000, message: 'Maximum $1,000' },
              })}
            />
            {errors.price && <p className="mt-1 text-xs font-medium text-destructive">{errors.price.message}</p>}
          </div>
          <div>
            <label htmlFor="svc-dur" className="mb-1.5 block text-sm font-semibold text-card-foreground">
              Duration (min)
            </label>
            <input
              id="svc-dur"
              type="number"
              step={5}
              className={`${input} ${errors.durationMin ? 'border-destructive' : 'border-input'}`}
              {...register('durationMin', {
                required: 'Duration is required',
                min: { value: 15, message: 'Minimum 15 min' },
                max: { value: 480, message: 'Maximum 8 hours' },
              })}
            />
            {errors.durationMin && (
              <p className="mt-1 text-xs font-medium text-destructive">{errors.durationMin.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="svc-desc" className="mb-1.5 block text-sm font-semibold text-card-foreground">
            What is included
          </label>
          <p className="mb-1.5 text-xs text-muted-foreground">
            Describe the experience, what to bring, and who it suits best.
          </p>
          <textarea
            id="svc-desc"
            rows={4}
            maxLength={600}
            className={`${input} resize-none ${errors.description ? 'border-destructive' : 'border-input'}`}
            {...register('description', {
              required: 'Add a short description so customers know what to expect',
              minLength: { value: 30, message: 'Description must be at least 30 characters' },
            })}
          />
          {errors.description && (
            <p className="mt-1 text-xs font-medium text-destructive">{errors.description.message}</p>
          )}
        </div>
      </form>
    </Modal>
  );
}