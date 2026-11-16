'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bell, Menu, Search, ChevronDown, LogOut, Settings, User } from 'lucide-react';
import AppImage from '@/components/ui/AppImage';
import { useAuth } from '@/contexts/AuthContext';
import { clearStore } from '@/lib/mockStore';

interface TopbarProps {
  onOpenMobileNav: () => void;
  userName: string;
  userRole: string;
  userImage: string;
  userAlt: string;
  notificationCount?: number;
  searchPlaceholder?: string;
}

export default function Topbar({
  onOpenMobileNav,
  userName,
  userRole,
  userImage,
  userAlt,
  notificationCount = 0,
  searchPlaceholder = 'Search bookings, services, people…',
}: TopbarProps) {
  const router = useRouter();
  const { signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleSignOut = async () => {
    setMenuOpen(false);
    try {
      await signOut();
    } finally {
      clearStore();
      router.replace('/sign-up-login-screen');
      router.refresh();
    }
  };

  const notifications = [
    { id: 'n-1', text: 'New booking request from Hannah Lindqvist', time: '4 min ago' },
    { id: 'n-2', text: 'Rafael Mendoza left a 5★ review', time: '1 h ago' },
    { id: 'n-3', text: 'Payout of $1,284.00 is on its way', time: 'Yesterday' },
  ];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur lg:px-8 2xl:px-12">
      <button
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-foreground transition-all duration-150 hover:bg-muted active:scale-95 lg:hidden"
      >
        <Menu size={20} />
      </button>

      <div className="relative hidden max-w-md flex-1 md:block">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          placeholder={searchPlaceholder}
          aria-label="Global search"
          className="h-10 w-full rounded-lg border border-input bg-card py-2 pl-9 pr-16 text-sm text-foreground placeholder:text-muted-foreground transition-shadow focus:border-primary focus:outline-none focus:ring-2 focus:ring-ring/30"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
          ⌘K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <span className="hidden items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-semibold text-success sm:inline-flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-success" />
          Live · Updated 15:57
        </span>

        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen((v) => !v);
              setMenuOpen(false);
            }}
            aria-label="Notifications"
            className="relative rounded-lg p-2 text-foreground transition-all duration-150 hover:bg-muted active:scale-95"
          >
            <Bell size={19} />
            {notificationCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-foreground">
                {notificationCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-border bg-card p-2 shadow-xl animate-pop-in">
              <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Notifications
              </p>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="rounded-lg px-3 py-2.5 transition-colors hover:bg-muted"
                >
                  <p className="text-sm font-medium text-card-foreground">{n.text}</p>
                  <p className="text-xs text-muted-foreground">{n.time}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => {
              setMenuOpen((v) => !v);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg p-1.5 pr-2 transition-all duration-150 hover:bg-muted active:scale-95"
            aria-label="Account menu"
          >
            <AppImage
              src={userImage}
              alt={userAlt}
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover"
            />
            <div className="hidden text-left sm:block">
              <p className="text-sm font-semibold leading-tight text-foreground">{userName}</p>
              <p className="text-xs capitalize leading-tight text-muted-foreground">{userRole}</p>
            </div>
            <ChevronDown size={14} className="hidden text-muted-foreground sm:block" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-border bg-card p-1.5 shadow-xl animate-pop-in">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  router.push(
                    userRole === 'provider' ?'/provider-dashboard/availability'
                      : userRole === 'admin' ?'/admin-dashboard/users' :'/customer-dashboard/profile'
                  );
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-card-foreground transition-colors hover:bg-muted"
              >
                <User size={15} /> Profile
              </button>
              <button
                onClick={() => setMenuOpen(false)}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-card-foreground transition-colors hover:bg-muted"
              >
                <Settings size={15} /> Settings
              </button>
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
              >
                <LogOut size={15} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}