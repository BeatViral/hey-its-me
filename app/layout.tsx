import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/lib/store';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Hey It’s Me — Your AI proxy for calls, check-ins & follow-ups',
  description:
    'Hey It’s Me is your AI proxy for calls, check-ins, errands, and follow-ups. It reaches out on your behalf, clearly identifies itself, and sends you the summary. Never impersonates. Always represents.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
