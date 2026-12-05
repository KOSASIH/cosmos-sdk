'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bot, Play, Square, TrendingDown, TrendingUp } from 'lucide-react';
import { useDevnet } from '@/lib/devnet-store';

export default function AiTradingBotPage() {
  const { state, toggleBotRunning, updateBotConfig, executeBotAction } = useDevnet();
  const bot = state.aiBot;
  const spotPrice = state.dexCandles[state.dexCandles.length - 1]?.close ?? 1.342;

  const [buyInput, setBuyInput] = useState(String(bot.buyBelowUsd));
  const [sellInput, setSellInput] = useState(String(bot.sellAboveUsd));
  const [sizeInput, setSizeInput] = useState(String(bot.tradeSizeInfc));

  useEffect(() => {
    setBuyInput(String(bot.buyBelowUsd));
    setSellInput(String(bot.sellAboveUsd));
    setSizeInput(String(bot.tradeSizeInfc));
  }, [bot.buyBelowUsd, bot.sellAboveUsd, bot.tradeSizeInfc]);

  const unrealizedPnlUsd = Number(
    ((spotPrice - bot.avgEntryUsd) * bot.botInfcHoldings).toFixed(2)
  );
  const totalPnlUsd = Number((bot.realizedPnlUsd + unrealizedPnlUsd).toFixed(2));
  const portfolioValueUsd = Number(
    (bot.usdtReserve + bot.botInfcHoldings * spotPrice).toFixed(2)
  );
  const pnlPct = Number(((totalPnlUsd / Math.max(1, portfolioValueUsd)) * 100).toFixed(2));

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateBotConfig(Number(buyInput), Number(sellInput), Number(sizeInput));
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Modul x/ai Trading Engine · Otomatisasi DEX INFC/USD · Proposal #3 DAO Ready
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
            AI Trading Bot (Auto-Buy &amp; Auto-Sell)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={toggleBotRunning}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              bot.running
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : 'bg-emerald-400 hover:bg-emerald-300 text-slate-950'
            }`}
          >
            {bot.running ? (
              <>
                <Square className="w-3.5 h-3.5" />
                <span>Stop Bot</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Start Bot</span>
              </>
            )}
          </button>
          <Link
            href="/dex"
            className="px-4 py-2.5 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Lihat Grafik DEX
          </Link>
        </div>
      </section>

      {/* Live Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--text-muted)]">Status &amp; Harga Live INFC</p>
            <span
              className={`text-[11px] font-mono font-semibold ${
                bot.running ? 'text-emerald-500' : 'text-amber-500'
              }`}
            >
              {bot.running ? 'RUNNING LIVE' : 'STOPPED'}
            </span>
          </div>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-sky-500">
            ${spotPrice.toFixed(3)}
          </p>
          <p className="mt-1 text-xs font-mono text-[var(--text-muted)]">
            Trigger: Buy &le; ${bot.buyBelowUsd.toFixed(3)} | Sell &ge; $
            {bot.sellAboveUsd.toFixed(3)}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/30 bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Profit / Loss Live (Total PnL)</p>
          <p
            className={`mt-2 text-2xl font-mono tabular-nums font-bold ${
              totalPnlUsd >= 0 ? 'text-emerald-500' : 'text-red-500'
            }`}
          >
            {totalPnlUsd >= 0 ? '+' : ''}${totalPnlUsd.toFixed(2)} ({pnlPct >= 0 ? '+' : ''}
            {pnlPct}%)
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Realized: ${bot.realizedPnlUsd.toFixed(2)} · Unrealized: ${unrealizedPnlUsd.toFixed(2)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Saldo Bot (INFC &amp; USDT)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold">
            {bot.botInfcHoldings.toLocaleString()} INFC
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            USDT Reserve: ${bot.usdtReserve.toLocaleString()} · Avg Entry $
            {bot.avgEntryUsd.toFixed(3)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total Eksekusi Bot</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-amber-500">
            {bot.history.length} Trades
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Estimasi Portfolio: ${portfolioValueUsd.toLocaleString()}
          </p>
        </div>
      </section>

      {/* Strategi & Simulasi Cepat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSaveConfig}
          className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bot className="w-4 h-4 text-sky-500" />
              <h2 className="text-sm font-semibold">Konfigurasi Strategi Auto-Trade</h2>
            </div>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Evaluasi otomatis setiap block (3s)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="bot-buy" className="block text-xs font-medium mb-1.5">
                Auto-Buy Jika Harga &le; ($)
              </label>
              <input
                id="bot-buy"
                type="number"
                step="0.001"
                value={buyInput}
                onChange={(e) => setBuyInput(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-sm font-mono focus:outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label htmlFor="bot-sell" className="block text-xs font-medium mb-1.5">
                Auto-Sell Jika Harga &ge; ($)
              </label>
              <input
                id="bot-sell"
                type="number"
                step="0.001"
                value={sellInput}
                onChange={(e) => setSellInput(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-sm font-mono focus:outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label htmlFor="bot-size" className="block text-xs font-medium mb-1.5">
                Ukuran Order (INFC)
              </label>
              <input
                id="bot-size"
                type="number"
                min="10"
                step="10"
                value={sizeInput}
                onChange={(e) => setSizeInput(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-sm font-mono focus:outline-none focus:border-sky-500"
                required
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[var(--text-muted)]">
              Default: Auto-Buy di <span className="font-mono text-emerald-500">$1.330</span>,
              Auto-Sell di <span className="font-mono text-amber-500">$1.360</span>.
            </p>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
            >
              Simpan Parameter Bot
            </button>
          </div>
        </form>

        <section className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div>
            <h2 className="text-sm font-semibold">Uji Trigger Pasar Instant (Simulasi)</h2>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Simulasikan pergerakan harga DEX langsung untuk menguji eksekusi Auto-Buy &amp;
              Auto-Sell tanpa menunggu fluktuasi 3 detik.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <button
              type="button"
              onClick={() => executeBotAction(1.328)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-xs font-semibold text-emerald-400 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <TrendingDown className="w-4 h-4" />
                Simulasi Harga Turun ke $1.328 (Auto-Buy)
              </span>
              <span className="font-mono">+{bot.tradeSizeInfc} INFC</span>
            </button>

            <button
              type="button"
              onClick={() => executeBotAction(1.364)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-xs font-semibold text-amber-400 transition-colors"
            >
              <span className="inline-flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Simulasi Harga Naik ke $1.364 (Auto-Sell)
              </span>
              <span className="font-mono">-{bot.tradeSizeInfc} INFC</span>
            </button>
          </div>
        </section>
      </div>

      {/* History Bot */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold">History Bot (Eksekusi Otomatis &amp; PnL)</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Seluruh order Auto-Buy / Auto-Sell tercatat di browser localStorage dan Explorer
            </p>
          </div>
          <span className="text-xs font-mono text-sky-500">{bot.history.length} Order</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Waktu</th>
                <th className="py-3 px-4 font-medium">Aksi</th>
                <th className="py-3 px-4 font-medium text-right">Harga</th>
                <th className="py-3 px-4 font-medium text-right">Jumlah INFC</th>
                <th className="py-3 px-4 font-medium text-right">Nilai (USD)</th>
                <th className="py-3 px-4 font-medium text-right">Realized PnL</th>
                <th className="py-3 px-4 font-medium">Pemicu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {bot.history.map((tr) => (
                <tr key={tr.id} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                    {new Date(tr.timestamp).toLocaleTimeString('id-ID')}
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-semibold whitespace-nowrap ${
                      tr.side === 'AUTO_BUY' ? 'text-emerald-500' : 'text-amber-500'
                    }`}
                  >
                    {tr.side}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">
                    ${tr.priceUsd.toFixed(3)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">
                    {tr.amountInfc.toLocaleString()} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">
                    ${tr.totalUsd.toFixed(2)}
                  </td>
                  <td
                    className={`py-3 px-4 font-mono tabular-nums text-right font-semibold ${
                      tr.pnlUsd > 0
                        ? 'text-emerald-500'
                        : tr.pnlUsd < 0
                        ? 'text-red-500'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {tr.side === 'AUTO_BUY'
                      ? '—'
                      : `${tr.pnlUsd >= 0 ? '+' : ''}$${tr.pnlUsd.toFixed(2)}`}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">{tr.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
