'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
} from 'lucide-react';
import { formatInfc } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

function AddressQrSvg({ value }: { value: string }) {
  const cells = useMemo(() => {
    const size = 21;
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || inner;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inFinder =
          (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);
        if (inFinder) continue;
        const bit = ((hash ^ (r * 31 + c * 17) ^ value.charCodeAt((r + c) % Math.max(1, value.length))) >>> ((r + c) % 8)) & 1;
        grid[r][c] = bit === 1;
      }
    }
    return grid;
  }, [value]);

  return (
    <svg
      viewBox="0 0 21 21"
      className="w-36 h-36 rounded-lg bg-white p-2 border border-[var(--border-hairline)] shrink-0"
      role="img"
      aria-label={`QR Code Alamat ${value}`}
    >
      {cells.map((row, r) =>
        row.map((on, c) =>
          on ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#0f172a" /> : null
        )
      )}
    </svg>
  );
}

export default function WalletBackupPage() {
  const {
    state,
    activeWallet,
    sessionUnlocked,
    unlockSessionWithPin,
    lockSessionNow,
    createWalletWithSeed,
    setupWalletPin,
    changeWalletPin,
    revealSeedPhraseWithPin,
    toggleBiometric,
    addWhitelistAddress,
    removeWhitelistAddress,
    updateDailyWithdrawLimit,
    panicFreezeAccount,
    unfreezeAccount,
  } = useDevnet();

  const [copiedAddr, setCopiedAddr] = useState(false);
  const [copiedSeed, setCopiedSeed] = useState(false);

  // Create Wallet State
  const [newWalletLabel, setNewWalletLabel] = useState('');
  const [newWalletPin, setNewWalletPin] = useState('');
  const [newlyCreatedSeed, setNewlyCreatedSeed] = useState<string | null>(null);

  // Setup / Change PIN
  const [pinInput, setPinInput] = useState('');
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [unlockPinInput, setUnlockPinInput] = useState('');

  // Reveal Seed
  const [revealPin, setRevealPin] = useState('');
  const [revealedSeed, setRevealedSeed] = useState<string | null>(null);

  // Whitelist
  const [wlAddress, setWlAddress] = useState('');
  const [wlLabel, setWlLabel] = useState('');
  const [wlPin, setWlPin] = useState('');

  // Limit
  const [limitInput, setLimitInput] = useState(String(activeWallet.dailyWithdrawLimitInfc ?? 500));
  const [limitPin, setLimitPin] = useState('');

  // Unfreeze
  const [unfreezePin, setUnfreezePin] = useState('');
  const [unfreezePassword, setUnfreezePassword] = useState('');
  const [unfreezeEmail, setUnfreezeEmail] = useState('');

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(activeWallet.address);
      setCopiedAddr(true);
      setTimeout(() => setCopiedAddr(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadBackupTxt = (phrase: string) => {
    const content = [
      '=== INFINITY CHAIN v3.0.0 — WALLET BACKUP ===',
      `Chain ID   : ${state.chainId}`,
      `Label      : ${activeWallet.label}`,
      `Alamat INFC: ${activeWallet.address}`,
      `Tanggal    : ${new Date().toISOString()}`,
      '',
      'SEED PHRASE 12 KATA (RAHASIA):',
      phrase,
      '',
      'PERINGATAN KERAS:',
      'Jangan bagikan Seed Phrase ini kepada siapa pun, termasuk Founder (Kosasihg88).',
      'Founder TIDAK AKAN PERNAH meminta Seed Phrase atau PIN Anda.',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `infinity-chain-backup-${activeWallet.address.slice(0, 12)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCreateWallet = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createWalletWithSeed(newWalletLabel, newWalletPin);
    if (res.ok && res.data) {
      setNewlyCreatedSeed(res.data.seedPhrase);
      setRevealedSeed(res.data.seedPhrase);
      setNewWalletLabel('');
      setNewWalletPin('');
    }
  };

  const handleSetupPin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = setupWalletPin(pinInput);
    if (res.ok) setPinInput('');
  };

  const handleChangePin = (e: React.FormEvent) => {
    e.preventDefault();
    const res = changeWalletPin(oldPin, newPin);
    if (res.ok) {
      setOldPin('');
      setNewPin('');
    }
  };

  const handleRevealSeed = (e: React.FormEvent) => {
    e.preventDefault();
    const res = revealSeedPhraseWithPin(revealPin);
    if (res.ok && res.data) {
      setRevealedSeed(res.data);
      setRevealPin('');
    }
  };

  const seedToDisplay = revealedSeed || newlyCreatedSeed;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Kriptografi Wallet infc1... (43-karakter) · Seed Phrase 12-Kata Terenkripsi · 10-Lapis Keamanan
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Backup Wallet, Seed Phrase &amp; Keamanan Akun
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/wallet/import"
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Import Seed Phrase
          </Link>
          <Link
            href="/security-log"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-sky-500/50 rounded-lg transition-colors whitespace-nowrap"
          >
            Lihat Log Keamanan
          </Link>
        </div>
      </div>

      {/* Peringatan Keras Founder */}
      <section className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 flex items-start gap-3 text-xs text-red-200">
        <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-red-300 uppercase tracking-wide">
            PERINGATAN KEAMANAN MUTLAK
          </p>
          <p>
            <strong>Jangan bagikan ke siapa pun, termasuk Founder. Founder tidak akan pernah minta ini.</strong>{' '}
            Private Key dan Seed Phrase 12 kata tidak pernah disimpan dalam bentuk plaintext di browser
            maupun server. Kehilangan Seed Phrase tanpa backup berarti akses wallet tidak bisa dipulihkan.
          </p>
        </div>
      </section>

      {/* Session Auto-Lock Banner */}
      {!sessionUnlocked && activeWallet.pinHash && (
        <section className="rounded-xl border border-amber-500/50 bg-amber-500/10 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <p className="font-bold text-amber-300">Sesi Wallet Terkunci (Auto-Lock 15 Menit)</p>
              <p className="text-[var(--text-muted)]">
                Masukkan PIN 6-digit untuk membuka sesi transaksi &amp; backup.
              </p>
            </div>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const res = unlockSessionWithPin(unlockPinInput);
              if (res.ok) setUnlockPinInput('');
            }}
            className="flex items-center gap-2"
          >
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={unlockPinInput}
              onChange={(e) => setUnlockPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="PIN 6 digit"
              className="w-32 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg whitespace-nowrap"
            >
              Buka Sesi
            </button>
          </form>
        </section>
      )}

      {/* Identitas Wallet Aktif + QR Code */}
      <section className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-3 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/40 text-sky-400 text-[11px] font-mono font-semibold">
              {activeWallet.label}
            </span>
            {activeWallet.isFrozen ? (
              <span className="px-2.5 py-0.5 rounded-md bg-red-500/20 border border-red-500/40 text-red-300 text-[11px] font-mono font-bold">
                DIBEKUKAN (PANIC FREEZE)
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-[11px] font-mono font-semibold">
                AKTIF · NONCE #{activeWallet.nonce ?? 0}
              </span>
            )}
          </div>

          <div>
            <p className="text-[11px] text-[var(--text-muted)]">Alamat Wallet Native (infc1...)</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <code className="text-xs sm:text-sm font-mono break-all text-sky-400">
                {activeWallet.address}
              </code>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-sky-500/50"
              >
                {copiedAddr ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedAddr ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
            <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
              <p className="text-[11px] text-[var(--text-muted)]">Saldo WORLD</p>
              <p className="mt-1 font-mono font-bold text-emerald-400">
                {formatInfc(activeWallet.balanceWorld)} INFC
              </p>
            </div>
            <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
              <p className="text-[11px] text-[var(--text-muted)]">Saldo CHAIN</p>
              <p className="mt-1 font-mono font-bold text-sky-400">
                {formatInfc(activeWallet.balanceChain)} INFC
              </p>
            </div>
            <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
              <p className="text-[11px] text-[var(--text-muted)]">Total INFC</p>
              <p className="mt-1 font-mono font-bold">
                {formatInfc(activeWallet.balance)} INFC
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 shrink-0 self-center md:self-auto">
          <AddressQrSvg value={activeWallet.address} />
          <span className="text-[10px] font-mono text-[var(--text-muted)]">
            QR Alamat {activeWallet.address.slice(0, 14)}...
          </span>
        </div>
      </section>

      {/* Grid: Lihat Seed Phrase (Blurred until PIN) + Buat Wallet Baru */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Reveal Seed Phrase */}
        <section className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-semibold">Seed Phrase 12 Kata (Terenkripsi)</h2>
            </div>
            {seedToDisplay && (
              <button
                type="button"
                onClick={() => {
                  setRevealedSeed(null);
                  setNewlyCreatedSeed(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Sembunyikan
              </button>
            )}
          </div>

          {!activeWallet.pinHash ? (
            <p className="text-xs text-amber-400">
              Atur PIN 6-digit terlebih dahulu di panel sebelah kanan untuk mengenkripsi dan melihat
              Seed Phrase 12 kata Anda.
            </p>
          ) : !seedToDisplay ? (
            <div className="space-y-4">
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] select-none blur-sm opacity-60 pointer-events-none">
                {Array.from({ length: 12 }, (_, i) => (
                  <div
                    key={i}
                    className="px-2.5 py-2 rounded-md bg-[var(--bg-surface)] border border-[var(--border-hairline)] font-mono text-xs"
                  >
                    {i + 1}. ******
                  </div>
                ))}
              </div>
              <form onSubmit={handleRevealSeed} className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={revealPin}
                  onChange={(e) => setRevealPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Masukkan PIN 6-digit untuk buka"
                  className="flex-1 min-w-[200px] rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-mono"
                  required
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
                >
                  <Eye className="w-3.5 h-3.5" />
                  Tampilkan 12 Kata
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 p-4 rounded-xl bg-[var(--bg-canvas)] border border-emerald-500/40">
                {seedToDisplay.split(' ').map((word, idx) => (
                  <div
                    key={`${word}-${idx}`}
                    className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-mono flex items-center gap-2"
                  >
                    <span className="text-[var(--text-muted)] text-[10px]">{idx + 1}.</span>
                    <span className="font-semibold text-emerald-400">{word}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(seedToDisplay);
                      setCopiedSeed(true);
                      setTimeout(() => setCopiedSeed(false), 2000);
                    } catch {
                      // ignore
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:border-sky-500/50 rounded-lg"
                >
                  {copiedSeed ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedSeed ? 'Seed Disalin' : 'Salin 12 Kata'}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadBackupTxt(seedToDisplay)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Backup (.txt)
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Buat Wallet Baru infc1... */}
        <form
          onSubmit={handleCreateWallet}
          className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold">Buat Wallet Baru (infc1... 43 Karakter)</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Menghasilkan alamat <span className="font-mono text-sky-400">infc1...</span> unik
            beserta Seed Phrase 12 kata terenkripsi PIN (dilarang format 0x...).
          </p>
          <div>
            <label htmlFor="new-wallet-label" className="block text-xs font-medium mb-1">
              Label Wallet
            </label>
            <input
              id="new-wallet-label"
              type="text"
              value={newWalletLabel}
              onChange={(e) => setNewWalletLabel(e.target.value)}
              placeholder="Contoh: Dompet Utama Nusantara"
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
              required
            />
          </div>
          <div>
            <label htmlFor="new-wallet-pin" className="block text-xs font-medium mb-1">
              PIN Transaksi (6 Digit Angka)
            </label>
            <input
              id="new-wallet-pin"
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={newWalletPin}
              onChange={(e) => setNewWalletPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="******"
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full px-4 py-2.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
          >
            Buat Wallet &amp; Tampilkan 12 Kata Sekali Ini
          </button>
        </form>
      </div>

      {/* PIN, Biometrik & Session Auto-Lock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              PIN Transaksi 6-Digit (Hash SHA3-512)
            </h2>
            <span className="text-[11px] font-mono text-emerald-400">
              {activeWallet.pinHash ? 'PIN AKTIF' : 'BELUM DIATUR'}
            </span>
          </div>

          {!activeWallet.pinHash ? (
            <form onSubmit={handleSetupPin} className="space-y-3">
              <p className="text-xs text-[var(--text-muted)]">
                Salah 3x kunci 15 menit, salah 5x kunci 1 jam. PIN di-hash SHA3-512 + salt.
              </p>
              <div className="flex gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="PIN baru 6 digit"
                  className="flex-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
                  required
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg whitespace-nowrap"
                >
                  Simpan PIN
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleChangePin} className="space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={oldPin}
                  onChange={(e) => setOldPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="PIN Lama"
                  className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
                  required
                />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="PIN Baru (6 digit)"
                  className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
              >
                Perbarui PIN
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-sky-400" />
              <span>Konfirmasi Biometrik (Fingerprint / Face ID Simulasi)</span>
            </div>
            <button
              type="button"
              onClick={() => toggleBiometric(!activeWallet.biometricEnabled)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[11px] font-semibold border ${
                activeWallet.biometricEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                  : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-muted)]'
              }`}
            >
              {activeWallet.biometricEnabled ? 'AKTIF' : 'NONAKTIF'}
            </button>
          </div>

          {activeWallet.pinHash && (
            <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3 text-xs">
              <span className="text-[var(--text-muted)]">Auto-Lock Otomatis: 15 menit idle</span>
              <button
                type="button"
                onClick={lockSessionNow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:border-amber-500/50 text-amber-400"
              >
                <Lock className="w-3.5 h-3.5" />
                Kunci Sesi Sekarang
              </button>
            </div>
          )}
        </section>

        {/* Limit Withdraw Harian + Panic Freeze */}
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div>
            <h2 className="text-sm font-semibold">Limit Withdraw Harian</h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Default 500 INFC/hari · Terpakai hari ini:{' '}
              <strong className="font-mono text-sky-400">
                {formatInfc(activeWallet.dailyWithdrawnInfc ?? 0)} /{' '}
                {formatInfc(activeWallet.dailyWithdrawLimitInfc ?? 500)} INFC
              </strong>
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const res = updateDailyWithdrawLimit(Number(limitInput) || 500, limitPin);
                if (res.ok) setLimitPin('');
              }}
              className="mt-3 flex flex-wrap gap-2"
            >
              <input
                type="number"
                min={100}
                max={100000}
                value={limitInput}
                onChange={(e) => setLimitInput(e.target.value)}
                className="w-32 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
                required
              />
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={limitPin}
                onChange={(e) => setLimitPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="PIN 6 digit"
                className="w-28 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
                required
              />
              <button
                type="submit"
                className="px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
              >
                Ubah Limit
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-red-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Tombol PANIC FREEZE
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Bekukan akun seketika jika ada aktivitas mencurigakan.
                </p>
              </div>
              {!activeWallet.isFrozen && (
                <button
                  type="button"
                  onClick={panicFreezeAccount}
                  className="px-4 py-2 text-xs font-bold text-red-100 bg-red-600 hover:bg-red-500 rounded-lg whitespace-nowrap"
                >
                  BEKUKAN AKUN
                </button>
              )}
            </div>

            {activeWallet.isFrozen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = unfreezeAccount(unfreezePin, unfreezePassword, unfreezeEmail);
                  if (res.ok) {
                    setUnfreezePin('');
                    setUnfreezePassword('');
                    setUnfreezeEmail('');
                  }
                }}
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/40 space-y-2.5"
              >
                <p className="text-xs font-semibold text-red-300 flex items-center gap-1.5">
                  <Unlock className="w-3.5 h-3.5" />
                  Buka Kunci Akun (Wajib PIN + Password + Email)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={unfreezePin}
                    onChange={(e) => setUnfreezePin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="PIN 6 digit"
                    className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
                    required
                  />
                  <input
                    type="password"
                    value={unfreezePassword}
                    onChange={(e) => setUnfreezePassword(e.target.value)}
                    placeholder="Password Akun"
                    className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
                    required
                  />
                  <input
                    type="email"
                    value={unfreezeEmail}
                    onChange={(e) => setUnfreezeEmail(e.target.value)}
                    placeholder="Email Pemulihan"
                    className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
                >
                  Verifikasi &amp; Buka Bekuan Akun
                </button>
              </form>
            )}
          </div>
        </section>
      </div>

      {/* Whitelist Alamat Terpercaya (Maks 5) */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">
              Whitelist Alamat Terpercaya ({(activeWallet.whitelist ?? []).length}/5)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Withdraw ke alamat di Whitelist diproses instan; alamat baru non-whitelist terkena delay
              keamanan 10 menit.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = addWhitelistAddress(wlAddress, wlLabel, wlPin);
            if (res.ok) {
              setWlAddress('');
              setWlLabel('');
              setWlPin('');
            }
          }}
          className="grid grid-cols-1 md:grid-cols-12 gap-2.5"
        >
          <input
            type="text"
            value={wlAddress}
            onChange={(e) => setWlAddress(e.target.value)}
            placeholder="Alamat infc1..."
            className="md:col-span-5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
            required
          />
          <input
            type="text"
            value={wlLabel}
            onChange={(e) => setWlLabel(e.target.value)}
            placeholder="Label (mis: Dompet Dingin)"
            className="md:col-span-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
            required
          />
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={wlPin}
            onChange={(e) => setWlPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="PIN 6 digit"
            className="md:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
            required
          />
          <button
            type="submit"
            className="md:col-span-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
          >
            + Tambah
          </button>
        </form>

        {(activeWallet.whitelist ?? []).length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">Belum ada alamat di Whitelist.</p>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            {(activeWallet.whitelist ?? []).map((item) => (
              <div
                key={item.address}
                className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold">{item.label}</p>
                  <p className="font-mono text-[11px] text-sky-400 break-all">{item.address}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeWhitelistAddress(item.address)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] text-red-400 hover:bg-red-500/10 rounded-md"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
