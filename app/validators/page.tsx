'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useDevnet } from '@/lib/devnet-store';

export default function ValidatorsPage() {
  const {
    state,
    activeWallet,
    delegateInfc,
    undelegateInfc,
    claimAllRewards,
    slashValidatorOffline,
    unjailValidator,
  } = useDevnet();

  const [selectedAddr, setSelectedAddr] = useState(
    state.validators[0]?.operatorAddress ?? ''
  );
  const [amountInput, setAmountInput] = useState('1000');

  const selectedValidator =
    state.validators.find((v) => v.operatorAddress === selectedAddr) ?? state.validators[0];

  const totalVp = state.validators.reduce((s, v) => s + v.votingPower, 0);
  const totalRewards = state.validators.reduce((s, v) => s + v.pendingReward, 0);
  const bondedCount = state.validators.filter((v) => v.status === 'BONDED').length;

  const handleDelegate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedValidator) return;
    delegateInfc(selectedValidator.operatorAddress, Number(amountInput) || 0);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            5 Genesis Validator PQC · Komisi 5% · x/staking &amp; x/evidence Slashing Simulasi
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Genesis Validators ({bondedCount}/{state.validators.length} BONDED)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <Link
            href="/validator"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-sky-500/40 text-sky-400 rounded-lg transition-colors whitespace-nowrap"
          >
            Konsensus &amp; Ajukan Validator →
          </Link>
          <button
            type="button"
            onClick={claimAllRewards}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Claim Semua Reward ({totalRewards.toFixed(4)} INFC)
          </button>
        </div>
      </div>

      {/* Ringkasan & Detail Validator Terpilih */}
      {selectedValidator && (
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 border-b border-[var(--border-hairline)] pb-5">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold">{selectedValidator.moniker}</h2>
                <span
                  className={`text-xs font-mono font-semibold ${
                    selectedValidator.status === 'BONDED' ? 'text-emerald-500' : 'text-red-500'
                  }`}
                >
                  {selectedValidator.status}
                </span>
              </div>
              <p className="text-xs font-mono text-[var(--text-muted)] break-all">
                {selectedValidator.operatorAddress}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {selectedValidator.status === 'BONDED' ? (
                <button
                  type="button"
                  onClick={() => slashValidatorOffline(selectedValidator.operatorAddress)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-red-100 bg-red-600 hover:bg-red-500 rounded-lg transition-colors whitespace-nowrap"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Simulasi Offline (x/evidence Slash)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => unjailValidator(selectedValidator.operatorAddress)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Pulihkan Validator (Unjail)
                </button>
              )}
            </div>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-xs">
            <div>
              <dt className="text-[var(--text-muted)]">Voting Power</dt>
              <dd className="mt-1 font-mono tabular-nums font-semibold">
                {selectedValidator.votingPower.toLocaleString()} INFC
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">PQC Shield</dt>
              <dd className="mt-1 font-mono text-sky-500 font-semibold">
                {selectedValidator.pqcAlgorithm}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Komisi / APY</dt>
              <dd className="mt-1 font-mono tabular-nums">
                {selectedValidator.commissionRate}% / {selectedValidator.apy}%
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Uptime</dt>
              <dd className="mt-1 font-mono tabular-nums">{selectedValidator.uptimePct}%</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">My Delegasi</dt>
              <dd className="mt-1 font-mono tabular-nums text-sky-500 font-semibold">
                {selectedValidator.stakedByUser.toLocaleString()} INFC
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Pending Reward</dt>
              <dd className="mt-1 font-mono tabular-nums text-emerald-500 font-semibold">
                {selectedValidator.pendingReward.toFixed(4)} INFC
              </dd>
            </div>
          </dl>

          {/* Form Delegate / Undelegate langsung ke Validator Terpilih */}
          <form
            onSubmit={handleDelegate}
            className="pt-4 border-t border-[var(--border-hairline)] grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
          >
            <div className="md:col-span-5">
              <label htmlFor="val-amount" className="block text-xs font-medium mb-1.5">
                Jumlah INFC (Saldo {activeWallet.label}: {activeWallet.balance.toLocaleString()} INFC)
              </label>
              <input
                id="val-amount"
                type="number"
                min="1"
                step="any"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-sky-500"
                required
              />
            </div>

            <div className="md:col-span-7 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                className="px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
              >
                Delegate ke {selectedValidator.moniker}
              </button>
              <button
                type="button"
                onClick={() =>
                  undelegateInfc(selectedValidator.operatorAddress, Number(amountInput) || 0)
                }
                className="px-4 py-2.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
              >
                Undelegate (14 Hari)
              </button>
              <button
                type="button"
                onClick={claimAllRewards}
                className="px-4 py-2.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
              >
                Claim Reward
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tabel 5 Genesis Validators */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">Klik Validator untuk Detail, Delegate &amp; Slashing</h3>
          <span className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Total Voting Power: {totalVp.toLocaleString()} INFC
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Moniker</th>
                <th className="py-3 px-4 font-medium">PQC Shield</th>
                <th className="py-3 px-4 font-medium text-right">Voting Power</th>
                <th className="py-3 px-4 font-medium text-right">Komisi</th>
                <th className="py-3 px-4 font-medium text-right">Uptime</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">My Stake</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.validators.map((val) => {
                const isSelected = val.operatorAddress === selectedValidator?.operatorAddress;
                const vpShare = totalVp > 0 ? ((val.votingPower / totalVp) * 100).toFixed(1) : '0.0';
                return (
                  <tr
                    key={val.operatorAddress}
                    onClick={() => setSelectedAddr(val.operatorAddress)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-sky-500/10' : 'hover:bg-[var(--bg-subtle)]/50'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[var(--text-primary)]">{val.moniker}</p>
                      <p className="text-[11px] font-mono text-[var(--text-muted)]">
                        {val.operatorAddress}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                      {val.pqcAlgorithm}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                      {val.votingPower.toLocaleString()} INFC ({vpShare}%)
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                      {val.commissionRate}%
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                      {val.uptimePct}%
                    </td>
                    <td
                      className={`py-3 px-4 font-mono font-semibold whitespace-nowrap ${
                        val.status === 'BONDED' ? 'text-emerald-500' : 'text-red-500'
                      }`}
                    >
                      {val.status}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-sky-500 font-semibold whitespace-nowrap">
                      {val.stakedByUser.toLocaleString()} INFC
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
