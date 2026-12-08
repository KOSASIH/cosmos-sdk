'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Ban,
  Flame,
  Lock,
  Megaphone,
  Plus,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import {
  FOUNDER_ADDRESS,
  FOUNDER_USERNAME,
  formatInfc,
  reconcileTokenomicsSupply,
} from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function AdminFounderPage() {
  const {
    state,
    activeWallet,
    setActiveWallet,
    adminMintInfc,
    adminBurnInfc,
    adminAirdropInfc,
    adminUpdateFees,
    adminToggleBanWallet,
    adminPostAnnouncement,
    removeTrustedValidator,
  } = useDevnet();

  const isFounderWallet = activeWallet.address === FOUNDER_ADDRESS;
  const supply = useMemo(() => reconcileTokenomicsSupply(state), [state]);

  // Server-backed Admin PIN Session (Bearer token stored ONLY in React memory)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [adminConfigured, setAdminConfigured] = useState(false);
  const [envOverride, setEnvOverride] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin Action Forms
  const [mintTo, setMintTo] = useState('infc1devnet_user_alpha');
  const [mintAmount, setMintAmount] = useState('1000');
  const [mintReason, setMintReason] = useState('');

  const [burnAmount, setBurnAmount] = useState('100');
  const [burnReason, setBurnReason] = useState('');

  const [airdropTarget, setAirdropTarget] = useState('ALL');
  const [airdropAmount, setAirdropAmount] = useState('50');
  const [airdropReason, setAirdropReason] = useState('');

  const [feeTransfer, setFeeTransfer] = useState(String(state.feeConfig.chainTransferPct));
  const [feeMarket, setFeeMarket] = useState(String(state.feeConfig.marketplacePct));
  const [feeWithdraw, setFeeWithdraw] = useState(String(state.feeConfig.withdrawPct));

  const [banReason, setBanReason] = useState('Pelanggaran aturan jaringan');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/auth')
      .then((r) => r.json())
      .then((d: { configured?: boolean; envOverride?: boolean }) => {
        if (!active) return;
        setAdminConfigured(Boolean(d.configured));
        setEnvOverride(Boolean(d.envOverride));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: FOUNDER_USERNAME,
          pin: pinInput,
          mode: adminConfigured ? 'login' : 'claim',
        }),
      });
      const data = (await res.json()) as { ok?: boolean; token?: string; error?: string };
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(data.error || 'PIN Admin ditolak oleh server.');
        return;
      }
      setAdminToken(data.token);
      setAdminConfigured(true);
      setPinInput('');
    } catch {
      setAuthError('Gagal menghubungi endpoint /api/admin/auth.');
    }
  };

  // Strict Founder Identity Guard
  if (!isFounderWallet) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-red-500/50 bg-red-500/10 p-8 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-400 mx-auto" />
        <h1 className="text-2xl font-bold text-red-300 tracking-tight">AKSES DITOLAK</h1>
        <p className="text-xs text-red-200 leading-relaxed">
          Halaman Admin Chain (<span className="font-mono">/admin</span>) HANYA dapat diakses oleh
          Founder <strong>{FOUNDER_USERNAME}</strong> ({FOUNDER_ADDRESS}). Wallet aktif Anda saat ini
          adalah <strong>{activeWallet.label}</strong> ({activeWallet.address}).
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setActiveWallet(FOUNDER_ADDRESS)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
          >
            Aktifkan Wallet Founder (Kosasihg88)
          </button>
          <Link
            href="/"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  // Server-Verified PIN Gate
  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto rounded-2xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/40 flex items-center justify-center text-sky-400">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-mono text-sky-400">VERIFIKASI FOUNDER SERVER-SIDE</p>
            <h1 className="text-lg font-bold">Panel Admin {FOUNDER_USERNAME}</h1>
          </div>
        </div>

        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          {authLoading
            ? 'Memeriksa konfigurasi Admin PIN server...'
            : adminConfigured
            ? envOverride
              ? 'Masukkan ADMIN_PIN yang dikonfigurasi di environment server untuk membuka kontrol Mint/Burn/Fee.'
              : 'Masukkan PIN Admin Founder yang sudah terdaftar untuk mendapatkan token sesi.'
            : 'Setup Pertama: Buat PIN Admin Founder (minimal 6 karakter) — diverifikasi hash scrypt di server dan tidak pernah disimpan di kode sumber.'}
        </p>

        <form onSubmit={handleAdminAuth} className="space-y-3">
          <input
            type="password"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder={adminConfigured ? 'Masukkan Admin PIN' : 'Buat Admin PIN Baru (min 6 char)'}
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono"
            required
          />
          {authError && <p className="text-xs text-red-400">{authError}</p>}
          <button
            type="submit"
            disabled={authLoading}
            className="w-full px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
          >
            {adminConfigured ? 'Masuk ke Panel Admin' : 'Tetapkan PIN Admin & Masuk'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-emerald-400">
            FOUNDER TERVERIFIKASI: {FOUNDER_USERNAME} · TOKEN SESI SERVER AKTIF
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Panel Admin Berdaulat INFINITY CHAIN
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/audit-chain"
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
          >
            Audit Chain 10 Bidang →
          </Link>
          <button
            type="button"
            onClick={() => setAdminToken(null)}
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg"
          >
            Kunci Panel Admin
          </button>
        </div>
      </div>

      {/* Ringkasan Supply & Pool */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Pool Belum Dicetak (Max 1M)</p>
          <p className="mt-1.5 text-lg font-mono font-bold text-sky-400">
            {formatInfc(supply.unissuedPool)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Sirkulasi + Terkunci</p>
          <p className="mt-1.5 text-lg font-mono font-bold text-emerald-400">
            {formatInfc(supply.totalCirculating)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Founder Lock 2 Tahun</p>
          <p className="mt-1.5 text-lg font-mono font-bold text-amber-400">
            {formatInfc(supply.founderLocked)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Selisih Rekonsiliasi</p>
          <p className="mt-1.5 text-lg font-mono font-bold text-emerald-400">
            {supply.discrepancy.toFixed(2)} INFC
          </p>
        </div>
      </section>

      {/* Mint + Burn + Airdrop */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = adminMintInfc(mintTo, Number(mintAmount) || 0, mintReason);
            if (res.ok) setMintReason('');
          }}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-400" />
            Mint INFC Baru (Batas 1 Miliar)
          </h2>
          <select
            value={mintTo}
            onChange={(e) => setMintTo(e.target.value)}
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
          >
            {state.wallets.map((w) => (
              <option key={w.address} value={w.address}>
                {w.label} ({w.address.slice(0, 14)}...)
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0.01"
            step="any"
            value={mintAmount}
            onChange={(e) => setMintAmount(e.target.value)}
            placeholder="Jumlah INFC"
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
            required
          />
          <input
            type="text"
            value={mintReason}
            onChange={(e) => setMintReason(e.target.value)}
            placeholder="Alasan Mint (Wajib diisi)"
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
            required
          />
          <button
            type="submit"
            className="w-full px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
          >
            Eksekusi Mint INFC
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = adminBurnInfc(Number(burnAmount) || 0, burnReason);
            if (res.ok) setBurnReason('');
          }}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Flame className="w-4 h-4 text-red-400" />
            Burn INFC Permanen
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Saldo Founder tersedia: <strong className="font-mono">{formatInfc(activeWallet.balance)} INFC</strong>
          </p>
          <input
            type="number"
            min="0.01"
            step="any"
            value={burnAmount}
            onChange={(e) => setBurnAmount(e.target.value)}
            placeholder="Jumlah Burn"
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
            required
          />
          <input
            type="text"
            value={burnReason}
            onChange={(e) => setBurnReason(e.target.value)}
            placeholder="Alasan Burn (Wajib diisi)"
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
            required
          />
          <button
            type="submit"
            className="w-full px-4 py-2 text-xs font-semibold text-red-100 bg-red-600 hover:bg-red-500 rounded-lg"
          >
            Burn Permanen
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = adminAirdropInfc(airdropTarget, Number(airdropAmount) || 0, airdropReason);
            if (res.ok) setAirdropReason('');
          }}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Send className="w-4 h-4 text-sky-400" />
            Airdrop INFC
          </h2>
          <select
            value={airdropTarget}
            onChange={(e) => setAirdropTarget(e.target.value)}
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
          >
            <option value="ALL">Semua User ({state.wallets.length} Wallet)</option>
            {state.wallets.map((w) => (
              <option key={w.address} value={w.address}>
                {w.label}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="0.01"
            step="any"
            value={airdropAmount}
            onChange={(e) => setAirdropAmount(e.target.value)}
            placeholder="INFC per Wallet"
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
            required
          />
          <input
            type="text"
            value={airdropReason}
            onChange={(e) => setAirdropReason(e.target.value)}
            placeholder="Alasan Airdrop"
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
            required
          />
          <button
            type="submit"
            className="w-full px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
          >
            Kirim Airdrop
          </button>
        </form>
      </div>

      {/* Konfigurasi Fee + Pengumuman */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            adminUpdateFees({
              ...state.feeConfig,
              chainTransferPct: Number(feeTransfer) || 0.1,
              marketplacePct: Number(feeMarket) || 2,
              withdrawPct: Number(feeWithdraw) || 0.1,
            });
          }}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Sliders className="w-4 h-4 text-sky-400" />
            Atur Biaya Fee Chain (%)
          </h2>
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block text-[var(--text-muted)] mb-1">Transfer Chain (%)</label>
              <input
                type="number"
                step="0.01"
                value={feeTransfer}
                onChange={(e) => setFeeTransfer(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block text-[var(--text-muted)] mb-1">Marketplace (%)</label>
              <input
                type="number"
                step="0.1"
                value={feeMarket}
                onChange={(e) => setFeeMarket(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="block text-[var(--text-muted)] mb-1">Withdraw (%)</label>
              <input
                type="number"
                step="0.01"
                value={feeWithdraw}
                onChange={(e) => setFeeWithdraw(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 font-mono"
              />
            </div>
          </div>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
          >
            Simpan Tarif Fee
          </button>
        </form>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const res = adminPostAnnouncement(annTitle, annBody);
            if (res.ok) {
              setAnnTitle('');
              setAnnBody('');
            }
          }}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
        >
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-amber-400" />
            Buat Pengumuman Resmi Chain
          </h2>
          <input
            type="text"
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Judul Pengumuman"
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
            required
          />
          <textarea
            rows={2}
            value={annBody}
            onChange={(e) => setAnnBody(e.target.value)}
            placeholder="Isi pengumuman resmi untuk seluruh pemegang INFC..."
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs"
            required
          />
          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-amber-950 bg-amber-400 hover:bg-amber-300 rounded-lg"
          >
            Publikasikan Pengumuman
          </button>
        </form>
      </div>

      {/* Kelola Wallet (Ban/Unban) & Validator */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Ban className="w-4 h-4 text-red-400" />
            Kelola Wallet (Ban / Unban) &amp; Validator
          </h2>
          <input
            type="text"
            value={banReason}
            onChange={(e) => setBanReason(e.target.value)}
            placeholder="Alasan Ban/Unban"
            className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-1.5 text-xs"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Wallet</th>
                <th className="py-3 px-4 font-medium">Alamat</th>
                <th className="py-3 px-4 font-medium text-right">Saldo Total</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.wallets.map((w) => (
                <tr key={w.address}>
                  <td className="py-3 px-4 font-semibold">{w.label}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{w.address}</td>
                  <td className="py-3 px-4 font-mono text-right">{formatInfc(w.balance)} INFC</td>
                  <td className="py-3 px-4 font-mono">
                    {w.isBanned ? (
                      <span className="text-red-400 font-bold">BANNED</span>
                    ) : w.isFrozen ? (
                      <span className="text-amber-400">FROZEN</span>
                    ) : (
                      <span className="text-emerald-400">AKTIF</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {w.address === FOUNDER_ADDRESS ? (
                      <span className="text-[11px] text-[var(--text-muted)]">Founder Dilindungi</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => adminToggleBanWallet(w.address, !w.isBanned, banReason)}
                        className={`px-3 py-1 rounded text-[11px] font-semibold ${
                          w.isBanned
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                            : 'bg-red-600/80 text-red-100 hover:bg-red-500'
                        }`}
                      >
                        {w.isBanned ? 'Unban' : 'Ban Wallet'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)]">Validator Terdaftar:</span>
          {state.validators
            .filter((v) => !v.isFounder && v.status !== 'REMOVED')
            .map((v) => (
              <button
                key={v.operatorAddress}
                type="button"
                onClick={() => removeTrustedValidator(v.operatorAddress)}
                className="px-2.5 py-1 rounded bg-red-500/10 border border-red-500/30 text-red-300 hover:bg-red-500/20 text-[11px]"
              >
                Copot {v.moniker}
              </button>
            ))}
        </div>
      </section>

      {/* Log Admin Permanen */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Log Admin Permanen ({(state.adminLogs ?? []).length})
          </h2>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">Transparan &amp; Immutable</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Waktu</th>
                <th className="py-3 px-4 font-medium">Aktor</th>
                <th className="py-3 px-4 font-medium">Aksi</th>
                <th className="py-3 px-4 font-medium">Target</th>
                <th className="py-3 px-4 font-medium text-right">Jumlah</th>
                <th className="py-3 px-4 font-medium">Alasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {(state.adminLogs ?? []).map((log) => (
                <tr key={log.id}>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-4 font-semibold">{log.actor}</td>
                  <td className="py-3 px-4 font-mono text-sky-400">{log.action}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{log.target}</td>
                  <td className="py-3 px-4 font-mono text-right">
                    {log.amountInfc > 0 ? `${formatInfc(log.amountInfc)} INFC` : '—'}
                  </td>
                  <td className="py-3 px-4">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
