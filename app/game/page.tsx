'use client';

import React from 'react';
import { Pickaxe, Zap } from 'lucide-react';
import { useDevnet } from '@/lib/devnet-store';

export default function InfinityGamePage() {
  const { state, activeWallet, mineGameClick, claimGameReward, refillGameEnergy } = useDevnet();
  const { game } = state;

  const leaderboard = [
    { name: 'QuantumMiner_ID', level: 18, clicks: 450, claimed: 450 },
    { name: 'KosasihValidator', level: 14, clicks: 350, claimed: 350 },
    { name: 'SentinelNode_01', level: 11, clicks: 270, claimed: 270 },
    {
      name: `${activeWallet.label} (Anda)`,
      level: game.level,
      clicks: game.clicksTotal,
      claimed: game.totalClaimedInfc,
    },
  ].sort((a, b) => b.clicks - a.clicks);

  const energyPct = Math.round((game.energy / game.maxEnergy) * 100);
  const rewardCyclePct = Math.round((game.clicksTowardsReward / 10) * 100);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Infinity GameFi · Click-to-Earn · +1 INFC Setiap Klik + Bonus 10 INFC / 10 Klik
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">Infinity Game Click-to-Earn</h1>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-mono tabular-nums">
          Saldo Wallet:{' '}
          <span className="font-semibold text-sky-500">
            {activeWallet.balance.toLocaleString()} INFC
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Level Miner</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-sky-500">
            Lv. {game.level}
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Total Klik: {game.clicksTotal.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Energy Mining</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold">
            {game.energy}/{game.maxEnergy}
          </p>
          <div className="mt-2 h-1.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${energyPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Reward Siap Diklaim</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-emerald-500">
            {game.pendingRewardInfc.toLocaleString()} INFC
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Progres Siklus: {game.clicksTowardsReward}/10 klik
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total Diklaim</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-amber-500">
            {game.totalClaimedInfc.toLocaleString()} INFC
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">Tersimpan di localStorage</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Mining Arena */}
        <section className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 flex flex-col items-center justify-center text-center space-y-6">
          <div className="space-y-1">
            <h2 className="text-base font-bold">Quantum Mining Core</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Klik tombol di bawah untuk langsung menambang +1 INFC ke saldo wallet Anda (plus bonus
              +10 INFC tiap 10 klik)
            </p>
          </div>

          <button
            type="button"
            onClick={mineGameClick}
            className="w-48 h-48 rounded-full bg-sky-500/15 hover:bg-sky-500/25 active:scale-95 border-2 border-sky-400 flex flex-col items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
          >
            <Pickaxe className="w-10 h-10 text-sky-400" />
            <span className="text-sm font-bold text-sky-400">Click to Earn +1 INFC</span>
            <span className="text-[11px] font-mono text-emerald-400">+1 INFC / Klik · -1 Energy</span>
          </button>

          <div className="w-full max-w-sm space-y-2">
            <div className="flex justify-between text-xs font-mono tabular-nums">
              <span className="text-[var(--text-muted)]">Progress ke +10 INFC</span>
              <span>{game.clicksTowardsReward} / 10 klik</span>
            </div>
            <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full bg-sky-500 transition-all"
                style={{ width: `${rewardCyclePct}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 w-full">
            <button
              type="button"
              disabled={game.pendingRewardInfc <= 0}
              onClick={claimGameReward}
              className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
            >
              Klaim Reward ({game.pendingRewardInfc} INFC)
            </button>
            <button
              type="button"
              onClick={refillGameEnergy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium bg-[var(--bg-subtle)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Isi Ulang Energy</span>
            </button>
          </div>
        </section>

        {/* Leaderboard */}
        <section className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
            <h2 className="text-sm font-semibold">Leaderboard Miner INFINITY CHAIN</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Rank</th>
                  <th className="py-3 px-4 font-medium">Pemain</th>
                  <th className="py-3 px-4 font-medium text-right">Level</th>
                  <th className="py-3 px-4 font-medium text-right">Klik</th>
                  <th className="py-3 px-4 font-medium text-right">INFC Diklaim</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {leaderboard.map((row, i) => (
                  <tr key={row.name} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="py-3 px-4 font-mono font-bold text-sky-500">#{i + 1}</td>
                    <td className="py-3 px-4 font-medium">{row.name}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right">Lv. {row.level}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right">
                      {row.clicks.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold text-emerald-500">
                      {row.claimed.toLocaleString()} INFC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
