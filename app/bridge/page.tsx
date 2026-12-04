'use client';

import React, { useState } from 'react';
import type { BridgeChain } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

const CHAINS: Array<{ name: BridgeChain; channel: string; eta: string; fee: number }> = [
  { name: 'Ethereum', channel: 'bridge-evm-1 · ERC-20 Wrap', eta: '~12 detik (simulasi)', fee: 1.5 },
  { name: 'Solana', channel: 'bridge-svm-2 · Wormhole Sim', eta: '~5 detik (simulasi)', fee: 0.45 },
  { name: 'Bitcoin', channel: 'bridge-btc-3 · Taproot Relay', eta: '~18 detik (simulasi)', fee: 2.2 },
  { name: 'BNB Chain', channel: 'bridge-bsc-4 · BEP-20 Wrap', eta: '~6 detik (simulasi)', fee: 0.35 },
  { name: 'Cosmos Hub', channel: 'channel-0 · cosmoshub-4 (IBC)', eta: '~6 detik (simulasi)', fee: 0.25 },
  { name: 'Osmosis', channel: 'channel-1 · osmosis-1 (IBC)', eta: '~8 detik (simulasi)', fee: 0.25 },
  {
    name: 'INFINITY NET (infinity-devnet-2)',
    channel: 'channel-2 · infinity-devnet-2 (IBC)',
    eta: '~4 detik (simulasi)',
    fee: 0.15,
  },
];

export default function BridgePage() {
  const { state, activeWallet, bridgeInfc } = useDevnet();
  const [targetChain, setTargetChain] = useState<BridgeChain>('Ethereum');
  const [amountInput, setAmountInput] = useState('250');

  const selectedInfo = CHAINS.find((c) => c.name === targetChain) ?? CHAINS[0];

  const handleBridge = (e: React.FormEvent) => {
    e.preventDefault();
    bridgeInfc(targetChain, Number(amountInput) || 0);
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Modul x/ibc &amp; Super Bridge · Ethereum, Solana, Bitcoin, BNB Chain, Cosmos Hub, Osmosis, INFINITY NET
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Cross-Chain Super Bridge (INFC)</h1>
      </div>

      <form
        onSubmit={handleBridge}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="bridge-chain" className="block text-xs font-medium mb-1.5">
              Pilih Chain Tujuan
            </label>
            <select
              id="bridge-chain"
              value={targetChain}
              onChange={(e) => setTargetChain(e.target.value as BridgeChain)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
            >
              {CHAINS.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] font-mono text-[var(--text-muted)]">{selectedInfo.channel}</p>
          </div>

          <div>
            <label htmlFor="bridge-amount" className="block text-xs font-medium mb-1.5">
              Jumlah INFC
            </label>
            <input
              id="bridge-amount"
              type="number"
              min="1"
              step="any"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-sky-500"
              required
            />
            <p className="mt-1 text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
              Saldo: {activeWallet.balance.toLocaleString()} INFC
            </p>
          </div>

          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 flex flex-col justify-center">
            <span className="text-xs text-[var(--text-muted)]">Estimasi Waktu &amp; Fee Bridge</span>
            <span className="mt-1 text-sm font-mono font-semibold text-sky-500">
              {selectedInfo.eta}
            </span>
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Fee Relayer: {selectedInfo.fee} INFC
            </span>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Bridge INFC ke {targetChain}
          </button>
        </div>
      </form>

      {/* Live Bridge Transfer Progress */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">Status Transfer Cross-Chain ({state.bridge.length})</h2>
        </div>
        <div className="divide-y divide-[var(--border-hairline)]">
          {state.bridge.map((pkt) => (
            <div key={pkt.packetId} className="p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-mono font-semibold">{pkt.packetId}</span>
                  <span className="mx-2 text-[var(--text-muted)]">·</span>
                  <span>
                    {state.chainId} → <strong>{pkt.targetChain}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>{pkt.amount.toLocaleString()} INFC</span>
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

              <div className="flex flex-wrap justify-between text-[11px] font-mono text-[var(--text-muted)]">
                <span>Tahapan: Pending → Relaying → Success</span>
                <span>SHA3-512: {pkt.sha3512Digest.slice(0, 20)}...</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
