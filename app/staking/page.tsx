'use client';

import React, { useState } from 'react';
import { useDevnet } from '@/lib/devnet-store';

export default function StakingPage() {
  const {
    state,
    activeWallet,
    delegateInfc,
    undelegateInfc,
    completeUnbonding,
    claimAllRewards,
  } = useDevnet();
  const [selectedValidator, setSelectedValidator] = useState(
    state.validators[0]?.operatorAddress ?? ''
  );
  const [amountInput, setAmountInput] = useState('1000');

  const totalStaked = state.validators.reduce((s, v) => s + v.stakedByUser, 0);
  const totalRewards = state.validators.reduce((s, v) => s + v.pendingReward, 0);

  const handleStake = (e: React.FormEvent) => {
    e.preventDefault();
    delegateInfc(selectedValidator, Number(amountInput) || 0);
  };

  const handleUnstake = () => {
    undelegateInfc(selectedValidator, Number(amountInput) || 0);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Modul x/staking · 5 Genesis Validator PQC · APY 15% · Unbonding 14 Hari Simulasi
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Staking &amp; Reward Live INFC
          </h1>
        </div>

        <button
          type="button"
          onClick={claimAllRewards}
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap self-start"
        >
          Claim Reward ({totalRewards.toFixed(4)} INFC)
        </button>
      </div>

      {/* KPI Staking */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Saldo Tersedia ({activeWallet.label})</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            {activeWallet.balance.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total My Staking</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-sky-500">
            {totalStaked.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Live Reward (15% APY · Naik Tiap Detik)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-emerald-500">
            {totalRewards.toFixed(4)} INFC
          </p>
        </div>
      </section>

      {/* Form Delegate / Undelegate */}
      <form
        onSubmit={handleStake}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-5">
          <label htmlFor="val-select" className="block text-xs font-medium mb-1.5">
            Pilih Genesis Validator
          </label>
          <select
            id="val-select"
            value={selectedValidator}
            onChange={(e) => setSelectedValidator(e.target.value)}
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
          >
            {state.validators.map((v) => (
              <option key={v.operatorAddress} value={v.operatorAddress}>
                {v.moniker} ({v.pqcAlgorithm} · Komisi {v.commissionRate}%)
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="stake-qty" className="block text-xs font-medium mb-1.5">
            Jumlah INFC
          </label>
          <input
            id="stake-qty"
            type="number"
            min="1"
            step="any"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-sky-500"
            required
          />
        </div>

        <div className="md:col-span-4 flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Delegate INFC
          </button>
          <button
            type="button"
            onClick={handleUnstake}
            className="flex-1 px-4 py-2.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Undelegate (14 Hari)
          </button>
        </div>
      </form>

      {/* Tabel My Staking & Validator */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">My Staking &amp; 5 PQC Genesis Validator</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Validator</th>
                <th className="py-3 px-4 font-medium">PQC Shield</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">APY</th>
                <th className="py-3 px-4 font-medium text-right">Voting Power</th>
                <th className="py-3 px-4 font-medium text-right">My Staking</th>
                <th className="py-3 px-4 font-medium text-right">Live Reward</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.validators.map((v) => (
                <tr key={v.operatorAddress} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4">
                    <p className="font-medium">{v.moniker}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">
                      {v.operatorAddress}
                    </p>
                  </td>
                  <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                    {v.pqcAlgorithm}
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-semibold ${
                      v.status === 'BONDED' ? 'text-emerald-500' : 'text-red-500'
                    }`}
                  >
                    {v.status}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">{v.apy}%</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">
                    {v.votingPower.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-sky-500 font-semibold">
                    {v.stakedByUser.toLocaleString()} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-500 font-semibold">
                    {v.pendingReward.toFixed(4)} INFC
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Antrean Unbonding 14 Hari Simulasi */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">Antrean Unbonding 14 Hari (Simulasi)</h2>
        </div>
        {state.unbondingQueue.length === 0 ? (
          <p className="p-5 text-xs text-[var(--text-muted)]">
            Belum ada token INFC dalam masa unbonding.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)]">
            {state.unbondingQueue.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div>
                  <p className="font-medium">
                    {item.amount.toLocaleString()} INFC dari {item.validatorMoniker}
                  </p>
                  <p className="text-[var(--text-muted)]">{item.remainingLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => completeUnbonding(item.id)}
                  className="px-3.5 py-1.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-md transition-colors whitespace-nowrap"
                >
                  Simulasi Selesai 14 Hari
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
