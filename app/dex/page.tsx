'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { type DexToken, quoteDexSwap } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

const TOKENS: Array<{ symbol: DexToken; name: string }> = [
  { symbol: 'INFC', name: 'INFINITY CHAIN Coin (Native)' },
  { symbol: 'QNC', name: 'QuantumNet Coin (Simulasi)' },
  { symbol: 'INFT', name: 'Infinity Net Token (Simulasi)' },
];

export default function DexSwapPage() {
  const { state, activeWallet, executeDexSwap } = useDevnet();
  const [fromToken, setFromToken] = useState<DexToken>('INFC');
  const [toToken, setToToken] = useState<DexToken>('QNC');
  const [amountInput, setAmountInput] = useState('250');
  const [slippagePct, setSlippagePct] = useState(0.5);

  const numericAmount = Number(amountInput) || 0;

  const getTokenBalance = (token: DexToken) =>
    token === 'INFC'
      ? activeWallet.balance
      : token === 'QNC'
      ? activeWallet.qncBalance
      : activeWallet.inftBalance;

  const quote = useMemo(
    () => quoteDexSwap(fromToken, toToken, numericAmount, slippagePct),
    [fromToken, toToken, numericAmount, slippagePct]
  );

  const handleFlip = () => {
    setFromToken(toToken);
    setToToken(fromToken);
  };

  const handleFromChange = (next: DexToken) => {
    if (next === toToken) {
      setToToken(fromToken);
    }
    setFromToken(next);
  };

  const handleToChange = (next: DexToken) => {
    if (next === fromToken) {
      setFromToken(toToken);
    }
    setToToken(next);
  };

  const handleSwap = (e: React.FormEvent) => {
    e.preventDefault();
    executeDexSwap(fromToken, toToken, numericAmount, slippagePct);
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          AMM Simulasi Layer-1 · Swap INFC ↔ QNC &amp; INFC ↔ INFT · Tersimpan di localStorage
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">DEX Swap Multi-Token</h1>
      </div>

      {/* Saldo 3 Token */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Saldo INFC ({activeWallet.label})</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-sky-500">
            {activeWallet.balance.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Saldo QNC (Simulasi)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            {activeWallet.qncBalance.toLocaleString()} QNC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Saldo INFT (Simulasi)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            {activeWallet.inftBalance.toLocaleString()} INFT
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Swap */}
        <form
          onSubmit={handleSwap}
          className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Swap Token Instan</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setFromToken('INFC');
                  setToToken('QNC');
                }}
                className="px-2.5 py-1 text-xs font-mono bg-[var(--bg-subtle)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-md"
              >
                INFC ↔ QNC
              </button>
              <button
                type="button"
                onClick={() => {
                  setFromToken('INFC');
                  setToToken('INFT');
                }}
                className="px-2.5 py-1 text-xs font-mono bg-[var(--bg-subtle)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-md"
              >
                INFC ↔ INFT
              </button>
            </div>
          </div>

          {/* Dari Token */}
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Dari Token</span>
              <span className="font-mono tabular-nums">
                Tersedia: {getTokenBalance(fromToken).toLocaleString()} {fromToken}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <select
                value={fromToken}
                onChange={(e) => handleFromChange(e.target.value as DexToken)}
                className="sm:col-span-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 py-2.5 text-sm font-mono font-semibold focus:outline-none focus:border-sky-500"
                aria-label="Token asal"
              >
                {TOKENS.map((t) => (
                  <option key={t.symbol} value={t.symbol}>
                    {t.symbol} · {t.name}
                  </option>
                ))}
              </select>
              <div className="sm:col-span-7 flex items-center gap-2">
                <input
                  type="number"
                  step="any"
                  min="0.0001"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-sky-500"
                  aria-label="Jumlah swap"
                  required
                />
                <button
                  type="button"
                  onClick={() => {
                    const max =
                      fromToken === 'INFC'
                        ? Math.max(0, Number((getTokenBalance(fromToken) - 0.01).toFixed(4)))
                        : getTokenBalance(fromToken);
                    setAmountInput(String(max));
                  }}
                  className="px-2.5 py-2 text-xs font-mono bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg hover:border-sky-500"
                >
                  MAX
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleFlip}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] hover:border-sky-500 transition-colors"
              aria-label="Tukar arah token"
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-sky-500" />
              <span>Balik Pasangan</span>
            </button>
          </div>

          {/* Ke Token */}
          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Ke Token (Estimasi Diterima)</span>
              <span className="font-mono tabular-nums">
                Saldo: {getTokenBalance(toToken).toLocaleString()} {toToken}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <select
                value={toToken}
                onChange={(e) => handleToChange(e.target.value as DexToken)}
                className="sm:col-span-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 py-2.5 text-sm font-mono font-semibold focus:outline-none focus:border-sky-500"
                aria-label="Token tujuan"
              >
                {TOKENS.map((t) => (
                  <option key={t.symbol} value={t.symbol}>
                    {t.symbol} · {t.name}
                  </option>
                ))}
              </select>
              <div className="sm:col-span-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono tabular-nums font-semibold text-emerald-500">
                {quote.outputAmount.toLocaleString()} {toToken}
              </div>
            </div>
          </div>

          {/* Slippage Tolerance */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium text-[var(--text-muted)]">
              Toleransi Slippage
            </span>
            <div className="flex items-center gap-2">
              {[0.1, 0.5, 1.0].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSlippagePct(val)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${
                    slippagePct === val
                      ? 'bg-sky-500/15 text-sky-400 border-sky-500/50 font-semibold'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                  }`}
                >
                  {val}%
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
          >
            Swap {numericAmount.toLocaleString()} {fromToken} → {toToken}
          </button>
        </form>

        {/* Rincian Rate, Slippage, Fee */}
        <section className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4 self-start">
          <h2 className="text-sm font-semibold">Rincian Harga &amp; Likuiditas (Simulasi)</h2>
          <dl className="space-y-3 text-xs border-t border-[var(--border-hairline)] pt-4">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Exchange Rate</dt>
              <dd className="font-mono tabular-nums font-semibold">
                1 {fromToken} = {quote.rate} {toToken}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Slippage Maksimal</dt>
              <dd className="font-mono tabular-nums">{slippagePct}%</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Price Impact</dt>
              <dd className="font-mono tabular-nums text-emerald-500">{quote.priceImpactPct}%</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">LP Fee DEX (0.3%)</dt>
              <dd className="font-mono tabular-nums">
                {quote.dexFeeToken} {fromToken}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--text-muted)]">Network Gas Fee</dt>
              <dd className="font-mono tabular-nums">{quote.networkFeeInfc} INFC</dd>
            </div>
            <div className="flex justify-between gap-4 pt-3 border-t border-[var(--border-hairline)]">
              <dt className="font-semibold">Minimal Diterima</dt>
              <dd className="font-mono tabular-nums font-semibold text-sky-500">
                {quote.minReceived.toLocaleString()} {toToken}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* History Swap */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">History Swap ({state.swapHistory.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Tx Hash</th>
                <th className="py-3 px-4 font-medium">Pasangan</th>
                <th className="py-3 px-4 font-medium text-right">Input</th>
                <th className="py-3 px-4 font-medium text-right">Output</th>
                <th className="py-3 px-4 font-medium text-right">Rate</th>
                <th className="py-3 px-4 font-medium text-right">Slippage / Fee</th>
                <th className="py-3 px-4 font-medium text-right">Waktu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.swapHistory.map((item) => (
                <tr key={item.id} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                    {item.txHash.slice(0, 14)}...
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold whitespace-nowrap">
                    {item.fromToken} → {item.toToken}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                    {item.inputAmount.toLocaleString()} {item.fromToken}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-500 font-semibold whitespace-nowrap">
                    {item.outputAmount.toLocaleString()} {item.toToken}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                    {item.rate}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-[var(--text-muted)] whitespace-nowrap">
                    {item.slippagePct}% / {item.feeInfc} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-[var(--text-muted)] whitespace-nowrap">
                    {new Date(item.timestamp).toLocaleTimeString('id-ID')}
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
