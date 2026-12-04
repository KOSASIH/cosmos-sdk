import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { DevnetProvider } from '@/lib/devnet-store';
import { AppShell } from '@/components/AppShell';
import { HEADER_TITLE } from '@/lib/infinity_engine';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-jakarta',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'INFINITY NET v2.0 ULTIMATE by KOSASIH',
  description: HEADER_TITLE,
  openGraph: {
    title: 'INFINITY NET v2.0 ULTIMATE by KOSASIH',
    description: HEADER_TITLE,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`dark ${jakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen">
        <DevnetProvider>
          <AppShell>{children}</AppShell>
        </DevnetProvider>
      </body>
    </html>
  );
}
