'use client';

import React, { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Layers } from 'lucide-react';
import { formatInfc, roundInfc } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

interface EndpointMeta {
  id: string;
  label: string;
  symbol: string;
  channel: string;
  etaSec: number;
  feeInfc: number;
  rateFromInfc: number;
}

const BRIDGE_ENDPOINTS: EndpointMeta[] = [
  {
    id: 'INFC',
    label: 'INFINITY CHAIN (INFC)',
    symbol: 'INFC',
    channel: 'infinity-chain-1 · Native L1',
    etaSec: 3,
    feeInfc: 0,
    rateFromInfc: 1,
  },
  {
    id: 'USDT (Tether)',
    label: 'USDT (Tether)',
    symbol: 'USDT',
    channel: 'usdt-omnichain · ERC20/TRC20 Pool',
    etaSec: 6,
    feeInfc: 0.8,
    rateFromInfc: 1.342,
  },
  {
    id: 'ETH (Ethereum)',
    label: 'ETH (Ethereum)',
    symbol: 'ETH',
    channel: 'bridge-evm-1 · ZK Light Client',
    etaSec: 12,
    feeInfc: 1.5,
    rateFromInfc: 0.00045,
  },
  {
    id: 'Solana',
    label: 'Solana (SOL)',
    symbol: 'SOL',
    channel: 'bridge-svm-2 · Wormhole Sim',
    etaSec: 5,
    feeInfc: 0.45,
    rateFromInfc: 0.0085,
  },
  {
    id: 'Bitcoin',
    label: 'Bitcoin (BTC)',
    symbol: 'BTC',
    channel: 'bridge-btc-3 · Taproot Relay',
    etaSec: 18,
    feeInfc: 2.2,
    rateFromInfc: 0.000014,
  },
  {
    id: 'BNB Chain',
    label: 'BNB Chain (BNB)',
    symbol: 'BNB',
    channel: 'bridge-bsc-4 · BEP-20 Wrap',
    etaSec: 6,
    feeInfc: 0.35,
    rateFromInfc: 0.0022,
  },
  {
    id: 'Cosmos Hub',
    label: 'Cosmos Hub (ATOM)',
    symbol: 'ATOM',
    channel: 'channel-0 · cosmoshub-4 (IBC)',
    etaSec: 6,
    feeInfc: 0.25,
    rateFromInfc: 0.214,
  },
  {
    id: 'Osmosis',
    label: 'Osmosis (OSMO)',
    symbol: 'OSMO',
    channel: 'channel-1 · osmosis-1 (IBC)',
    etaSec: 8,
    feeInfc: 0.25,
    rateFromInfc: 1.16,
  },
  {
    id: 'INFINITY NET (infinity-devnet-2)',
    label: 'INFINITY NET (INFT)',
    symbol: 'INFT',
    channel: 'channel-2 · infinity-devnet-2 (IBC)',
    etaSec: 4,
    feeInfc: 0.15,
    rateFromInfc: 1.25,
  },
];

export default function BridgePage() {
  const { state, activeWallet, executeBridge, bridgeWorldChain } = useDevnet();
  const [fromEndpoint, setFromEndpoint] = useState<string>('INFC');
  const [toEndpoint, setToEndpoint] = useState<string>('USDT (Tether)');
  const [amountInput, setAmountInput] = useState('1000');
  const [lastSuccessMsg, setLastSuccessMsg] = useState<string | null>(null);

  // WORLD <-> CHAIN Bridge State
  const [wcDirection, setWcDirection] = useState<'WORLD_TO_CHAIN' | 'CHAIN_TO_WORLD'>(
    'WORLD_TO_CHAIN'
  );
  const [wcAmount, setWcAmount] = useState('100');
  const [wcPin, setWcPin] = useState('');
  const [wcSuccess, setWcSuccess] = useState<string | null>(null);

  const numericAmount = Number(amountInput) || 0;
  const externalId = fromEndpoint === 'INFC' ? toEndpoint : fromEndpoint;
  const externalMeta =
    BRIDGE_ENDPOINTS.find((e) => e.id === externalId) ?? BRIDGE_ENDPOINTS[1];
  const fromMeta =
    BRIDGE_ENDPOINTS.find((e) => e.id === fromEndpoint) ?? BRIDGE_ENDPOINTS[0];
  const toMeta =
    BRIDGE_ENDPOINTS.find((e) => e.id === toEndpoint) ?? BRIDGE_ENDPOINTS[1];

  const getBalanceForEndpoint = (id: string): string => {
    if (id === 'INFC') return `${activeWallet.balance.toLocaleString()} INFC`;
    if (id === 'USDT (Tether)') return `${activeWallet.usdtBalance.toLocaleString()} USDT`;
    if (id === 'ETH (Ethereum)') return `${activeWallet.ethBalance.toLocaleString()} ETH`;
    if (id === 'Solana') return `${activeWallet.solBalance.toLocaleString()} SOL`;
    if (id === 'Bitcoin') return `${activeWallet.btcBalance.toLocaleString()} BTC`;
    return 'Simulated Relayer Pool';
  };

  const estimatedReceive =
    fromEndpoint === 'INFC'
      ? Number((numericAmount * toMeta.rateFromInfc).toFixed(4))
      : Number((numericAmount / Math.max(0.000001, fromMeta.rateFromInfc)).toFixed(4));

  const handleFlip = () => {
    setFromEndpoint(toEndpoint);
    setToEndpoint(fromEndpoint);
  };

  const handleFromChange = (next: string) => {
    if (next === toEndpoint) {
      setToEndpoint(fromEndpoint);
    } else if (next !== 'INFC' && toEndpoint !== 'INFC') {
      setToEndpoint('INFC');
    }
    setFromEndpoint(next);
  };

  const handleToChange = (next: string) => {
    if (next === fromEndpoint) {
      setFromEndpoint(toEndpoint);
    } else if (next !== 'INFC' && fromEndpoint !== 'INFC') {
      setFromEndpoint('INFC');
    }
    setToEndpoint(next);
  };

  const handleBridge = (e: React.FormEvent) => {
    e.preventDefault();
    const res = executeBridge(fromEndpoint, toEndpoint, numericAmount);
    if (res.ok) {
      setLastSuccessMsg(res.message);
    }
  };

  const handleWorldChainBridge = (e: React.FormEvent) => {
    e.preventDefault();
    const res = bridgeWorldChain(
      wcDirection,
      Number(wcAmount) || 0,
      activeWallet.pinHash ? wcPin : undefined
    );
    if (res.ok) {
      setWcSuccess(res.message);
      setWcPin('');
    }
  };

  const invariantExact =
    roundInfc(activeWallet.balanceWorld + activeWallet.balanceChain) ===
    roundInfc(activeWallet.balance);

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Bridge WORLD ↔ CHAIN (Fee 0 · IW-BR-...) &amp; Cross-Chain Bridge x/ibc (INFC ↔ USDT/ETH/SOL/BTC/Cosmos)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Bridge WORLD ↔ CHAIN &amp; Lintas Jaringan (INFC Standalone)
        </h1>
      </div>

      {/* Bridge WORLD <-> CHAIN Panel */}
      <section className="rounded-xl border border-emerald-500/40 bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-sm font-bold">
                Bridge Resmi WORLD ↔ CHAIN (Tanpa Fee · Tidak Cetak INFC Baru)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Pindahkan saldo antara aplikasi INFINITY WORLD dan Layer-1 INFINITY CHAIN (Hash IW-BR-...)
              </p>
            </div>
          </div>
          <span
            className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold border ${
              invariantExact
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                : 'bg-red-500/15 border-red-500/40 text-red-400'
            }`}
          >
            WORLD + CHAIN === TOTAL ({invariantExact ? 'EXACT' : 'CHECK'})
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
            <p className="text-[var(--text-muted)]">Saldo WORLD (Aplikasi)</p>
            <p className="mt-1 text-lg font-mono font-bold text-emerald-400">
              {formatInfc(activeWallet.balanceWorld)} INFC
            </p>
          </div>
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
            <p className="text-[var(--text-muted)]">Saldo CHAIN (Layer-1)</p>
            <p className="mt-1 text-lg font-mono font-bold text-sky-400">
              {formatInfc(activeWallet.balanceChain)} INFC
            </p>
          </div>
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-sky-500/30 p-4">
            <p className="text-[var(--text-muted)]">Total Saldo Tetap Sama</p>
            <p className="mt-1 text-lg font-mono font-bold">
              {formatInfc(activeWallet.balance)} INFC
            </p>
          </div>
        </div>

        <form onSubmit={handleWorldChainBridge} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className="block text-xs font-medium mb-1">Arah Bridge</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setWcDirection('WORLD_TO_CHAIN')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border ${
                  wcDirection === 'WORLD_TO_CHAIN'
                    ? 'bg-sky-500/20 border-sky-500 text-sky-400'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                WORLD → CHAIN
              </button>
              <button
                type="button"
                onClick={() => setWcDirection('CHAIN_TO_WORLD')}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border ${
                  wcDirection === 'CHAIN_TO_WORLD'
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                CHAIN → WORLD
              </button>
            </div>
          </div>

          <div className={activeWallet.pinHash ? 'md:col-span-3' : 'md:col-span-5'}>
            <label htmlFor="wc-amount" className="block text-xs font-medium mb-1">
              Jumlah INFC (Presisi 0,01)
            </label>
            <input
              id="wc-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={wcAmount}
              onChange={(e) => setWcAmount(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
              required
            />
          </div>

          {activeWallet.pinHash && (
            <div className="md:col-span-2">
              <label htmlFor="wc-pin" className="block text-xs font-medium mb-1">
                PIN 6-Digit
              </label>
              <input
                id="wc-pin"
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={wcPin}
                onChange={(e) => setWcPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="******"
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
                required
              />
            </div>
          )}

          <div className="md:col-span-3">
            <button
              type="submit"
              className="w-full px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg whitespace-nowrap"
            >
              Eksekusi Bridge (Fee 0)
            </button>
          </div>
        </form>

        {wcSuccess && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs font-mono text-emerald-300">
            {wcSuccess}
          </div>
        )}
      </section>

      {/* Saldo Wallet Multi-Chain (INFC Standalone) */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">INFINITY CHAIN (INFC)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold text-sky-500">
            {activeWallet.balance.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">USDT (Tether)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold text-emerald-500">
            {activeWallet.usdtBalance.toLocaleString()} USDT
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">ETH (Ethereum)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold">
            {activeWallet.ethBalance.toLocaleString()} ETH
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Solana (SOL)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold text-indigo-400">
            {activeWallet.solBalance.toLocaleString()} SOL
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Bitcoin (BTC)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold text-amber-400">
            {activeWallet.btcBalance.toLocaleString()} BTC
          </p>
        </div>
      </section>

      {/* Form Bridge Cross-Chain */}
      <form
        onSubmit={handleBridge}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">Transfer Lintas Jaringan (IBC &amp; Omnichain)</h2>
          <div className="flex flex-wrap gap-2">
            {[
              ['INFC', 'USDT (Tether)', 'INFC ↔ USDT'],
              ['INFC', 'ETH (Ethereum)', 'INFC ↔ ETH'],
            ].map(([a, b, label]) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setFromEndpoint(a);
                  setToEndpoint(b);
                }}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${
                  (fromEndpoint === a && toEndpoint === b) ||
                  (fromEndpoint === b && toEndpoint === a)
                    ? 'bg-sky-500/15 border-sky-500/50 text-sky-400 font-semibold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-sky-500/40'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-end">
          <div className="lg:col-span-4">
            <label htmlFor="bridge-from" className="block text-xs font-medium mb-1.5">
              Dari Jaringan (From)
            </label>
            <select
              id="bridge-from"
              value={fromEndpoint}
              onChange={(e) => handleFromChange(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
            >
              {BRIDGE_ENDPOINTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] font-mono text-[var(--text-muted)]">
              Saldo: {getBalanceForEndpoint(fromEndpoint)}
            </p>
          </div>

          <div className="lg:col-span-1 flex justify-center pb-5">
            <button
              type="button"
              onClick={handleFlip}
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:border-sky-500 transition-colors"
              aria-label="Balik arah bridge"
            >
              <ArrowLeftRight className="w-4 h-4 text-sky-500" />
            </button>
          </div>

          <div className="lg:col-span-4">
            <label htmlFor="bridge-to" className="block text-xs font-medium mb-1.5">
              Ke Jaringan (To)
            </label>
            <select
              id="bridge-to"
              value={toEndpoint}
              onChange={(e) => handleToChange(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
            >
              {BRIDGE_ENDPOINTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] font-mono text-[var(--text-muted)]">
              {externalMeta.channel}
            </p>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="bridge-amount" className="block text-xs font-medium mb-1.5">
              Jumlah ({fromMeta.symbol})
            </label>
            <input
              id="bridge-amount"
              type="number"
              min="0.0001"
              step="any"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-sky-500"
              required
            />
            <p className="mt-1 text-[11px] font-mono text-emerald-500 truncate">
              Est: ~{estimatedReceive.toLocaleString()} {toMeta.symbol}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 text-xs">
          <div>
            <span className="text-[var(--text-muted)] block">Fee Bridge Relayer</span>
            <span className="mt-1 font-mono font-semibold text-amber-400 block">
              {externalMeta.feeInfc} INFC
            </span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Estimasi Waktu</span>
            <span className="mt-1 font-mono font-semibold text-sky-500 block">
              ~{externalMeta.etaSec} detik (simulasi)
            </span>
          </div>
          <div>
            <span className="text-[var(--text-muted)] block">Estimasi Diterima</span>
            <span className="mt-1 font-mono font-semibold text-emerald-500 block">
              {estimatedReceive.toLocaleString()} {toMeta.symbol}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[var(--text-muted)]">
            Setiap paket diverifikasi SHA3-512 &amp; tercatat di Explorer Pro.
          </span>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Bridge Now
          </button>
        </div>

        {lastSuccessMsg && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 flex items-start gap-3 text-xs text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div className="font-mono break-all">{lastSuccessMsg}</div>
          </div>
        )}
      </form>

      {/* Bridge History List */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2 className="text-sm font-semibold">Bridge History ({state.bridge.length})</h2>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            Live Relayer Status
          </span>
        </div>
        <div className="divide-y divide-[var(--border-hairline)]">
          {state.bridge.map((pkt) => (
            <div key={pkt.packetId} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono font-semibold">{pkt.packetId}</span>
                  <span className="mx-2 text-[var(--text-muted)]">·</span>
                  <span>
                    <strong>{pkt.fromChain ?? state.chainId}</strong> →{' '}
                    <strong>{pkt.targetChain}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>
                    {pkt.amount.toLocaleString()} {pkt.asset ?? 'INFC'}
                  </span>
                  <span
                    className={`font-semibold ${
                      pkt.status === 'Success'
                        ? 'text-emerald-500'
                        : pkt.status === 'Relaying'
                        ? 'text-sky-500'
                        : 'text-amber-500'
                    }`}
                  >
                    {pkt.status}
                  </span>
                </div>
              </div>

              <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    pkt.status === 'Success' ? 'bg-emerald-500' : 'bg-sky-500'
                  }`}
                  style={{ width: `${pkt.progressPct}%` }}
                />
              </div>

              <div className="flex flex-wrap justify-between gap-2 text-[11px] font-mono text-[var(--text-muted)]">
                <span>
                  {pkt.txHash ? `Tx Hash: ${pkt.txHash}` : 'Tahapan: Pending → Relaying → Success'}
                </span>
                <span>Fee: {pkt.fee} INFC · SHA3-512: {pkt.sha3512Digest.slice(0, 16)}...</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
