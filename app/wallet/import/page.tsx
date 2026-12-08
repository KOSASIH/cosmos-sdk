'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { type WalletAccount, formatInfc } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function WalletImportPage() {
  const { importWalletFromSeed } = useDevnet();
  const [seedInput, setSeedInput] = useState('');
  const [label, setLabel] = useState('');
  const [newPin, setNewPin] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [restoredWallet, setRestoredWallet] = useState<WalletAccount | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = importWalletFromSeed(seedInput, label, newPin);
    if (!res.ok) {
      setRestoredWallet(null);
      setErrorMsg(res.message || 'Seed Phrase tidak valid');
      return;
    }
    setRestoredWallet(res.data ?? null);
    setSeedInput('');
    setNewPin('');
  };

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Pemulihan Deterministik BIP-Style · Alamat infc1... (43 Karakter)
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Import Wallet (12-Kata Seed Phrase)</h1>
        </div>
        <Link
          href="/wallet/backup"
          className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-sky-500/50 rounded-lg"
        >
          ← Ke Backup Wallet
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <KeyRound className="w-4 h-4 text-sky-400" />
          <span>Masukkan 12 Kata Seed Phrase Anda</span>
        </div>

        <div>
          <label htmlFor="seed-textarea" className="block text-xs font-medium mb-1.5">
            Seed Phrase 12 Kata (dipisahkan spasi)
          </label>
          <textarea
            id="seed-textarea"
            rows={3}
            value={seedInput}
            onChange={(e) => setSeedInput(e.target.value)}
            placeholder="kata1 kata2 kata3 kata4 kata5 kata6 kata7 kata8 kata9 kata10 kata11 kata12"
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-sky-500"
            required
          />
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Jika Seed Phrase valid &amp; cocok dengan wallet yang pernah ada, seluruh saldo INFC
            dan riwayat transaksi Anda langsung dipulihkan.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="import-label" className="block text-xs font-medium mb-1.5">
              Nama / Label Wallet
            </label>
            <input
              id="import-label"
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Contoh: Wallet Pulihanku"
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-xs"
            />
          </div>
          <div>
            <label htmlFor="import-pin" className="block text-xs font-medium mb-1.5">
              PIN Transaksi Baru (6 Digit)
            </label>
            <input
              id="import-pin"
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="******"
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-xs font-mono"
              required
            />
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 flex items-center gap-2 text-xs text-red-300">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="submit"
          className="w-full px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
        >
          Pulihkan Wallet Sekarang
        </button>
      </form>

      {restoredWallet && (
        <section className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-6 space-y-4">
          <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span>Wallet Berhasil Dipulihkan &amp; Diaktifkan!</span>
          </div>
          <div className="text-xs space-y-1.5">
            <p>
              <span className="text-[var(--text-muted)]">Label:</span>{' '}
              <strong>{restoredWallet.label}</strong>
            </p>
            <p className="font-mono break-all text-sky-400">{restoredWallet.address}</p>
            <p className="font-mono">
              Total Saldo:{' '}
              <strong className="text-emerald-400">{formatInfc(restoredWallet.balance)} INFC</strong>{' '}
              (WORLD {formatInfc(restoredWallet.balanceWorld)} · CHAIN{' '}
              {formatInfc(restoredWallet.balanceChain)})
            </p>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/wallet/backup"
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
            >
              Kelola Backup &amp; Keamanan →
            </Link>
            <Link
              href="/transfer"
              className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg"
            >
              Kirim INFC →
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
