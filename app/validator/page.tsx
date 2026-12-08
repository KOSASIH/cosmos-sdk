'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Award, CheckCircle2, Coins, ShieldAlert, ShieldCheck, Trash2, XCircle } from 'lucide-react';
import { FOUNDER_ADDRESS, formatInfc } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function ValidatorConsensusPage() {
  const {
    state,
    activeWallet,
    applyAsTrustedValidator,
    removeTrustedValidator,
    distributeValidatorRewards,
    checkOfflineValidators7Days,
  } = useDevnet();

  const [moniker, setMoniker] = useState('');

  const isFounder = activeWallet.address === FOUNDER_ADDRESS;
  const userVaultTotal = (state.chainVaults ?? [])
    .filter((v) => v.ownerAddress === activeWallet.address && v.status === 'LOCKED')
    .reduce((s, v) => s + v.principalInfc, 0);
  const ratingScore = activeWallet.ratingScore ?? 4.9;
  const neverBanned = !activeWallet.isBanned;
  const eligible = userVaultTotal >= 10_000 && ratingScore >= 4.8 && neverBanned;

  const activeValidators = state.validators.filter((v) => v.status === 'BONDED');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyAsTrustedValidator(moniker);
    if (res.ok) setMoniker('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Konsensus Fase Tahun 1 · Founder (Kosasihg88) + Maks 4 Validator Terpercaya
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Manajemen Validator &amp; Konsensus INFINITY CHAIN
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/roadmap-chain"
            className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-sky-500/50 rounded-lg"
          >
            Roadmap 3 Tahun →
          </Link>
          <Link
            href="/validators"
            className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-sky-500/50 rounded-lg"
          >
            Delegasi 5 Genesis →
          </Link>
        </div>
      </div>

      {/* KPI Ringkasan Konsensus & Reward Pool */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Validator Aktif (BONDED)</p>
          <p className="mt-2 text-2xl font-mono font-bold text-sky-400">
            {activeValidators.length} / {state.validators.filter((v) => v.status !== 'REMOVED').length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Founder + Trusted Nodes</p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Pool Reward Validator (50% Fee)</p>
          <p className="mt-2 text-2xl font-mono font-bold text-emerald-400">
            {formatInfc(state.tokenomics.validatorFeePoolInfc)} INFC
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Dibagi 0,5% tiap minggu</p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total Fee Terkumpul</p>
          <p className="mt-2 text-2xl font-mono font-bold">
            {formatInfc(state.tokenomics.totalFeeCollectedInfc)} INFC
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">50% Validator · 50% Kas Chain</p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Aturan Auto-Offline</p>
          <p className="mt-2 text-2xl font-mono font-bold text-amber-400">7 Hari</p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Copot otomatis jika offline ≥ 7 hari</p>
        </div>
      </section>

      {/* Kontrol Reward & Auto-Offline Check */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="text-xs space-y-1">
          <p className="font-semibold">Operasional Reward &amp; Ketersediaan Validator</p>
          <p className="text-[var(--text-muted)]">
            Bagikan 0,5% pool fee mingguan rata ke {activeValidators.length} validator aktif dan periksa
            node yang offline ≥ 7 hari.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={distributeValidatorRewards}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
          >
            <Coins className="w-3.5 h-3.5" />
            Bagikan Reward 0,5% Mingguan
          </button>
          <button
            type="button"
            onClick={checkOfflineValidators7Days}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-amber-500/50 rounded-lg"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
            Cek Offline ≥ 7 Hari
          </button>
        </div>
      </section>

      {/* Daftar Validator & Founder Copot */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Daftar Validator Jaringan</h2>
          <span className="text-xs text-[var(--text-muted)]">
            {isFounder ? 'Mode Founder: [Copot Validator] tersedia' : 'Hanya Founder Kosasihg88 yang bisa mencopot'}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Validator</th>
                <th className="py-3 px-4 font-medium">Peran</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Block Divalidasi</th>
                <th className="py-3 px-4 font-medium text-right">Uptime</th>
                <th className="py-3 px-4 font-medium text-right">Reward Pending</th>
                <th className="py-3 px-4 font-medium text-right">Aksi Founder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.validators.map((v) => (
                <tr key={v.operatorAddress} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4">
                    <p className="font-semibold">{v.moniker}</p>
                    <p className="font-mono text-[11px] text-[var(--text-muted)]">{v.operatorAddress}</p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    {v.isFounder ? (
                      <span className="px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 font-mono text-[11px] font-semibold">
                        FOUNDER UTAMA
                      </span>
                    ) : (
                      <span className="text-[var(--text-muted)]">Trusted Validator</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold whitespace-nowrap">
                    <span
                      className={
                        v.status === 'BONDED'
                          ? 'text-emerald-400'
                          : v.status === 'REMOVED'
                          ? 'text-[var(--text-muted)]'
                          : 'text-red-400'
                      }
                    >
                      {v.status === 'BONDED' ? 'ONLINE / BONDED' : v.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">
                    {(v.blocksValidated ?? 0).toLocaleString('id-ID')}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">{v.uptimePct}%</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-400">
                    {formatInfc(v.pendingReward)} INFC
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    {isFounder && !v.isFounder && v.status !== 'REMOVED' ? (
                      <button
                        type="button"
                        onClick={() => removeTrustedValidator(v.operatorAddress)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-red-200 bg-red-600/80 hover:bg-red-500 rounded-md"
                      >
                        <Trash2 className="w-3 h-3" />
                        Copot Validator
                      </button>
                    ) : (
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {v.isFounder ? 'Dilindungi' : v.status === 'REMOVED' ? 'Dicopot' : '—'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Ajukan Jadi Validator */}
      <section className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-sky-400" />
          <h2 className="text-base font-bold">Ajukan Jadi Validator Terpercaya (Maks 4 Slot)</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[var(--text-muted)]">1. Kunci di Vault ≥ 10.000 INFC</p>
              <p className="mt-1 font-mono font-bold">{formatInfc(userVaultTotal)} INFC</p>
            </div>
            {userVaultTotal >= 10_000 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400 shrink-0" />
            )}
          </div>
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[var(--text-muted)]">2. Rating Reputasi ≥ 4.8</p>
              <p className="mt-1 font-mono font-bold">{ratingScore.toFixed(1)} / 5.0</p>
            </div>
            {ratingScore >= 4.8 ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400 shrink-0" />
            )}
          </div>
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 flex items-center justify-between">
            <div>
              <p className="text-[var(--text-muted)]">3. Tidak Pernah Banned</p>
              <p className="mt-1 font-mono font-bold">{neverBanned ? 'BERSIH' : 'BANNED'}</p>
            </div>
            {neverBanned ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400 shrink-0" />
            )}
          </div>
        </div>

        <form onSubmit={handleApply} className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={moniker}
            onChange={(e) => setMoniker(e.target.value)}
            placeholder="Nama Node / Moniker Validator Baru"
            className="flex-1 min-w-[220px] rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-xs"
            required
          />
          <button
            type="submit"
            className={`px-5 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              eligible
                ? 'text-slate-950 bg-sky-400 hover:bg-sky-300'
                : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-hairline)]'
            }`}
          >
            Ajukan Jadi Validator
          </button>
          {userVaultTotal < 10_000 && (
            <Link href="/staking" className="text-xs font-medium text-sky-400 hover:underline">
              Kunci ≥ 10.000 INFC di Vault dulu →
            </Link>
          )}
        </form>
      </section>

      {/* Log Pembagian Reward Validator */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Log Pembagian Reward Validator ({(state.validatorRewardLogs ?? []).length})
          </h2>
        </div>
        {(state.validatorRewardLogs ?? []).length === 0 ? (
          <p className="p-5 text-xs text-[var(--text-muted)]">
            Belum ada log pembagian reward mingguan. Klik &ldquo;Bagikan Reward 0,5% Mingguan&rdquo; di atas untuk mencatat pembagian perdana.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Waktu</th>
                  <th className="py-3 px-4 font-medium text-right">Pool Fee</th>
                  <th className="py-3 px-4 font-medium text-right">Total Dibagi</th>
                  <th className="py-3 px-4 font-medium text-right">Validator Aktif</th>
                  <th className="py-3 px-4 font-medium text-right">Per Validator</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {(state.validatorRewardLogs ?? []).map((log) => (
                  <tr key={log.id}>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)]">
                      {new Date(log.timestamp).toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 font-mono text-right">
                      {formatInfc(log.totalFeePoolInfc)} INFC
                    </td>
                    <td className="py-3 px-4 font-mono text-right font-semibold text-emerald-400">
                      {formatInfc(log.distributedInfc)} INFC
                    </td>
                    <td className="py-3 px-4 font-mono text-right">{log.activeValidatorsCount}</td>
                    <td className="py-3 px-4 font-mono text-right text-sky-400">
                      {formatInfc(log.perValidatorInfc)} INFC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
