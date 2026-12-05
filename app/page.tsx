'use client';

import React from 'react';
import Link from 'next/link';
import { CONSENSUS_NAME, MAX_SUPPLY } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';
import { PerformanceCharts, StakingDistributionChart } from '@/components/PerformanceCharts';

const CHAIN_MODULES = [
  { name: 'x/bank', desc: 'Token INFC · Supply 1M · Mint, Transfer, Burn, Balance' },
  { name: 'x/staking', desc: '5 PQC Validators · APY 15% · Unbonding 14 Hari' },
  { name: 'x/gov', desc: 'DAO Super Governance · Proposal #1 PASSED · #2 & #3 VOTING' },
  { name: 'x/quantum', desc: 'PQC Shield · SHA3-512 Digest per Tx & Visualisasi PQC' },
  { name: 'x/ai', desc: 'AI Super Command · AI Trading Bot · Health 98/100' },
  { name: 'x/ibc', desc: 'Super Bridge · ETH, SOL, BTC, BNB, Cosmos & Osmosis' },
  { name: 'x/nft', desc: 'NFT Marketplace & Infinity Metaverse 5x5 Land' },
  { name: 'x/evidence', desc: 'Slashing Simulasi · Validator Offline → JAILED (-10% VP)' },
];

export default function DashboardPage() {
  const { state, activeWallet, mintFaucet } = useDevnet();
  const bondedCount = state.validators.filter((v) => v.status === 'BONDED').length;

  const totalValidatorVp = state.validators.reduce((s, v) => s + v.votingPower, 0);
  const totalLaunchpadRaised = state.launchpadProjects.reduce((s, p) => s + p.raisedInfc, 0);
  const totalUserStaked = state.validators.reduce((s, v) => s + v.stakedByUser, 0);
  const dexPoolTvl = 4_850_000;
  const totalTvlInfc = Math.round(totalValidatorVp + totalLaunchpadRaised + dexPoolTvl);

  const topDelegators = [
    {
      rank: 1,
      name: 'KOSASIH Sovereign Vault',
      address: 'infc1kosasih_treasury',
      validator: 'KOSASIH Genesis',
      amount: 14_250_000,
    },
    {
      rank: 2,
      name: 'Sentinel Prime Ops',
      address: 'infc1sentinel_node_ops',
      validator: 'Sentinel Prime',
      amount: 6_840_000,
    },
    {
      rank: 3,
      name: 'Quantum Whale #01',
      address: 'infc1qwhale9x7k2m4p8a',
      validator: 'Quantum Guard',
      amount: 3_420_000,
    },
    {
      rank: 4,
      name: 'Cosmos Pioneer Fund',
      address: 'infc1pioneer3r8z1n5v2q',
      validator: 'Infinity Node',
      amount: 1_950_000,
    },
    {
      rank: 5,
      name: `${activeWallet.label} (Anda)`,
      address: activeWallet.address,
      validator: state.validators.find((v) => v.stakedByUser > 0)?.moniker ?? 'KOSASIH Genesis',
      amount: totalUserStaked,
    },
  ].sort((a, b) => b.amount - a.amount);

  const kosasihWallet = state.wallets.find((w) => w.address === 'infc1kosasih_treasury');
  const sentinelWallet = state.wallets.find((w) => w.address === 'infc1sentinel_node_ops');
  const alphaWallet = state.wallets.find((w) => w.address === 'infc1devnet_user_alpha');

  const topHolders = [
    {
      name: 'KOSASIH (Treasury Genesis)',
      address: kosasihWallet?.cosmosAddress ?? 'cosmos1kosasih_treasury',
      role: 'Founder & Sovereign Reserve',
      balance: kosasihWallet?.balance ?? 249_000_000,
      isFounder: true,
    },
    {
      name: 'Cosmos Ecosystem Liquidity Vault',
      address: 'cosmos1ecosys_liquidity_vault',
      role: 'DEX & IBC Pool Reserve',
      balance: 48_500_000,
      isFounder: false,
    },
    {
      name: 'Quantum Guard Sovereign Pool',
      address: 'cosmos1quantum_guard_pool',
      role: 'Validator Foundation',
      balance: 24_200_000,
      isFounder: false,
    },
    {
      name: 'Infinity Staking Reserve',
      address: 'cosmos1infinity_staking_pool',
      role: 'Staking Emissions',
      balance: 18_750_000,
      isFounder: false,
    },
    {
      name: 'CometBFT Institutional Node',
      address: 'cosmos1cometbft_inst_01',
      role: 'Institutional Validator',
      balance: 12_400_000,
      isFounder: false,
    },
    {
      name: 'AI Oracle Treasury',
      address: 'cosmos1ai_oracle_treasury',
      role: 'AI Trading & Research',
      balance: 7_850_000,
      isFounder: false,
    },
    {
      name: 'Metaverse Builders DAO',
      address: 'cosmos1metaverse_builders',
      role: 'Virtual World Fund',
      balance: 4_320_000,
      isFounder: false,
    },
    {
      name: 'Sentinel Node Ops',
      address: sentinelWallet?.cosmosAddress ?? 'cosmos1sentinel_node_ops',
      role: 'Validator Operations',
      balance: sentinelWallet?.balance ?? 1_500_000,
      isFounder: false,
    },
    {
      name: 'Quantum Whale #01',
      address: 'cosmos1qwhale9x7k2m4p8a',
      role: 'Genesis Whale',
      balance: 980_000,
      isFounder: false,
    },
    {
      name: alphaWallet?.label ?? 'Devnet User Alpha',
      address: alphaWallet?.cosmosAddress ?? 'cosmos1devnet_user_alpha',
      role: 'Primary Simulator Wallet',
      balance: alphaWallet?.balance ?? 125_000,
      isFounder: false,
    },
  ]
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 10);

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
            Dashboard INFINITY CHAIN v3.0 Final Boss
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => mintFaucet(10_000)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Mint Faucet +10,000 INFC
          </button>
          <Link
            href="/ai-bot"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            AI Trading Bot
          </Link>
          <Link
            href="/metaverse"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Metaverse 5x5
          </Link>
          <Link
            href="/dex"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            DEX Swap
          </Link>
          <Link
            href="/validators"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Validators ({bondedCount}/5)
          </Link>
        </div>
      </section>

      {/* 4 Widget Baru God Mode di Atas */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total Value Locked (TVL)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-sky-500">
            {totalTvlInfc.toLocaleString()} INFC
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Staking + DEX Liquidity + Launchpad
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total DEX Volume 24h</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-emerald-500">
            {state.dexVolume24hInfc.toLocaleString()} INFC
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {state.swapHistory.length} swap tercatat on-chain
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total User Aktif</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold">
            {state.activeUsersCount.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-emerald-500">
            Node &amp; Delegator Terhubung Live
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total NFT Terjual</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-amber-500">
            {state.nftSalesCount.toLocaleString()}
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Volume NFT: {state.nftVolumeInfc.toLocaleString()} INFC
          </p>
        </div>
      </section>

      {/* 4 Kartu Utama Layer-1 */}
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
            className={`mt-1 text-xs font-mono tabular-nums ${
              bondedCount === state.validators.length ? 'text-emerald-500' : 'text-amber-500'
            }`}
          >
            VP: {totalValidatorVp.toLocaleString()} INFC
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
              Burn: {state.burnedSupply.toLocaleString()} INFC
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

      {/* Leaderboard Global: Top 10 Holder INFC */}
      <section className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold">Leaderboard Global — Top 10 Holder INFC</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Peringkat pemegang INFC terbesar di Layer-1 {state.chainId} (Rank #1 KOSASIH)
            </p>
          </div>
          <Link href="/transfer" className="text-xs font-medium text-sky-500 hover:underline whitespace-nowrap">
            Transfer / Faucet INFC
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Rank</th>
                <th className="py-3 px-4 font-medium">Holder</th>
                <th className="py-3 px-4 font-medium">Alamat Cosmos</th>
                <th className="py-3 px-4 font-medium">Kategori</th>
                <th className="py-3 px-4 font-medium text-right">% Supply</th>
                <th className="py-3 px-4 font-medium text-right">Saldo INFC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {topHolders.map((h, idx) => {
                const sharePct = ((h.balance / MAX_SUPPLY) * 100).toFixed(2);
                return (
                  <tr
                    key={h.address}
                    className={
                      h.isFounder
                        ? 'bg-sky-500/10 hover:bg-sky-500/15'
                        : 'hover:bg-[var(--bg-subtle)]/40'
                    }
                  >
                    <td className="py-3 px-4 font-mono font-bold text-sky-500">#{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold">{h.name}</td>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{h.address}</td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">{h.role}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-[var(--text-muted)]">
                      {sharePct}%
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-bold text-emerald-500">
                      {h.balance.toLocaleString()} INFC
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Leaderboard Top 5 Delegator */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold">Leaderboard Top 5 Delegator</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Peringkat delegasi INFC terbesar pada 5 Genesis Validator
            </p>
          </div>
          <Link href="/staking" className="text-xs font-medium text-sky-500 hover:underline whitespace-nowrap">
            Tambah Delegasi
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Peringkat</th>
                <th className="py-3 px-4 font-medium">Delegator</th>
                <th className="py-3 px-4 font-medium">Alamat</th>
                <th className="py-3 px-4 font-medium">Validator Utama</th>
                <th className="py-3 px-4 font-medium text-right">Total Stake</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {topDelegators.map((del, idx) => (
                <tr key={del.address + del.name} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4 font-mono font-bold text-sky-500">#{idx + 1}</td>
                  <td className="py-3 px-4 font-medium">{del.name}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{del.address}</td>
                  <td className="py-3 px-4">{del.validator}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold text-emerald-500">
                    {del.amount.toLocaleString()} INFC
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Aktivitas Terakhir Live */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold">Aktivitas Terakhir Live (INFC)</h2>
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
              {state.txs.slice(0, 10).map((tx) => (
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
