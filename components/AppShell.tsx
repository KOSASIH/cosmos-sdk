'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeftRight,
  BookOpen,
  Bot,
  Coins,
  Globe2,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  Rocket,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  Vote,
  X,
} from 'lucide-react';
import { DISCLAIMER_TEXT, HEADER_TITLE } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/explorer', label: 'Explorer', icon: Search },
  { href: '/transfer', label: 'Transfer', icon: ArrowLeftRight },
  { href: '/staking', label: 'Staking', icon: Coins },
  { href: '/validators', label: 'Validators', icon: ShieldCheck },
  { href: '/governance', label: 'Governance', icon: Vote },
  { href: '/bridge', label: 'Bridge IBC', icon: Globe2 },
  { href: '/nft', label: 'NFT', icon: ImageIcon },
  { href: '/deploy', label: 'Deploy dApp', icon: Rocket },
  { href: '/ai-command', label: 'AI Command Center', icon: Bot },
  { href: '/docs', label: 'Docs', icon: BookOpen },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    state,
    activeWallet,
    toasts,
    dismissToast,
    setActiveWallet,
    advanceBlock,
    resetChain,
  } = useDevnet();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.href === pathname) ?? NAV_ITEMS[0];

  const SidebarInner = (
    <div className="flex flex-col h-full bg-[var(--bg-surface)] border-r border-[var(--border-hairline)]">
      <div className="h-14 lg:h-16 px-4 flex items-center justify-between border-b border-[var(--border-hairline)]">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="text-sm font-bold tracking-tight whitespace-nowrap shrink-0"
        >
          INFINITY CHAIN
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg"
          aria-label="Tutup menu sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto" aria-label="Navigasi Utama">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] border border-transparent'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[var(--border-hairline)] space-y-2.5">
        <label htmlFor="sidebar-wallet" className="block text-xs font-medium text-[var(--text-muted)]">
          Wallet Aktif ({state.nativeCoin})
        </label>
        <select
          id="sidebar-wallet"
          value={activeWallet.address}
          onChange={(e) => setActiveWallet(e.target.value)}
          className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs focus:outline-none focus:border-sky-500"
        >
          {state.wallets.map((w) => (
            <option key={w.address} value={w.address}>
              {w.label}
            </option>
          ))}
        </select>
        <p className="text-[11px] font-mono tabular-nums text-[var(--text-muted)] truncate">
          {activeWallet.balance.toLocaleString()} {state.nativeCoin}
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 z-30">{SidebarInner}</aside>

      {/* Mobile Overlay Drawer from Left */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[84vw] h-full z-10 flex flex-col shadow-2xl">
            {SidebarInner}
          </aside>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Top Header (Compact <= 56px on Mobile) */}
        <header className="h-14 lg:h-16 px-3 sm:px-6 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md flex items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-sky-500 shrink-0"
              aria-label="Buka menu navigasi"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="min-w-0">
              <p className="text-[11px] text-[var(--text-muted)] truncate">{HEADER_TITLE}</p>
              <div className="flex items-center gap-2 sm:gap-3 text-xs font-mono tabular-nums">
                <span className="font-semibold text-[var(--text-primary)] truncate">
                  {currentNav.label}
                </span>
                <span className="hidden sm:inline text-[var(--text-muted)]">·</span>
                <span className="hidden sm:inline text-sky-500">
                  Block #{state.blockHeight.toLocaleString()}
                </span>
                <span className="hidden md:inline text-[var(--text-muted)]">·</span>
                <span className="hidden md:inline text-emerald-500">
                  {state.tps.toLocaleString()} TPS
                </span>
                <span className="hidden xl:inline text-[var(--text-muted)]">·</span>
                <span className="hidden xl:inline font-semibold">
                  {activeWallet.balance.toLocaleString()} INFC
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => advanceBlock(false)}
              className="px-3 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Advance Block
            </button>
            <button
              type="button"
              onClick={resetChain}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Chain</span>
            </button>
          </div>
        </header>

        {/* Non-Sticky Mandatory Disclaimer Banner on Every Page */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-amber-500">{DISCLAIMER_TEXT}</span>
          <span className="font-mono tabular-nums text-[var(--text-muted)] xl:hidden">
            Block #{state.blockHeight.toLocaleString()} · {activeWallet.balance.toLocaleString()} INFC
          </span>
        </div>

        <main className="flex-1 px-4 sm:px-6 py-6 pb-24 lg:pb-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="px-4 sm:px-6 py-4 pb-24 lg:pb-4 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>{HEADER_TITLE}</span>
          <span>{DISCLAIMER_TEXT}</span>
        </footer>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigasi Cepat Mobile"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[var(--bg-surface)]/95 backdrop-blur-md border-t border-[var(--border-hairline)] grid grid-cols-5 items-center"
      >
        {[
          { href: '/', label: 'Dashboard', icon: LayoutDashboard },
          { href: '/transfer', label: 'Transfer', icon: ArrowLeftRight },
          { href: '/staking', label: 'Staking', icon: Coins },
          { href: '/bridge', label: 'Bridge', icon: Globe2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = pathname === tab.href;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center h-full text-[10px] font-medium transition-colors ${
                active ? 'text-sky-400' : 'text-[var(--text-muted)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="mt-1">{tab.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex flex-col items-center justify-center h-full text-[10px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          aria-label="Buka semua menu"
        >
          <Menu className="w-5 h-5" />
          <span className="mt-1">Menu</span>
        </button>
      </nav>

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-20 lg:bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
          aria-live="polite"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`px-4 py-3 rounded-lg border text-xs shadow-lg flex items-start justify-between gap-3 ${
                toast.kind === 'success'
                  ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100'
                  : 'bg-red-950/95 border-red-500/40 text-red-100'
              }`}
            >
              <span>{toast.message}</span>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-current opacity-70 hover:opacity-100 shrink-0"
                aria-label="Tutup notifikasi"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
