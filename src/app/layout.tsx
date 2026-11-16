import React from 'react';
import type { Metadata, Viewport } from 'next';
import '../styles/tailwind.css';
import { AuthProvider } from '@/contexts/AuthContext';
import StoreHydrator from '@/lib/StoreHydrator';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'BookNest — Book Trusted Local Services',
  description:
    'BookNest connects customers with vetted local providers and shows real open time slots, so you can book massage, cleaning, tutoring and more without back-and-forth.',
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
};

const fontVariables = {
  '--font-inter': "'Inter', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  '--font-dm-serif': "'DM Serif Display', Georgia, 'Times New Roman', serif",
} as React.CSSProperties;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" style={fontVariables}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=DM+Serif+Display&display=swap"
        />
</head>
      <body>
        <AuthProvider>
          <StoreHydrator />
          {children}
        </AuthProvider>
</body>
    </html>
  );
}