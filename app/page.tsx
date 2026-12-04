'use client';

import React from 'react';
import Link from 'next/link';
import { CONSENSUS_NAME, MAX_SUPPLY } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';
import { PerformanceCharts, StakingDistributionChart } from '@/components/PerformanceCharts';

const CHAIN_MODULES = [
  { name: 'x/bank', desc: 'Token INFC · Supply 1M · Mint, Transfer, Burn, Balance' },
  { name: 'x/staking', desc: '5 PQC Validators · APY 15% · Unbonding 14 Hari' },
  { name: 'x/gov', desc: 'Deposit 1,000 INFC · Quorum 40% · Yes/No/Abstain/Veto' },
  { name: 'x/quantum', desc: 'PQC Shield · SHA3-512 Digest per Tx & Visualisasi PQC' },
  { name: 'x/ai', desc: 'AI Oracle · Prediksi Fee & TPS, Anomali (0–100), Gas' },
  { name: 'x/ibc', desc: 'Bridge ke Cosmos Hub, Osmosis, INFINITY NET' },
  { name: 'x/nft', desc: 'Mint NFT Infinity, Galeri, Transfer & Marketplace' },
  { name: 'x/evidence', desc: 'Slashing Simulasi · Validator Offline → JAILED (-10% VP)' },
];

export default function DashboardPage() {
  const { state, activeWallet, mintFaucet } = useDevnet();
  const bondedCount = state.validators.filter((v) => v.status === 'BONDED').length;

  return (
    <div className="space-y-8">
      {/* Intro & Primary Actions */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Layer-1 <span className="font-mono text-sky-500">{state.chainId}</span> · {CONSENSUS_NAME} · Wallet:{' '}
            <span className="font-medium text-[var(--text-primary)]">{activeWallet.label}</span> (
            <span className="font-mono tabular-nums">
              {activeWallet.balance.toLocaleString()} INFC
            </span>
            )
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
            INFINITY CHAIN Layer-1 Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => mintFaucet(10_000)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Mint Faucet +10,000 INFC
          </button>
          <Link
            href="/transfer"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Kirim INFC
          </Link>
          <Link
            href="/validators"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Validators ({bondedCount}/5)
          </Link>
        </div>
      </section>

      {/* 4 Kartu Utama */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Block Height</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            #{state.blockHeight.toLocaleString()}
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Block Time 3s · Finality {state.finalityMs} ms (&lt;1s)
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Throughput Live (TPS)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-sky-500">
            {state.tps.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-emerald-500">CometBFT + PQC Simulation</p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Genesis Validators</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            {bondedCount}/{state.validators.length}
          </p>
          <p
            className={`mt-1 text-xs ${
              bondedCount === state.validators.length ? 'text-emerald-500' : 'text-amber-500'
            }`}
          >
            {bondedCount === state.validators.length
              ? 'Semua PQC Validator BONDED'
              : `${state.validators.length - bondedCount} Validator JAILED`}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total Supply &amp; Burn INFC</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            {MAX_SUPPLY.toLocaleString()} INFC
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Beredar: {state.circulatingSupply.toLocaleString()} ·{' '}
            <span className="text-amber-500 font-semibold">
              Total Burn: {state.burnedSupply.toLocaleString()} INFC
            </span>
          </p>
        </div>
      </section>

      {/* Grafik TPS & Latensi */}
      <PerformanceCharts blocks={state.blocks} />

      {/* Grafik Staking + Status 8 Modul Chain */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6">
          <StakingDistributionChart validators={state.validators} />
        </div>

        <section className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Status 8 Modul Layer-1 (x/...)</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Seluruh modul Cosmos SDK aktif dalam simulasi infinity-chain-1
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-500">8/8 ACTIVE</span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {CHAIN_MODULES.map((mod) => (
              <div key={mod.name} className="py-2 flex items-center justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-sky-500">{mod.name}</span>
                  <span className="mx-2 text-[var(--text-muted)]">·</span>
                  <span className="text-[var(--text-secondary)]">{mod.desc}</span>
                </div>
                <span className="font-mono font-semibold text-emerald-500 shrink-0">ACTIVE</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Feed Aktivitas Terakhir */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold">Feed Aktivitas Terakhir (INFC)</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Setiap transaksi memiliki Tx Hash, Block Number, Timestamp, Fee, dan Digest SHA3-512
            </p>
          </div>
          <Link href="/explorer" className="text-xs font-medium text-sky-500 hover:underline whitespace-nowrap">
            Buka Explorer
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Tx Hash</th>
                <th className="py-3 px-4 font-medium">Tipe</th>
                <th className="py-3 px-4 font-medium">Dari → Ke</th>
                <th className="py-3 px-4 font-medium text-right">Jumlah</th>
                <th className="py-3 px-4 font-medium text-right">Fee</th>
                <th className="py-3 px-4 font-medium">SHA3-512 Digest</th>
                <th className="py-3 px-4 font-medium text-right">Block</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.txs.slice(0, 8).map((tx) => (
                <tr key={tx.txHash} className="hover:bg-[var(--bg-subtle)]/50">
                  <td className="py-3 px-4 font-mono whitespace-nowrap">
                    {tx.txHash.slice(0, 14)}...
                  </td>
                  <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">{tx.type}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)] max-w-[240px] truncate">
                    {tx.from} → {tx.to}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                    {tx.amount.toLocaleString()} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-[var(--text-muted)] whitespace-nowrap">
                    {tx.fee} INFC
                  </td>
                  <td className="py-3 px-4 font-mono text-emerald-500 whitespace-nowrap">
                    PQC-Sim · {tx.sha3512Digest.slice(0, 12)}...
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                    #{tx.blockNumber}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
