import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { DevnetProvider } from '@/lib/devnet-store';
import { AppShell } from '@/components/AppShell';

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
  title: 'INFINITY NET v1.0 by KOSASIH',
  description: 'INFINITY NET v1.0 by KOSASIH - Powered by Cosmos SDK + QuantumNet-Core (SIMULASI DEVNET)',
  openGraph: {
    title: 'INFINITY NET v1.0 by KOSASIH',
    description:
      'INFINITY NET v1.0 by KOSASIH - Powered by Cosmos SDK + QuantumNet-Core (SIMULASI DEVNET)',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#0B1120] text-slate-100">
        <DevnetProvider>
          <AppShell>{children}</AppShell>
        </DevnetProvider>
      </body>
    </html>
  );
}
