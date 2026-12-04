'use client';

import React, { useEffect, useState } from 'react';
import { useDevnet } from '@/lib/devnet-store';

function formatCountdown(endsAtIso: string, nowMs: number): string {
  const diff = Math.max(0, new Date(endsAtIso).getTime() - nowMs);
  if (diff === 0) return 'Sale Selesai';
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  const secs = Math.floor((diff % 60_000) / 1000);
  return `${days}h ${String(hours).padStart(2, '0')}j ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}d`;
}

export default function LaunchpadPage() {
  const {
    state,
    activeWallet,
    investLaunchpad,
    completeLaunchpadProject,
    claimLaunchpadTokens,
  } = useDevnet();
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const launchpadTxs = state.txs.filter(
    (t) => t.type === 'LAUNCHPAD_INVEST' || t.type === 'LAUNCHPAD_CLAIM'
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            LAUNCHPAD INFINITY · Investasi Token Ekosistem dengan INFC · Claim Token Setelah Selesai
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Launchpad Infinity ({state.launchpadProjects.length} Project)
          </h1>
        </div>
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-mono tabular-nums">
          Saldo Tersedia:{' '}
          <span className="font-semibold text-sky-500">
            {activeWallet.balance.toLocaleString()} INFC
          </span>
        </div>
      </div>

      {/* Grid 3 Project Launchpad */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {state.launchpadProjects.map((proj) => {
          const pct = Math.min(100, Math.round((proj.raisedInfc / proj.targetInfc) * 100));
          const val = amounts[proj.id] ?? '1000';
          const isCompleted =
            proj.status === 'COMPLETED' || new Date(proj.endsAt).getTime() <= nowMs;

          return (
            <article
              key={proj.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-center text-2xl shrink-0">
                      <span role="img" aria-label={proj.name}>
                        {proj.logo}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-sky-500">
                        ${proj.ticker} · {proj.category}
                      </p>
                      <h2 className="text-base font-bold">{proj.name}</h2>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold ${
                      isCompleted ? 'text-emerald-500' : 'text-amber-500'
                    }`}
                  >
                    {isCompleted ? 'COMPLETED' : 'LIVE'}
                  </span>
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {proj.description}
                </p>

                {/* Progress Bar Funding */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono tabular-nums">
                    <span className="text-[var(--text-muted)]">Terjual</span>
                    <span className="font-semibold text-sky-500">{pct}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-sky-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
                    <span>{proj.raisedInfc.toLocaleString()} INFC</span>
                    <span>Target: {proj.targetInfc.toLocaleString()} INFC</span>
                  </div>
                </div>

                {/* Countdown & Kontribusi */}
                <dl className="grid grid-cols-2 gap-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 text-xs">
                  <div>
                    <dt className="text-[var(--text-muted)]">Countdown</dt>
                    <dd className="mt-0.5 font-mono tabular-nums font-semibold text-sky-500">
                      {isCompleted ? 'Sale Selesai' : formatCountdown(proj.endsAt, nowMs)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[var(--text-muted)]">Investasi Anda</dt>
                    <dd className="mt-0.5 font-mono tabular-nums font-semibold text-emerald-500">
                      {proj.investedByUser.toLocaleString()} INFC
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    investLaunchpad(proj.id, Number(val) || 0);
                  }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>Minimal Investasi</span>
                    <span className="font-mono tabular-nums">{proj.minInvestInfc} INFC</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={proj.minInvestInfc}
                      step="any"
                      value={val}
                      onChange={(e) =>
                        setAmounts((prev) => ({ ...prev, [proj.id]: e.target.value }))
                      }
                      className="w-28 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono tabular-nums focus:outline-none focus:border-sky-500"
                      aria-label={`Jumlah investasi INFC untuk ${proj.name}`}
                      required
                    />
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Invest INFC
                    </button>
                  </div>
                </form>

                <div className="flex items-center gap-2">
                  {!isCompleted && (
                    <button
                      type="button"
                      onClick={() => completeLaunchpadProject(proj.id)}
                      className="px-3 py-2 text-[11px] font-medium bg-[var(--bg-subtle)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
                    >
                      Simulasi Selesai
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!isCompleted || proj.investedByUser <= 0 || proj.claimedByUser}
                    onClick={() => claimLaunchpadTokens(proj.id)}
                    className="flex-1 px-3 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {proj.claimedByUser
                      ? `Sudah Claim ($${proj.ticker})`
                      : `Claim Token ($${proj.ticker})`}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Riwayat Launchpad */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">
            Riwayat Investasi &amp; Claim Launchpad ({launchpadTxs.length})
          </h2>
        </div>
        {launchpadTxs.length === 0 ? (
          <p className="p-5 text-xs text-[var(--text-muted)]">
            Belum ada transaksi Launchpad baru pada sesi ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Tx Hash</th>
                  <th className="py-3 px-4 font-medium">Tipe</th>
                  <th className="py-3 px-4 font-medium">Keterangan</th>
                  <th className="py-3 px-4 font-medium text-right">Jumlah</th>
                  <th className="py-3 px-4 font-medium text-right">Block</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {launchpadTxs.map((tx) => (
                  <tr key={tx.txHash} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                      {tx.txHash.slice(0, 14)}...
                    </td>
                    <td className="py-3 px-4 font-mono whitespace-nowrap">{tx.type}</td>
                    <td className="py-3 px-4">{tx.memo}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-500 font-semibold whitespace-nowrap">
                      {tx.amount.toLocaleString()} INFC
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                      #{tx.blockNumber}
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
