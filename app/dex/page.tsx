'use client';

import React, { useMemo, useState } from 'react';
import { ArrowUpDown } from 'lucide-react';
import { type DexToken, quoteDexSwap } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

const TOKENS: Array<{ symbol: DexToken; name: string }> = [
  { symbol: 'INFC', name: 'INFINITY CHAIN Coin (Native)' },
  { symbol: 'INFT', name: 'Infinity Net Token (Simulasi)' },
  { symbol: 'ATOM', name: 'Cosmos Hub ATOM (Simulasi)' },
  { symbol: 'OSMO', name: 'Osmosis OSMO (Simulasi)' },
];

const LIQUIDITY_POOLS = [
  { pair: 'INFC / INFT', tvlInfc: 2_150_000, apy: '24.5%', vol24h: 842_000 },
  { pair: 'INFC / ATOM', tvlInfc: 1_640_000, apy: '19.8%', vol24h: 618_250 },
  { pair: 'INFC / OSMO', tvlInfc: 1_060_000, apy: '22.1%', vol24h: 385_000 },
];

export default function DexSwapPage() {
  const { state, activeWallet, executeDexSwap } = useDevnet();
  const [fromToken, setFromToken] = useState<DexToken>('INFC');
  const [toToken, setToToken] = useState<DexToken>('INFT');
  const [amountInput, setAmountInput] = useState('250');
  const [slippagePct, setSlippagePct] = useState(0.5);

  const numericAmount = Number(amountInput) || 0;
  const candles = state.dexCandles;
  const latestCandle = candles[candles.length - 1] ?? {
    timeLabel: '00:00:00',
    open: 1.4,
    high: 1.43,
    low: 1.38,
    close: 1.42,
  };

  const getTokenBalance = (token: DexToken) =>
    token === 'INFC'
      ? activeWallet.balance
      : token === 'INFT'
      ? activeWallet.inftBalance
      : token === 'ATOM'
      ? activeWallet.atomBalance
      : activeWallet.osmoBalance;

  const quote = useMemo(
    () =>
      quoteDexSwap(
        fromToken,
        toToken,
        numericAmount,
        slippagePct,
        state.tps,
        latestCandle.close
      ),
    [fromToken, toToken, numericAmount, slippagePct, state.tps, latestCandle.close]
  );

  const handleFlip = () => {
    setFromToken(toToken);
    setToToken(fromToken);
  };

  const handleFromChange = (next: DexToken) => {
    if (next === toToken) setToToken(fromToken);
    setFromToken(next);
  };

  const handleToChange = (next: DexToken) => {
    if (next === fromToken) setFromToken(toToken);
    setToToken(next);
  };

  const handleSwap = (e: React.FormEvent) => {
    e.preventDefault();
    executeDexSwap(fromToken, toToken, numericAmount, slippagePct);
  };

  // Candlestick SVG scaling
  const svgW = 640;
  const svgH = 220;
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const minPrice = Math.min(...candles.map((c) => c.low)) - 0.02;
  const maxPrice = Math.max(...candles.map((c) => c.high)) + 0.02;
  const priceRange = Math.max(0.01, maxPrice - minPrice);
  const priceToY = (p: number) => padT + plotH - ((p - minPrice) / priceRange) * plotH;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          DEX Infinity Swap · INFC ↔ INFT / ATOM / OSMO · Fee AI · Candlestick Live 3 Detik
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">DEX INFINITY SWAP</h1>
      </div>

      {/* Saldo 4 Token */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">INFC (Native)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-semibold text-sky-500">
            {activeWallet.balance.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">INFT (Simulasi)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-semibold">
            {activeWallet.inftBalance.toLocaleString()} INFT
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">ATOM (Simulasi)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-semibold">
            {activeWallet.atomBalance.toLocaleString()} ATOM
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">OSMO (Simulasi)</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-semibold">
            {activeWallet.osmoBalance.toLocaleString()} OSMO
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Swap */}
        <form
          onSubmit={handleSwap}
          className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Swap Token Instan</h2>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['INFC', 'INFT'],
                  ['INFC', 'ATOM'],
                  ['INFC', 'OSMO'],
                ] as Array<[DexToken, DexToken]>
              ).map(([a, b]) => (
                <button
                  key={`${a}-${b}`}
                  type="button"
                  onClick={() => {
                    setFromToken(a);
                    setToToken(b);
                  }}
                  className="px-2 py-1 text-[11px] font-mono bg-[var(--bg-subtle)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-md"
                >
                  {a}↔{b}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Dari Token</span>
              <span className="font-mono tabular-nums">
                Saldo: {getTokenBalance(fromToken).toLocaleString()} {fromToken}
              </span>
            </div>
            <div className="grid grid-cols-12 gap-2.5">
              <select
                value={fromToken}
                onChange={(e) => handleFromChange(e.target.value as DexToken)}
                className="col-span-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-2.5 py-2.5 text-xs font-mono font-semibold focus:outline-none focus:border-sky-500"
                aria-label="Token asal"
              >
                {TOKENS.map((t) => (
                  <option key={t.symbol} value={t.symbol}>
                    {t.symbol}
                  </option>
                ))}
              </select>
              <div className="col-span-7 flex items-center gap-1.5">
                <input
                  type="number"
                  step="any"
                  min="0.0001"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-sky-500"
                  aria-label="Jumlah swap"
                  required
                />
                <button
                  type="button"
                  onClick={() => {
                    const bal = getTokenBalance(fromToken);
                    const max =
                      fromToken === 'INFC' ? Math.max(0, Number((bal - 0.02).toFixed(4))) : bal;
                    setAmountInput(String(max));
                  }}
                  className="px-2 py-2 text-[11px] font-mono bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg hover:border-sky-500"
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
            >
              <ArrowUpDown className="w-3.5 h-3.5 text-sky-500" />
              <span>Balik Pasangan</span>
            </button>
          </div>

          <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>Ke Token (Estimasi)</span>
              <span className="font-mono tabular-nums">
                Saldo: {getTokenBalance(toToken).toLocaleString()} {toToken}
              </span>
            </div>
            <div className="grid grid-cols-12 gap-2.5 items-center">
              <select
                value={toToken}
                onChange={(e) => handleToChange(e.target.value as DexToken)}
                className="col-span-5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-2.5 py-2.5 text-xs font-mono font-semibold focus:outline-none focus:border-sky-500"
                aria-label="Token tujuan"
              >
                {TOKENS.map((t) => (
                  <option key={t.symbol} value={t.symbol}>
                    {t.symbol}
                  </option>
                ))}
              </select>
              <div className="col-span-7 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-3 py-2.5 text-sm font-mono tabular-nums font-semibold text-emerald-500">
                {quote.outputAmount.toLocaleString()} {toToken}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[var(--text-muted)]">Slippage Tolerance</span>
            <div className="flex items-center gap-1.5">
              {[0.1, 0.5, 1.0].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSlippagePct(val)}
                  className={`px-2.5 py-1 font-mono rounded-md border ${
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

          <dl className="space-y-2 text-xs border-t border-[var(--border-hairline)] pt-4">
            <div className="flex justify-between">
              <dt className="text-[var(--text-muted)]">Rate Live</dt>
              <dd className="font-mono tabular-nums font-semibold">
                1 {fromToken} = {quote.rate} {toToken}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--text-muted)]">Price Impact</dt>
              <dd className="font-mono tabular-nums text-emerald-500">{quote.priceImpactPct}%</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--text-muted)]">Fee AI (x/ai · {quote.aiConfidencePct}%)</dt>
              <dd className="font-mono tabular-nums">{quote.aiFeeInfc} INFC</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[var(--text-muted)]">LP Fee (0.3%)</dt>
              <dd className="font-mono tabular-nums">
                {quote.dexFeeToken} {fromToken}
              </dd>
            </div>
            <div className="flex justify-between pt-2 border-t border-[var(--border-hairline)]">
              <dt className="font-semibold">Minimal Diterima</dt>
              <dd className="font-mono tabular-nums font-semibold text-sky-500">
                {quote.minReceived.toLocaleString()} {toToken}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            className="w-full py-3 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
          >
            Swap {numericAmount.toLocaleString()} {fromToken} → {toToken}
          </button>
        </form>

        {/* Grafik Harga Candlestick 3 Detik + Liquidity Pool TVL */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold">
                  Grafik Candlestick INFC / USD (Update Tiap 3 Detik)
                </h2>
                <p className="text-xs font-mono tabular-nums text-[var(--text-muted)]">
                  O: ${latestCandle.open.toFixed(3)} · H: ${latestCandle.high.toFixed(3)} · L: $
                  {latestCandle.low.toFixed(3)} · C: ${latestCandle.close.toFixed(3)}
                </p>
              </div>
              <span
                className={`text-lg font-mono tabular-nums font-bold ${
                  latestCandle.close >= latestCandle.open ? 'text-emerald-500' : 'text-red-500'
                }`}
              >
                ${latestCandle.close.toFixed(3)}
              </span>
            </div>

            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto"
              role="img"
              aria-label="Grafik Candlestick INFC"
            >
              {[0, 0.5, 1].map((r) => {
                const y = padT + plotH * (1 - r);
                const val = minPrice + priceRange * r;
                return (
                  <g key={r}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="var(--border-hairline)"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="fill-slate-500 text-[10px] font-mono"
                    >
                      ${val.toFixed(2)}
                    </text>
                  </g>
                );
              })}

              {candles.map((c, idx) => {
                const step = plotW / Math.max(1, candles.length);
                const cx = padL + idx * step + step / 2;
                const bull = c.close >= c.open;
                const color = bull ? '#22C55E' : '#EF4444';
                const yHigh = priceToY(c.high);
                const yLow = priceToY(c.low);
                const yTop = priceToY(Math.max(c.open, c.close));
                const yBot = priceToY(Math.min(c.open, c.close));
                const bodyH = Math.max(3, yBot - yTop);
                const candleW = Math.max(8, Math.min(18, step * 0.55));
                return (
                  <g key={`${c.timeLabel}-${idx}`}>
                    <line x1={cx} y1={yHigh} x2={cx} y2={yLow} stroke={color} strokeWidth="1.8" />
                    <rect
                      x={cx - candleW / 2}
                      y={yTop}
                      width={candleW}
                      height={bodyH}
                      rx="2"
                      fill={color}
                    />
                    {(idx === 0 || idx === candles.length - 1 || idx % 5 === 0) && (
                      <text
                        x={cx}
                        y={svgH - 6}
                        textAnchor="middle"
                        className="fill-slate-500 text-[9px] font-mono"
                      >
                        {c.timeLabel}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </section>

          {/* Liquidity Pool dengan TVL */}
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
              <h2 className="text-sm font-semibold">Liquidity Pool &amp; TVL</h2>
              <span className="text-xs font-mono tabular-nums text-sky-500">
                Total TVL Pool: 4,850,000 INFC
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                    <th className="py-3 px-4 font-medium">Pool</th>
                    <th className="py-3 px-4 font-medium text-right">TVL</th>
                    <th className="py-3 px-4 font-medium text-right">Volume 24h</th>
                    <th className="py-3 px-4 font-medium text-right">LP APY</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {LIQUIDITY_POOLS.map((pool) => (
                    <tr key={pool.pair} className="hover:bg-[var(--bg-subtle)]/40">
                      <td className="py-3 px-4 font-mono font-semibold text-sky-500">{pool.pair}</td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right">
                        {pool.tvlInfc.toLocaleString()} INFC
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right text-[var(--text-muted)]">
                        {pool.vol24h.toLocaleString()} INFC
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-500 font-semibold">
                        {pool.apy}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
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
                <th className="py-3 px-4 font-medium text-right">Slippage / Fee AI</th>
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
