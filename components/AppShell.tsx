'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Activity,
  ArrowLeftRight,
  BookOpen,
  Coins,
  LayoutDashboard,
  Menu,
  Rocket,
  RotateCcw,
  X,
} from 'lucide-react';
import { DISCLAIMER_TEXT, useDevnet } from '@/lib/devnet-store';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/transfer', label: 'Transfer', icon: ArrowLeftRight },
  { href: '/staking', label: 'Staking', icon: Coins },
  { href: '/ai-monitor', label: 'AI Monitor', icon: Activity },
  { href: '/deploy', label: 'Deploy', icon: Rocket },
  { href: '/docs', label: 'Docs', icon: BookOpen },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { state, activeWallet, setActiveWallet, advanceBlock, resetDevnet } = useDevnet();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.href === pathname) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#0F172A] border-r border-slate-800">
        <div className="h-16 px-5 flex items-center border-b border-slate-800">
          <Link
            href="/"
            className="text-base font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0"
          >
            INFINITY NET v1.0
          </Link>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Main Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div>
            <label
              htmlFor="sidebar-wallet-select"
              className="block text-xs font-medium text-slate-400 mb-1.5"
            >
              Wallet Simulasi Aktif
            </label>
            <select
              id="sidebar-wallet-select"
              value={activeWallet.address}
              onChange={(e) => setActiveWallet(e.target.value)}
              className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            >
              {state.wallets.map((w) => (
                <option key={w.address} value={w.address}>
                  {w.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs font-mono tabular-nums text-slate-400 truncate">
              {activeWallet.address}
            </p>
          </div>

          <button
            type="button"
            onClick={resetDevnet}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Simulasi Devnet</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[80vw] bg-[#0F172A] border-r border-slate-800 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
              <span className="text-base font-bold text-slate-50 whitespace-nowrap">
                INFINITY NET v1.0
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-100"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-800 space-y-3">
              <select
                value={activeWallet.address}
                onChange={(e) => setActiveWallet(e.target.value)}
                className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3 py-2 text-xs text-slate-100"
              >
                {state.wallets.map((w) => (
                  <option key={w.address} value={w.address}>
                    {w.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  resetDevnet();
                  setMobileOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 bg-slate-800 border border-slate-700 rounded-lg"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Simulasi Devnet</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800 bg-[#0B1120]/95 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-slate-100 rounded-lg"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-slate-400 truncate">
                INFINITY NET v1.0 by KOSASIH · Powered by Cosmos SDK + QuantumNet-Core
              </p>
              <h1 className="text-sm sm:text-base font-semibold text-slate-50 truncate">
                {currentNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <span className="hidden xl:inline text-xs font-medium text-amber-400 whitespace-nowrap">
              {DISCLAIMER_TEXT}
            </span>
            <button
              type="button"
              onClick={advanceBlock}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              Advance Block
            </button>
          </div>
        </header>

        <div className="px-4 sm:px-6 lg:px-8 py-2.5 border-b border-slate-800/80 bg-[#0F172A]/60 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 xl:hidden">
          <span className="font-medium text-amber-400">{DISCLAIMER_TEXT}</span>
          <span className="font-mono tabular-nums">
            Block #{state.blockHeight.toLocaleString()} · {activeWallet.balance.toLocaleString()} INFT
          </span>
        </div>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="px-4 sm:px-6 lg:px-8 py-4 border-t border-slate-800/80 text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>INFINITY NET v1.0 by KOSASIH · Powered by Cosmos SDK + QuantumNet-Core</span>
          <span>{DISCLAIMER_TEXT} · Penyimpanan lokal browser (localStorage)</span>
        </footer>
      </div>
    </div>
  );
}
