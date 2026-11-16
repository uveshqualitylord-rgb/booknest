'use client';

import React, { useState } from 'react';
import { Copy, Check, KeyRound } from 'lucide-react';
import { demoCredentials } from '@/lib/mockData';

interface DemoCredentialsBoxProps {
  onUse: (email: string, password: string) => void;
}

export default function DemoCredentialsBox({ onUse }: DemoCredentialsBoxProps) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = (key: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value);
    }
    setCopied(key);
    setTimeout(() => setCopied(null), 1400);
  };

  return (
    <div className="mt-6 rounded-xl border border-border bg-secondary/60 p-4">
      <div className="mb-3 flex items-center gap-2">
        <KeyRound size={15} className="text-secondary-foreground" />
        <p className="text-xs font-semibold uppercase tracking-wider text-secondary-foreground">
          Demo accounts
        </p>
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-semibold">Role</th>
              <th className="px-3 py-2 font-semibold">Email</th>
              <th className="px-3 py-2 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {demoCredentials.map((c) => (
              <tr key={`cred-${c.role}`} className="border-t border-border">
                <td className="px-3 py-2.5 font-semibold text-card-foreground">{c.label}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="max-w-[140px] truncate font-mono text-[11px] text-muted-foreground sm:max-w-none">
                      {c.email}
                    </span>
                    <button
                      type="button"
                      onClick={() => copy(`${c.role}-email`, c.email)}
                      aria-label={`Copy ${c.label} email`}
                      className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {copied === `${c.role}-email` ? (
                        <Check size={12} className="text-success" />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className="font-mono text-[11px] text-muted-foreground">{c.password}</span>
                    <button
                      type="button"
                      onClick={() => copy(`${c.role}-pass`, c.password)}
                      aria-label={`Copy ${c.label} password`}
                      className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {copied === `${c.role}-pass` ? (
                        <Check size={12} className="text-success" />
                      ) : (
                        <Copy size={12} />
                      )}
                    </button>
                  </div>
                </td>
                <td className="px-3 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => onUse(c.email, c.password)}
                    className="rounded-md bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground transition-all duration-150 hover:opacity-90 active:scale-95"
                  >
                    Use
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export {};