'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MAX_SUPPLY, useDevnet } from '@/lib/devnet-store';
import { PerformanceCharts } from '@/components/PerformanceCharts';

export default function DashboardPage() {
  const { state, activeWallet, mintFaucet } = useDevnet();
  const [faucetFeedback, setFaucetFeedback] = useState<string | null>(null);

  const bondedValidators = state.validators.filter((v) => v.status === 'BONDED').length;
  const totalStaked = state.validators.reduce((sum, v) => sum + v.stakedByUser, 0);
  const totalPendingReward = state.validators.reduce((sum, v) => sum + v.pendingReward, 0);

  const handleMintFaucet = () => {
    const res = mintFaucet(10_000);
    setFaucetFeedback(res.message);
  };

  return (
    <div className="space-y-8">
      {/* Header Summary */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">
            Chain ID: <span className="font-mono text-slate-200">{state.chainId}</span> ·
            Total Supply Cap:{' '}
            <span className="font-mono tabular-nums text-slate-200">
              {MAX_SUPPLY.toLocaleString()} INFT
            </span>
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
            Ringkasan Status Jaringan Devnet
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleMintFaucet}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Mint +10,000 INFT (Faucet)
          </button>
          <Link
            href="/transfer"
            className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Kirim INFT
          </Link>
        </div>
      </section>

      {faucetFeedback && (
        <div className="px-4 py-3 rounded-lg border border-sky-500/30 bg-sky-500/10 text-xs text-sky-200">
          {faucetFeedback}
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400">Block Height</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-slate-50">
            #{state.blockHeight.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Block time ~{state.blockTimeMs} ms
          </p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400">Validators Aktif</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-slate-50">
            {bondedValidators} / {state.validators.length}
          </p>
          <p className="mt-1 text-xs text-emerald-400">Status: Nominal (BONDED)</p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400">Throughput Jaringan (TPS)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-sky-400">
            {state.tps.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">Parallel lane simulation</p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400">Saldo INFT ({activeWallet.label})</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-slate-50">
            {activeWallet.balance.toLocaleString()} <span className="text-sm text-sky-400">INFT</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
            Staked: {totalStaked.toLocaleString()} · Reward: {totalPendingReward.toFixed(2)} INFT
          </p>
        </div>
      </section>

      {/* 3 Custom Cosmos Modules */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs font-mono text-sky-400">x/infinity</p>
          <h3 className="mt-1 text-base font-semibold text-slate-100">Modul Token INFT</h3>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Mengelola suplai maksimal 1.000.000.000 INFT dengan fungsi mint, transfer, dan
            pelacakan saldo terdesentralisasi in-memory.
          </p>
          <p className="mt-3 text-xs font-mono tabular-nums text-slate-300">
            Circulating: {state.circulatingSupply.toLocaleString()} INFT
          </p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs font-mono text-sky-400">x/ai</p>
          <h3 className="mt-1 text-base font-semibold text-slate-100">AI Oracle &amp; Anomaly</h3>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Menghitung estimasi biaya transaksi dinamis (`predict_fee`) dan mendeteksi lonjakan
            perilaku mencurigakan (`detect_anomaly`).
          </p>
          <p className="mt-3 text-xs font-mono tabular-nums text-slate-300">
            Log Terpantau: {state.anomalyLogs.length} event
          </p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs font-mono text-amber-400">x/quantum</p>
          <h3 className="mt-1 text-base font-semibold text-slate-100">Simulasi SHA3-512 PQC</h3>
          <p className="mt-2 text-xs text-slate-400 leading-relaxed">
            Simulasi integritas digest (`hash_pqc`, `verify_pqc`) berbasis SHA3-512. Bukan PQC asli
            untuk keperluan edukasi &amp; devnet.
          </p>
          <p className="mt-3 text-xs font-mono text-slate-300">
            Algoritma: SHA3-512 (Simulasi)
          </p>
        </div>
      </section>

      {/* Charts */}
      <PerformanceCharts data={state.performanceHistory} />

      {/* Recent Transactions */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Aktivitas Transaksi Terbaru</h3>
            <p className="text-xs text-slate-400">Tercatat di localStorage devnet</p>
          </div>
          <Link
            href="/transfer"
            className="text-xs font-medium text-sky-400 hover:text-sky-300 whitespace-nowrap"
          >
            Buat Transfer Baru
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 font-medium">Tx ID</th>
                <th className="py-3 px-4 font-medium">Tipe</th>
                <th className="py-3 px-4 font-medium">Pengirim / Penerima</th>
                <th className="py-3 px-4 font-medium text-right">Jumlah</th>
                <th className="py-3 px-4 font-medium">Digest SHA3-512 (Sim)</th>
                <th className="py-3 px-4 font-medium text-right">Blok</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.txs.slice(0, 6).map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-mono text-slate-200 whitespace-nowrap">{tx.id}</td>
                  <td className="py-3 px-4 font-mono text-sky-400 whitespace-nowrap">{tx.type}</td>
                  <td className="py-3 px-4 font-mono text-slate-400 max-w-[260px] truncate">
                    {tx.from} → {tx.to}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-100 whitespace-nowrap">
                    {tx.amount.toLocaleString()} INFT
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                    {tx.pqcDigest.slice(0, 16)}...
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-400 whitespace-nowrap">
                    #{tx.height}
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
