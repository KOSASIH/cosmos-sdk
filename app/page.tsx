'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Flame, Megaphone, ShieldCheck, UserCheck, X } from 'lucide-react';
import { CONSENSUS_NAME, MAX_SUPPLY, formatInfc } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';
import {
  BurnEngineChart,
  PerformanceCharts,
  StakingDistributionChart,
} from '@/components/PerformanceCharts';

const CHAIN_MODULES = [
  { name: 'x/bank', desc: 'Token INFC · Supply 1M · Mint, Transfer, Burn Engine' },
  { name: 'x/staking', desc: '5 PQC Validators · APY 15% · Unbonding 14 Hari' },
  { name: 'x/gov', desc: 'DAO Super Governance · Proposal #1 PASSED · #2 & #3 VOTING' },
  { name: 'x/quantum', desc: 'PQC Shield · SHA3-512 Digest per Tx & Visualisasi PQC' },
  { name: 'x/ai', desc: 'AI Super Command · AI Trading Bot · Health 98/100' },
  { name: 'x/ibc', desc: 'Real Bridge · INFC ↔ USDT, ETH, SOL, BTC, Cosmos & IBC' },
  { name: 'x/nft', desc: 'NFT Marketplace & Infinity Metaverse 5x5 Land' },
  { name: 'x/evidence', desc: 'Slashing Simulasi · Validator Offline → JAILED (-10% VP)' },
];

interface HolderItem {
  name: string;
  handle: string;
  address: string;
  infcAddress: string;
  role: string;
  balance: number;
  devnetBalance?: number;
  validatorMoniker?: string;
  isFounder: boolean;
}

export default function DashboardPage() {
  const { state, activeWallet, mintFaucet, burnInfc } = useDevnet();
  const [selectedHolderRank, setSelectedHolderRank] = useState<{
    holder: HolderItem;
    rank: number;
  } | null>(null);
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

  const topHolders: HolderItem[] = [
    {
      name: '@KOSASIH (Treasury Genesis)',
      handle: '@KOSASIH',
      address: kosasihWallet?.cosmosAddress ?? 'cosmos1kosasih_treasury',
      infcAddress: 'infc1kosasih_treasury',
      role: 'Founder & Sovereign Reserve',
      balance: kosasihWallet?.balance ?? 249_000_000,
      devnetBalance: alphaWallet?.balance ?? 125_000,
      validatorMoniker: 'KOSASIH Genesis',
      isFounder: true,
    },
    {
      name: 'Cosmos Ecosystem Liquidity Vault',
      handle: '@CosmosLiquidity',
      address: 'cosmos1ecosys_liquidity_vault',
      infcAddress: 'infc1ecosys_liquidity_vault',
      role: 'DEX & IBC Pool Reserve',
      balance: 48_500_000,
      validatorMoniker: 'Cosmos Pioneer',
      isFounder: false,
    },
    {
      name: 'Quantum Guard Sovereign Pool',
      handle: '@QuantumGuard',
      address: 'cosmos1quantum_guard_pool',
      infcAddress: 'infc1quantum_guard_pool',
      role: 'Validator Foundation',
      balance: 24_200_000,
      validatorMoniker: 'Quantum Guard',
      isFounder: false,
    },
    {
      name: 'Infinity Staking Reserve',
      handle: '@InfinityStaking',
      address: 'cosmos1infinity_staking_pool',
      infcAddress: 'infc1infinity_staking_pool',
      role: 'Staking Emissions',
      balance: 18_750_000,
      validatorMoniker: 'Infinity Node',
      isFounder: false,
    },
    {
      name: 'CometBFT Institutional Node',
      handle: '@CometBFT_Inst',
      address: 'cosmos1cometbft_inst_01',
      infcAddress: 'infc1cometbft_inst_01',
      role: 'Institutional Validator',
      balance: 12_400_000,
      validatorMoniker: 'Sentinel Prime',
      isFounder: false,
    },
    {
      name: 'AI Oracle Treasury',
      handle: '@AIOracle',
      address: 'cosmos1ai_oracle_treasury',
      infcAddress: 'infc1ai_oracle_treasury',
      role: 'AI Trading & Research',
      balance: 7_850_000,
      isFounder: false,
    },
    {
      name: 'Metaverse Builders DAO',
      handle: '@MetaverseDAO',
      address: 'cosmos1metaverse_builders',
      infcAddress: 'infc1metaverse_builders',
      role: 'Virtual World Fund',
      balance: 4_320_000,
      isFounder: false,
    },
    {
      name: 'Sentinel Node Ops',
      handle: '@SentinelOps',
      address: sentinelWallet?.cosmosAddress ?? 'cosmos1sentinel_node_ops',
      infcAddress: 'infc1sentinel_node_ops',
      role: 'Validator Operations',
      balance: sentinelWallet?.balance ?? 1_500_000,
      validatorMoniker: 'Sentinel Prime',
      isFounder: false,
    },
    {
      name: 'Quantum Whale #01',
      handle: '@QuantumWhale01',
      address: 'cosmos1qwhale9x7k2m4p8a',
      infcAddress: 'infc1qwhale9x7k2m4p8a',
      role: 'Genesis Whale',
      balance: 980_000,
      isFounder: false,
    },
    {
      name: alphaWallet?.label ?? 'Devnet User Alpha',
      handle: '@DevnetAlpha',
      address: alphaWallet?.cosmosAddress ?? 'cosmos1devnet_user_alpha',
      infcAddress: 'infc1devnet_user_alpha',
      role: 'Primary Simulator Wallet',
      balance: alphaWallet?.balance ?? 125_000,
      validatorMoniker: 'KOSASIH Genesis',
      isFounder: false,
    },
  ]
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 10);

  const supplyAfterBurn = Math.max(0, Number((MAX_SUPPLY - state.burnedSupply).toFixed(4)));
  const sortedValidators = [...state.validators].sort((a, b) => b.votingPower - a.votingPower);

  const latestAnnouncement = state.announcements[0] ?? null;

  return (
    <div className="space-y-8">
      {/* Pengumuman Resmi Chain */}
      {latestAnnouncement && (
        <section className="rounded-xl border border-sky-500/40 bg-sky-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs">
          <div className="flex items-start gap-2.5 min-w-0">
            <Megaphone className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-semibold text-sky-300">{latestAnnouncement.title}</p>
              <p className="text-[var(--text-secondary)]">{latestAnnouncement.body}</p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-[var(--text-muted)] shrink-0">
            {latestAnnouncement.author} · {new Date(latestAnnouncement.timestamp).toLocaleDateString('id-ID')}
          </span>
        </section>
      )}

      {/* Intro & Primary Actions */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Link
              href="/mainnet"
              className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-[11px] font-mono font-semibold hover:bg-emerald-500/25 transition-colors"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              MAINNET PREPARATION - GENESIS SOON
            </Link>
            <span className="text-[11px] font-mono text-sky-400">
              98% READY · 7D COUNTDOWN
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Layer-1 <span className="font-mono text-sky-500">{state.chainId}</span> · {CONSENSUS_NAME} · Wallet:{' '}
            <span className="font-medium text-[var(--text-primary)]">{activeWallet.label}</span> (
            <span className="font-mono tabular-nums">
              {activeWallet.balance.toLocaleString()} INFC
            </span>
            )
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
            Dashboard INFINITY CHAIN v4.0 · INFC Standalone
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/mainnet"
            className="px-4 py-2 text-xs font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Mainnet Genesis - LIVE
          </Link>
          <button
            type="button"
            onClick={() => mintFaucet(10_000)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Mint Faucet +10,000 INFC
          </button>
          <Link
            href="/whitepaper"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Whitepaper v3.3
          </Link>
          <Link
            href="/profile"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-sky-500/40 text-sky-400 rounded-lg transition-colors whitespace-nowrap"
          >
            My Profile - KOSASIH
          </Link>
          <Link
            href="/dex"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            DEX Swap
          </Link>
          <Link
            href="/wallet/backup"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-emerald-500/40 text-emerald-400 rounded-lg transition-colors whitespace-nowrap"
          >
            Backup &amp; Freeze
          </Link>
          <Link
            href="/validator"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Konsensus ({bondedCount}/5)
          </Link>
          <Link
            href="/security-log"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Security Log
          </Link>
          <Link
            href="/admin"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-amber-500/40 text-amber-400 rounded-lg transition-colors whitespace-nowrap"
          >
            Admin Founder
          </Link>
          <Link
            href="/audit-chain"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Audit 10 Domain
          </Link>
        </div>
      </section>

      {/* Top Balances Wallet Aktif: INFC (WORLD + CHAIN), USDT, ETH, SOL, BTC */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-4 col-span-2 sm:col-span-1">
          <p className="text-[11px] text-[var(--text-muted)]">INFINITY CHAIN (INFC)</p>
          <p className="mt-1 text-lg font-mono tabular-nums font-bold text-sky-500">
            {formatInfc(activeWallet.balance)} INFC
          </p>
          <p className="mt-1 text-[10px] font-mono tabular-nums text-[var(--text-muted)]">
            WORLD: {formatInfc(activeWallet.balanceWorld)} · CHAIN: {formatInfc(activeWallet.balanceChain)}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] text-[var(--text-muted)]">USDT (Tether)</p>
          <p className="mt-1 text-lg font-mono tabular-nums font-bold text-emerald-500">
            {activeWallet.usdtBalance.toLocaleString()} USDT
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] text-[var(--text-muted)]">ETH (Ethereum)</p>
          <p className="mt-1 text-lg font-mono tabular-nums font-bold">
            {activeWallet.ethBalance.toLocaleString()} ETH
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Solana (SOL)</p>
          <p className="mt-1 text-lg font-mono tabular-nums font-bold text-indigo-400">
            {activeWallet.solBalance.toLocaleString()} SOL
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] text-[var(--text-muted)]">Bitcoin (BTC)</p>
          <p className="mt-1 text-lg font-mono tabular-nums font-bold text-amber-400">
            {activeWallet.btcBalance.toLocaleString()} BTC
          </p>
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
          <p className="mt-1 text-[11px] font-mono tabular-nums text-emerald-400">
            Testnet Block #{state.blockHeight.toLocaleString()} -&gt; Mainnet Block #1 Soon
          </p>
          <p className="mt-0.5 text-xs font-mono tabular-nums text-[var(--text-muted)]">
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

        <div className="rounded-xl border border-amber-500/30 bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[var(--text-muted)]">Supply after burn &amp; Burn Engine</p>
            <button
              type="button"
              onClick={() => burnInfc(100)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-amber-950 bg-amber-400 hover:bg-amber-300 rounded-md transition-colors"
            >
              <Flame className="w-3 h-3" />
              Burn Now
            </button>
          </div>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            {supplyAfterBurn.toLocaleString()} INFC
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            <span className="text-amber-500 font-semibold">
              Total Burned: {state.burnedSupply.toLocaleString()} INFC
            </span>{' '}
            · Genesis {MAX_SUPPLY.toLocaleString()}
          </p>
        </div>
      </section>

      {/* Burn Engine & Deflation Chart */}
      <BurnEngineChart
        burnHistory={state.burnHistory}
        totalBurned={state.burnedSupply}
        maxSupply={MAX_SUPPLY}
        onBurnNow={() => burnInfc(100)}
      />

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

      {/* Leaderboard Global: Top 10 Holder INFC (Clickable Profile) */}
      <section className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold">Leaderboard Global — Top 10 Holder INFC</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Klik salah satu holder (misal @KOSASIH Rank #1) untuk melihat Profil On-Chain lengkap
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
                    onClick={() => setSelectedHolderRank({ holder: h, rank: idx + 1 })}
                    className={`cursor-pointer transition-colors ${
                      h.isFounder
                        ? 'bg-sky-500/10 hover:bg-sky-500/20'
                        : 'hover:bg-[var(--bg-subtle)]/60'
                    }`}
                  >
                    <td className="py-3 px-4 font-mono font-bold text-sky-500">#{idx + 1}</td>
                    <td className="py-3 px-4 font-semibold">
                      <span>{h.name}</span>
                      <span className="ml-2 text-[10px] font-mono text-sky-400 underline">
                        Profil
                      </span>
                    </td>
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

      {/* Modal Profil Holder (Top 10 Leaderboard) */}
      {selectedHolderRank && (() => {
        const { holder, rank } = selectedHolderRank;
        const holderTxs = state.txs.filter(
          (t) =>
            t.from.includes(holder.infcAddress) ||
            t.to.includes(holder.infcAddress) ||
            (holder.isFounder && t.from.includes('infc1devnet_user_alpha'))
        );
        const ownedNfts = state.nft.filter(
          (n) =>
            n.owner === holder.infcAddress ||
            (holder.isFounder && n.owner === 'infc1devnet_user_alpha')
        );
        const ownedLands = state.metaverseLands.filter(
          (l) => l.ownerAddress === holder.infcAddress
        );
        const valIdx = holder.validatorMoniker
          ? sortedValidators.findIndex((v) => v.moniker === holder.validatorMoniker)
          : -1;
        const valRankLabel =
          valIdx >= 0
            ? `Rank #${valIdx + 1} (${sortedValidators[valIdx].moniker})`
            : 'Delegator / Non-Validator';

        return (
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Profil ${holder.handle}`}
          >
            <div
              className="fixed inset-0 bg-black/75"
              onClick={() => setSelectedHolderRank(null)}
              aria-hidden="true"
            />
            <div className="relative z-10 w-full max-w-lg rounded-2xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-500/40 flex items-center justify-center text-sky-400">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-mono text-sky-500">
                      GLOBAL LEADERBOARD RANK #{rank} · {holder.handle}
                    </p>
                    <h3 className="text-base font-bold">{holder.name}</h3>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">
                      {holder.address}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedHolderRank(null)}
                  className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                  aria-label="Tutup profil holder"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
                  <p className="text-[var(--text-muted)]">
                    {holder.isFounder ? 'Balance (Devnet / Treasury)' : 'Balance INFC'}
                  </p>
                  <p className="mt-1 text-base font-mono tabular-nums font-bold text-emerald-500">
                    {holder.isFounder
                      ? `${(holder.devnetBalance ?? 125_000).toLocaleString()} INFC`
                      : `${holder.balance.toLocaleString()} INFC`}
                  </p>
                  {holder.isFounder && (
                    <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">
                      Treasury: {holder.balance.toLocaleString()} INFC
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
                  <p className="text-[var(--text-muted)]">Total Tx (On-Chain)</p>
                  <p className="mt-1 text-base font-mono tabular-nums font-bold text-sky-500">
                    {holderTxs.length} Transaksi
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    SHA3-512 PQC Verified
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
                  <p className="text-[var(--text-muted)]">Validator Rank</p>
                  <p className="mt-1 text-sm font-mono font-bold text-amber-400">
                    {valRankLabel}
                  </p>
                </div>

                <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
                  <p className="text-[var(--text-muted)]">NFT Owned &amp; Metaverse</p>
                  <p className="mt-1 text-base font-mono tabular-nums font-bold">
                    {ownedNfts.length} NFT · {ownedLands.length} Land
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Koleksi NFT Dimiliki ({ownedNfts.length})
                  </span>
                    <Link
                      href="/nft"
                      onClick={() => setSelectedHolderRank(null)}
                      className="text-sky-500 hover:underline"
                    >
                      Buka NFT Marketplace →
                    </Link>
                  </div>
                {ownedNfts.length === 0 ? (
                  <p className="text-[var(--text-muted)]">Belum memiliki NFT di wallet ini.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {ownedNfts.map((nft) => (
                      <div
                        key={nft.tokenId}
                        className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
                      >
                        <span className="truncate">
                          {nft.emoji} {nft.name}
                        </span>
                        <span className="font-mono text-[10px] text-sky-400 shrink-0">
                          {nft.rarity}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {holder.isFounder && (
                <div className="flex justify-end">
                  <Link
                    href="/profile"
                    onClick={() => setSelectedHolderRank(null)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
                  >
                    Buka My Profile &amp; Validator ID Card →
                  </Link>
                </div>
              )}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
