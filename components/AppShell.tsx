'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ArrowLeftRight,
  Award,
  Bell,
  BookOpen,
  Bot,
  Coins,
  FileSearch,
  FileText,
  Flame,
  Gamepad2,
  Globe2,
  Image as ImageIcon,
  KeyRound,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquare,
  Milestone,
  Repeat,
  Rocket,
  RotateCcw,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingUp,
  Upload,
  UserCheck,
  Vote,
  Wallet,
  X,
} from 'lucide-react';
import {
  DISCLAIMER_TEXT,
  HEADER_TITLE,
  type WalletProviderName,
  deriveCosmosAddress,
  formatInfc,
} from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

const NAV_ITEMS = [
  {
    href: '/mainnet',
    matchPaths: ['/mainnet'],
    label: 'Mainnet Genesis - LIVE',
    desc: 'T-Minus 7d, Genesis.json & Node Setup',
    icon: Sparkles,
  },
  {
    href: '/',
    matchPaths: ['/', '/dashboard'],
    label: 'Dashboard',
    desc: 'TVL, DEX volume, top delegator & blok',
    icon: LayoutDashboard,
  },
  {
    href: '/transfer',
    matchPaths: ['/transfer'],
    label: 'Transfer',
    desc: 'Kirim, faucet & burn token INFC',
    icon: ArrowLeftRight,
  },
  {
    href: '/staking',
    matchPaths: ['/staking'],
    label: 'Staking',
    desc: 'Delegasi APY 15% & reward live',
    icon: Coins,
  },
  {
    href: '/governance',
    matchPaths: ['/governance'],
    label: 'Governance',
    desc: 'Proposal v2, quorum & vote Yes/No',
    icon: Vote,
  },
  {
    href: '/bridge',
    matchPaths: ['/bridge'],
    label: 'Bridge IBC',
    desc: 'INFC ↔ USDT, ETH, SOL, BTC, Cosmos & IBC',
    icon: Globe2,
  },
  {
    href: '/dex',
    matchPaths: ['/dex'],
    label: 'DEX Swap',
    desc: 'Swap INFC, INFT, ATOM, OSMO & TVL',
    icon: Repeat,
  },
  {
    href: '/launchpad',
    matchPaths: ['/launchpad'],
    label: 'Launchpad',
    desc: 'Invest INFC & claim token project',
    icon: Flame,
  },
  {
    href: '/game',
    matchPaths: ['/game'],
    label: 'Infinity Game',
    desc: 'Click-to-Earn mining 10 INFC/10 klik',
    icon: Gamepad2,
  },
  {
    href: '/social',
    matchPaths: ['/social'],
    label: 'Infinity Social',
    desc: 'Post status, like, comment & follow',
    icon: MessageSquare,
  },
  {
    href: '/nft',
    matchPaths: ['/nft'],
    label: 'NFT Marketplace',
    desc: 'Buy/Sell, floor price & filter rarity',
    icon: ImageIcon,
  },
  {
    href: '/deploy',
    matchPaths: ['/deploy'],
    label: 'Deploy dApp',
    desc: 'Deploy smart contract ke Layer-1',
    icon: Rocket,
  },
  {
    href: '/ai-bot',
    matchPaths: ['/ai-bot'],
    label: 'AI Trading Bot',
    desc: 'Auto-Buy $1.330, Auto-Sell $1.360 & PnL',
    icon: TrendingUp,
  },
  {
    href: '/metaverse',
    matchPaths: ['/metaverse'],
    label: 'Infinity Metaverse',
    desc: 'Peta virtual 5x5 & klaim Land 1,000 INFC',
    icon: Map,
  },
  {
    href: '/ai-command-center',
    matchPaths: ['/ai-command-center', '/ai-command'],
    label: 'AI Command Center',
    desc: 'Health 98/100, harga 24j & scan anomali',
    icon: Bot,
  },
  {
    href: '/explorer',
    matchPaths: ['/explorer'],
    label: 'Explorer Pro',
    desc: 'Cari block, Tx Hash, Wallet & Popup detail',
    icon: Search,
  },
  {
    href: '/validators',
    matchPaths: ['/validators'],
    label: 'Genesis Validators',
    desc: '5 validator PQC & slashing',
    icon: ShieldCheck,
  },
  {
    href: '/validator',
    matchPaths: ['/validator'],
    label: 'Konsensus & Reward',
    desc: 'Ajukan validator & reward mingguan 0.5%',
    icon: Award,
  },
  {
    href: '/wallet/backup',
    matchPaths: ['/wallet/backup'],
    label: 'Backup & Keamanan',
    desc: 'Seed 12 kata, PIN 6-digit & Panic Freeze',
    icon: KeyRound,
  },
  {
    href: '/wallet/import',
    matchPaths: ['/wallet/import'],
    label: 'Import Wallet',
    desc: 'Pulihkan akun dari Seed Phrase 12 kata',
    icon: Upload,
  },
  {
    href: '/security-log',
    matchPaths: ['/security-log'],
    label: 'Security Log',
    desc: 'Catatan login, PIN, freeze & spam',
    icon: ShieldAlert,
  },
  {
    href: '/roadmap-chain',
    matchPaths: ['/roadmap-chain'],
    label: 'Roadmap 3 Tahun',
    desc: 'Desentralisasi 5 -> 11 -> 21 validator',
    icon: Milestone,
  },
  {
    href: '/admin',
    matchPaths: ['/admin'],
    label: 'Admin Founder',
    desc: 'Mint, Burn, Ban & Kontrol Kas Chain',
    icon: Sliders,
  },
  {
    href: '/audit-chain',
    matchPaths: ['/audit-chain'],
    label: 'Audit 10 Domain',
    desc: 'Rekonsiliasi 1M INFC & Tes API',
    icon: FileSearch,
  },
  {
    href: '/whitepaper',
    matchPaths: ['/whitepaper'],
    label: 'Whitepaper INFC',
    desc: 'Vision, Tech 3600 TPS, Tokenomics & PDF',
    icon: FileText,
  },
  {
    href: '/profile',
    matchPaths: ['/profile'],
    label: 'My Profile - KOSASIH',
    desc: 'Validator ID Card INFC-VAL-0001 & QR',
    icon: UserCheck,
  },
  {
    href: '/docs',
    matchPaths: ['/docs'],
    label: 'Docs',
    desc: 'Stake, Bridge, Deploy & Genesis JSON',
    icon: BookOpen,
  },
  {
    href: '/settings',
    matchPaths: ['/settings'],
    label: 'Settings',
    desc: 'Tema, bahasa, notifikasi & export',
    icon: Settings,
  },
];

const WALLET_PROVIDERS: Array<{ id: WalletProviderName; name: string; desc: string }> = [
  { id: 'Keplr', name: 'Keplr Wallet (Simulasi)', desc: 'Ekstensi standar ekosistem Cosmos IBC' },
  { id: 'Leap', name: 'Leap Cosmos (Simulasi)', desc: 'Dompet multi-chain Cosmos & DeFi' },
  { id: 'MetaMask', name: 'MetaMask Snap (Simulasi)', desc: 'Akses EVM / Cosmos Snap bridge' },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    state,
    activeWallet,
    profilePhoto,
    toasts,
    dismissToast,
    setActiveWallet,
    connectWalletProvider,
    advanceBlock,
    resetChain,
  } = useDevnet();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [bottomMenuOpen, setBottomMenuOpen] = useState(false);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const currentNav =
    NAV_ITEMS.find((item) => item.matchPaths.includes(pathname)) ?? NAV_ITEMS[0];
  const cosmosAddr = activeWallet.cosmosAddress ?? deriveCosmosAddress(activeWallet.address);
  const recentActivities = state.txs.slice(0, 10);

  useEffect(() => {
    setMobileOpen(false);
    setBottomMenuOpen(false);
    setNotifOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setBottomMenuOpen(false);
        setWalletModalOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const SidebarInner = (
    <div className="flex flex-col h-full bg-[var(--bg-surface)] border-r border-[var(--border-hairline)]">
      <div className="h-14 lg:h-16 px-4 flex items-center justify-between border-b border-[var(--border-hairline)]">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="text-sm font-bold tracking-tight whitespace-nowrap shrink-0"
        >
          INFINITY CHAIN <span className="text-sky-500 font-mono text-xs">v4.0</span>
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
          const active = item.matchPaths.includes(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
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
        <Link
          href="/profile"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 p-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-sky-500/50 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg overflow-hidden bg-sky-500/20 border border-sky-400/60 flex items-center justify-center text-xs font-bold text-sky-300 shrink-0">
            {profilePhoto ? (
              <img
                src={profilePhoto}
                alt={`Avatar ${state.kosasihProfile.name}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{state.kosasihProfile.name.slice(0, 1).toUpperCase() || 'K'}</span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate">{state.kosasihProfile.name}</p>
            <p className="text-[10px] font-mono text-sky-400 truncate">
              {state.kosasihProfile.validatorId} · ID Card →
            </p>
          </div>
        </Link>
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
        <div className="space-y-1 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-semibold text-sky-400">
              {formatInfc(activeWallet.balance)} {state.nativeCoin}
            </span>
            <Link
              href="/wallet/backup"
              onClick={() => setMobileOpen(false)}
              className="text-sky-400 hover:underline shrink-0"
            >
              Keamanan →
            </Link>
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span>WORLD: {formatInfc(activeWallet.balanceWorld)}</span>
            <span>CHAIN: {formatInfc(activeWallet.balanceChain)}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:fixed lg:inset-y-0 z-30">{SidebarInner}</aside>

      {/* Mobile Overlay Drawer from Left (Hamburger ≡) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 flex flex-col shadow-2xl">
            {SidebarInner}
          </aside>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Sticky Top Header */}
        <header className="h-14 lg:h-16 px-3 sm:px-6 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 backdrop-blur-md flex items-center justify-between gap-2 sm:gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setBottomMenuOpen(false);
                setMobileOpen(true);
              }}
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-sky-500 shrink-0"
              aria-label="Buka menu navigasi samping"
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
                <span className="hidden xl:inline text-[var(--text-muted)]">·</span>
                <span className="hidden xl:inline text-emerald-500">
                  {state.tps.toLocaleString()} TPS
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:border-sky-500 transition-colors"
                aria-label="Notifikasi aktivitas terbaru"
              >
                <Bell className="w-4 h-4" />
                {recentActivities.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-sky-500 text-slate-950 text-[10px] font-mono font-bold flex items-center justify-center">
                    {recentActivities.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setNotifOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="fixed sm:absolute right-3 sm:right-0 top-16 sm:top-12 w-[calc(100vw-1.5rem)] sm:w-96 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] shadow-2xl z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between">
                      <span className="text-xs font-semibold">
                        10 Aktivitas Terakhir ({recentActivities.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-[var(--text-muted)] hover:text-[var(--text-primary)] p-1"
                        aria-label="Tutup notifikasi"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-hairline)]">
                      {recentActivities.map((tx) => (
                        <div key={tx.txHash} className="px-4 py-3 text-xs space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-semibold text-sky-500">{tx.type}</span>
                            <span className="font-mono tabular-nums text-[var(--text-muted)]">
                              Block #{tx.blockNumber}
                            </span>
                          </div>
                          <p className="text-[var(--text-primary)] truncate">{tx.memo}</p>
                          <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                            <span>{tx.amount.toLocaleString()} INFC</span>
                            <span>{new Date(tx.timestamp).toLocaleTimeString('id-ID')}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-right">
                      <Link
                        href="/explorer"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs font-medium text-sky-500 hover:underline"
                      >
                        Lihat Semua di Explorer →
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Connect Wallet Button (Simulasi) */}
            <button
              type="button"
              onClick={() => setWalletModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs font-medium bg-[var(--bg-subtle)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt={`Foto ${state.kosasihProfile.name}`}
                  className="w-4 h-4 rounded-full object-cover border border-sky-400 shrink-0"
                />
              ) : (
                <Wallet className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              )}
              {state.connectedProvider ? (
                <span className="font-mono tabular-nums">
                  <span className="hidden lg:inline">{state.connectedProvider} · </span>
                  {cosmosAddr.slice(0, 10)}...
                  <span className="hidden sm:inline text-sky-500">
                    {' '}
                    · {activeWallet.balance.toLocaleString()} INFC
                  </span>
                </span>
              ) : (
                <span>Connect Wallet</span>
              )}
            </button>

            <button
              type="button"
              onClick={() => advanceBlock(false)}
              className="px-2.5 sm:px-3 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span className="sm:hidden">+Block</span>
              <span className="hidden sm:inline">Advance Block</span>
            </button>

            <button
              type="button"
              onClick={resetChain}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </header>

        {/* Non-Sticky Mandatory Disclaimer Banner on Every Page */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-amber-500">{DISCLAIMER_TEXT}</span>
          <span className="font-mono tabular-nums text-[var(--text-muted)]">
            Block #{state.blockHeight.toLocaleString()} · {formatInfc(activeWallet.balance)} INFC (W:{' '}
            {formatInfc(activeWallet.balanceWorld)} · C: {formatInfc(activeWallet.balanceChain)})
          </span>
        </div>

        {/* Live Panic Freeze Alert Banner */}
        {activeWallet.isFrozen && (
          <div className="px-4 sm:px-6 py-2.5 border-b border-red-500/40 bg-red-500/15 flex flex-wrap items-center justify-between gap-2 text-xs text-red-200">
            <span className="font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
              PANIC FREEZE AKTIF: Wallet {activeWallet.label} sedang dibekukan. Semua transfer dan
              withdraw diblokir sampai dibuka kembali.
            </span>
            <Link
              href="/wallet/backup"
              className="px-3 py-1 rounded-md bg-red-600 hover:bg-red-500 text-white font-semibold whitespace-nowrap"
            >
              Kelola / Unfreeze →
            </Link>
          </div>
        )}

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
          { href: '/', matchPaths: ['/', '/dashboard'], label: 'Dashboard', icon: LayoutDashboard },
          { href: '/transfer', matchPaths: ['/transfer'], label: 'Transfer', icon: ArrowLeftRight },
          { href: '/staking', matchPaths: ['/staking'], label: 'Staking', icon: Coins },
          { href: '/bridge', matchPaths: ['/bridge'], label: 'Bridge', icon: Globe2 },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = tab.matchPaths.includes(pathname) && !bottomMenuOpen;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              onClick={() => {
                setBottomMenuOpen(false);
                setMobileOpen(false);
              }}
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
          onClick={() => {
            setMobileOpen(false);
            setBottomMenuOpen((prev) => !prev);
          }}
          className={`flex flex-col items-center justify-center h-full text-[10px] font-medium transition-colors cursor-pointer ${
            bottomMenuOpen ? 'text-sky-400' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
          aria-label="Buka menu semua halaman"
          aria-expanded={bottomMenuOpen}
        >
          <Menu className="w-5 h-5" />
          <span className="mt-1">Menu</span>
        </button>
      </nav>

      {/* Bottom Sheet Drawer / Modal (80% Tinggi Layar) */}
      {bottomMenuOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Menu Semua Halaman"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setBottomMenuOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-3xl h-[80vh] bg-[var(--bg-surface)] border-t border-x border-[var(--border-hairline)] rounded-t-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 pt-3 pb-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
              <div>
                <div className="w-10 h-1 rounded-full bg-[var(--border-hairline)] mb-2" />
                <h2 className="text-sm font-bold">Semua Menu INFINITY CHAIN v4.0</h2>
                <p className="text-[11px] text-[var(--text-muted)]">
                  Pilih halaman untuk berpindah modul Layer-1
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBottomMenuOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-sky-500"
                aria-label="Tutup drawer menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.matchPaths.includes(pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setBottomMenuOpen(false)}
                    className={`p-3.5 rounded-xl border flex flex-col gap-2 transition-colors ${
                      active
                        ? 'bg-sky-500/15 border-sky-500/50 text-sky-400'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-sky-500/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-5 h-5 text-sky-500 shrink-0" />
                      {active && (
                        <span className="text-[10px] font-mono text-sky-400">AKTIF</span>
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {item.label}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)] leading-snug">
                        {item.desc}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Wallet Connect Modal (Simulasi Keplr / Leap / MetaMask) */}
      {walletModalOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Connect Wallet Simulasi"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setWalletModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Connect Wallet (Simulasi)</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Pilih provider wallet untuk terhubung ke {state.chainId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWalletModalOpen(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                aria-label="Tutup modal wallet"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {WALLET_PROVIDERS.map((prov) => {
                const selected = state.connectedProvider === prov.id;
                return (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => {
                      connectWalletProvider(prov.id);
                      setWalletModalOpen(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                      selected
                        ? 'bg-sky-500/15 border-sky-500/50'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-sky-500/40'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold">{prov.name}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">{prov.desc}</p>
                    </div>
                    <span className="text-[11px] font-mono text-sky-500">
                      {selected ? 'CONNECTED' : 'PILIH'}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg overflow-hidden bg-sky-500/20 border border-sky-400/60 flex items-center justify-center text-xs font-bold text-sky-300 shrink-0">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt={`Foto ${state.kosasihProfile.name}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{state.kosasihProfile.name.slice(0, 1).toUpperCase() || 'K'}</span>
                    )}
                  </div>
                  <span className="text-[var(--text-muted)]">Akun Aktif</span>
                </div>
                <select
                  value={activeWallet.address}
                  onChange={(e) => setActiveWallet(e.target.value)}
                  className="rounded-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-2 py-1 text-xs"
                  aria-label="Pilih Akun Wallet"
                >
                  {state.wallets.map((w) => (
                    <option key={w.address} value={w.address}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>
              <p className="font-mono text-[11px] break-all text-sky-500">
                Cosmos: {cosmosAddr}
              </p>
              <p className="font-mono text-[11px] break-all text-[var(--text-muted)]">
                Layer-1: {activeWallet.address}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                <span>Saldo WORLD: {formatInfc(activeWallet.balanceWorld)} INFC</span>
                <span>Saldo CHAIN: {formatInfc(activeWallet.balanceChain)} INFC</span>
              </div>
              <div className="pt-2 border-t border-[var(--border-hairline)] grid grid-cols-5 gap-2 font-mono tabular-nums text-[11px]">
                <div>
                  <span className="text-[var(--text-muted)] block">INFC</span>
                  <span className="font-semibold text-sky-500">{formatInfc(activeWallet.balance)}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">USDT</span>
                  <span className="font-semibold text-emerald-500">{activeWallet.usdtBalance.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">ETH</span>
                  <span className="font-semibold">{activeWallet.ethBalance.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">SOL</span>
                  <span className="font-semibold">{activeWallet.solBalance.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">BTC</span>
                  <span className="font-semibold">{activeWallet.btcBalance.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {state.connectedProvider && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    connectWalletProvider(null);
                    setWalletModalOpen(false);
                  }}
                  className="px-4 py-2 text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20"
                >
                  Disconnect Wallet
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      {toasts.length > 0 && (
        <div
          className="fixed bottom-20 lg:bottom-4 right-4 z-[80] flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)]"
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
