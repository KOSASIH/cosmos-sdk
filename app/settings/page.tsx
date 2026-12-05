'use client';

import React, { useState } from 'react';
import type { AppLanguage, AppTheme } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function SettingsPage() {
  const {
    state,
    activeWallet,
    renameActiveWallet,
    setTheme,
    setLanguage,
    setNotificationsEnabled,
    exportStateJson,
    importStateJson,
    resetChain,
  } = useDevnet();
  const [walletName, setWalletName] = useState(activeWallet.label);
  const [importText, setImportText] = useState('');

  const handleRename = (e: React.FormEvent) => {
    e.preventDefault();
    renameActiveWallet(walletName);
  };

  const handleDownloadJson = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `infinity-chain-1-state-block-${state.blockHeight}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    importStateJson(content);
  };

  const handleImportPaste = (e: React.FormEvent) => {
    e.preventDefault();
    const res = importStateJson(importText);
    if (res.ok) setImportText('');
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Pengaturan Lokal Browser · Penyimpanan localStorage ({state.chainId}) · Tanpa Backend
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Settings &amp; Manajemen Data</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ganti Nama Wallet */}
        <form
          onSubmit={handleRename}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold">Ganti Nama Wallet Aktif</h2>
          <p className="text-xs font-mono text-[var(--text-muted)]">{activeWallet.address}</p>
          <div>
            <label htmlFor="wallet-label-input" className="block text-xs font-medium mb-1.5">
              Nama Wallet Baru
            </label>
            <input
              id="wallet-label-input"
              type="text"
              value={walletName}
              onChange={(e) => setWalletName(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              required
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
          >
            Simpan Nama Wallet
          </button>
        </form>

        {/* Ganti Tema */}
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <h2 className="text-sm font-semibold">Ganti Tema Antarmuka</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Pilih tema tampilan yang nyaman untuk sesi Layer-1 Anda.
          </p>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ['obsidian', 'Obsidian Dark'],
                ['midnight', 'Quantum Midnight'],
                ['light', 'Slate Light'],
              ] as Array<[AppTheme, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTheme(key)}
                className={`px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors ${
                  state.theme === key
                    ? 'bg-sky-500/15 text-sky-500 border-sky-500/50 font-semibold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Language & Notifications Toggles */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Bahasa Antarmuka (Language)</h2>
            <span className="text-xs font-mono text-sky-500">
              {state.language === 'id' ? 'Indonesia (ID)' : 'English (EN)'}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Pilih preferensi bahasa tampilan yang disimpan di localStorage.
          </p>
          <div className="grid grid-cols-2 gap-3">
            {(
              [
                ['id', 'Bahasa Indonesia (ID)'],
                ['en', 'English (EN)'],
              ] as Array<[AppLanguage, string]>
            ).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                className={`px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors ${
                  state.language === code
                    ? 'bg-sky-500/15 text-sky-500 border-sky-500/50 font-semibold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Notifikasi Aktivitas (Notifications)</h2>
            <span
              className={`text-xs font-mono font-semibold ${
                state.notificationsEnabled ? 'text-emerald-500' : 'text-[var(--text-muted)]'
              }`}
            >
              {state.notificationsEnabled ? 'ON' : 'OFF'}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Aktifkan atau matikan popup notifikasi toast untuk transaksi, swap, staking, dan bridge.
          </p>
          <div className="flex items-center justify-between rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-4 py-3">
            <span className="text-xs font-medium">
              {state.notificationsEnabled
                ? 'Notifikasi Toast Aktif'
                : 'Notifikasi Toast Dimatikan'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={state.notificationsEnabled}
              onClick={() => setNotificationsEnabled(!state.notificationsEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                state.notificationsEnabled ? 'bg-emerald-500' : 'bg-slate-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  state.notificationsEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </section>
      </div>

      {/* Export / Import Data JSON & Reset */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold">Export &amp; Import Data State (JSON)</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Cadangkan atau pulihkan seluruh state wallet INFC, staking, validator, NFT, dApp, dan blok.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadJson}
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
            >
              Export Data (JSON)
            </button>
            <button
              type="button"
              onClick={resetChain}
              className="px-4 py-2 text-xs font-semibold text-red-100 bg-red-600 hover:bg-red-500 rounded-lg transition-colors whitespace-nowrap"
            >
              Reset Chain
            </button>
          </div>
        </div>

        <div className="border-t border-[var(--border-hairline)] pt-4 space-y-3">
          <label htmlFor="import-file" className="block text-xs font-medium">
            Import dari File JSON
          </label>
          <input
            id="import-file"
            type="file"
            accept="application/json"
            onChange={handleFileUpload}
            className="block text-xs text-[var(--text-muted)] file:mr-3 file:py-2 file:px-3 file:rounded-md file:border file:border-[var(--border-hairline)] file:bg-[var(--bg-subtle)] file:text-xs file:font-medium"
          />
        </div>

        <form onSubmit={handleImportPaste} className="space-y-3">
          <label htmlFor="import-paste" className="block text-xs font-medium">
            Atau Tempel JSON State Langsung
          </label>
          <textarea
            id="import-paste"
            rows={4}
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='{"chainId": "infinity-chain-1", ...}'
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3 text-xs font-mono focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-lg transition-colors"
          >
            Import JSON
          </button>
        </form>
      </section>
    </div>
  );
}
