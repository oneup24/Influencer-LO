import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PulseKOL — 11-Step KOL & KOC Operations Hub',
  description:
    'Multi-client KOL / KOC campaign operations dashboard for PR agencies — from 1st outreach to product pick-up and promo code dispatch.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-50 text-slate-800 font-sans selection:bg-indigo-100 selection:text-indigo-700">
        {children}
      </body>
    </html>
  );
}
