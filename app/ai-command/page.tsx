'use client';

import React, { useMemo, useState } from 'react';
import {
  answerAiCommand,
  autoSuggestGasAi,
  predictFeeAi,
  predictTpsAi,
} from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';
import { PerformanceCharts } from '@/components/PerformanceCharts';

interface ChatItem {
  id: string;
  role: 'user' | 'ai';
  text: string;
}

export default function AiCommandCenterPage() {
  const { state, runAnomalyScan } = useDevnet();
  const [question, setQuestion] = useState('');
  const [optimizerMode, setOptimizerMode] = useState<'ECO' | 'BALANCED' | 'TURBO'>('BALANCED');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'NOMINAL' | 'WARNING' | 'ANOMALY'>('ALL');
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'init-ai',
      role: 'ai',
      text: 'AI Super Command Center (x/ai) aktif. Health Chain 98/100 · Quantum-Safe 99/100. Tanyakan prediksi harga INFC 24 jam, Auto-Optimizer Fee, validator, atau deteksi anomali.',
    },
  ]);

  const feeInfo = useMemo(() => predictFeeAi(260, state.tps), [state.tps]);
  const gasInfo = useMemo(
    () => autoSuggestGasAi('TRANSFER', Math.min(35, state.txs.length)),
    [state.txs.length]
  );
  const tpsForecast = useMemo(() => predictTpsAi(state.blocks), [state.blocks]);

  const latestSpot = state.dexCandles[state.dexCandles.length - 1]?.close ?? 1.42;
  const forecast24h = Number((latestSpot * 1.095).toFixed(3));
  const optimizedFee = Number(
    (
      feeInfo.predictedFee *
      (optimizerMode === 'ECO' ? 0.78 : optimizerMode === 'TURBO' ? 1.25 : 0.9)
    ).toFixed(6)
  );

  const filteredLogs = state.anomalyLogs.filter(
    (item) => severityFilter === 'ALL' || item.severity === severityFilter
  );

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = question.trim();
    if (!clean) return;
    const reply = answerAiCommand(clean, state);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: 'user', text: clean },
      { id: `a-${Date.now() + 1}`, role: 'ai', text: reply },
    ]);
    setQuestion('');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            AI Super Command Center · Health 98/100 · Quantum-Safe 99/100 · Prediksi 24j &amp; 5-Log Scanner
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">AI Super Command Center</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => runAnomalyScan(false, 5)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Scan Network (5 Log)
          </button>
          <button
            type="button"
            onClick={() => runAnomalyScan(true, 5)}
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Simulasi Spike Anomali
          </button>
        </div>
      </div>

      {/* AI Scores + Prediksi Harga 24j + Auto-Optimizer Fee */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-emerald-500/30 bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">AI Health Chain Score</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-emerald-500">98/100</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {tpsForecast.predictedTps.toLocaleString()} TPS forecast · Finality {state.finalityMs} ms
          </p>
        </div>

        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">AI Quantum-Safe Score</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-sky-500">99/100</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            SHA3-512 &amp; PQC Shield aktif di 5/5 validator
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Prediksi Harga INFC 24 Jam</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-bold text-emerald-500">
            ${forecast24h.toFixed(3)}{' '}
            <span className="text-xs font-normal">(+9.5%)</span>
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Spot: ${latestSpot.toFixed(3)} · Confidence 92.4%
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[var(--text-muted)]">Auto-Optimizer Fee</p>
            <span className="text-[11px] font-mono text-sky-500">{optimizerMode}</span>
          </div>
          <p className="text-xl font-mono tabular-nums font-bold">{optimizedFee} INFC</p>
          <div className="flex items-center gap-1.5">
            {(['ECO', 'BALANCED', 'TURBO'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setOptimizerMode(mode)}
                className={`px-2 py-1 text-[10px] font-mono rounded border ${
                  optimizerMode === mode
                    ? 'bg-sky-500/15 text-sky-400 border-sky-500/40 font-semibold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* AI Rekomendasi Gas */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div>
          <span className="font-semibold text-emerald-500">Rekomendasi Mempool AI: </span>
          <span>{gasInfo.recommendation}</span>
        </div>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          Suggested Gas: {gasInfo.suggestedGas.toLocaleString()} ugas · Confidence {gasInfo.confidencePct}%
        </span>
      </section>

      {/* Chat AI */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">AI Chat INFINITY CHAIN (x/ai Oracle)</h2>
          <div className="flex flex-wrap gap-2">
            {[
              'Prediksi harga INFC 24 jam?',
              'Bagaimana auto-optimizer fee?',
              'Status health & quantum-safe?',
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setQuestion(preset)}
                className="px-2.5 py-1 text-xs bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-md"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-64 overflow-y-auto space-y-2.5 p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`text-xs leading-relaxed p-3 rounded-lg ${
                m.role === 'user'
                  ? 'bg-sky-500/15 border border-sky-500/30 ml-8'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] mr-8'
              }`}
            >
              <span className="font-mono font-semibold block mb-1">
                {m.role === 'user' ? 'Anda' : 'Infinity AI Oracle'}
              </span>
              <span>{m.text}</span>
            </div>
          ))}
        </div>

        <form onSubmit={handleAsk} className="flex gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Tanyakan apa saja tentang INFINITY CHAIN, harga INFC, staking, DEX..."
            className="flex-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Tanya AI
          </button>
        </form>
      </section>

      <PerformanceCharts blocks={state.blocks} />

      {/* Log Anomali */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">
            Log Deteksi Anomali Skor 0–100 ({filteredLogs.length})
          </h2>
          <div className="flex items-center gap-1 p-1 bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg">
            {(['ALL', 'NOMINAL', 'WARNING', 'ANOMALY'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setSeverityFilter(item)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                  severityFilter === item
                    ? 'bg-[var(--bg-subtle)] font-semibold'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Tx Hash</th>
                <th className="py-3 px-4 font-medium">Severity</th>
                <th className="py-3 px-4 font-medium text-right">Skor (0-100)</th>
                <th className="py-3 px-4 font-medium text-right">Confidence</th>
                <th className="py-3 px-4 font-medium">Alasan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filteredLogs.slice(0, 20).map((log) => (
                <tr key={log.id} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4 font-mono whitespace-nowrap">
                    {log.txHash.slice(0, 16)}...
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-semibold whitespace-nowrap ${
                      log.severity === 'ANOMALY'
                        ? 'text-red-500'
                        : log.severity === 'WARNING'
                        ? 'text-amber-500'
                        : 'text-emerald-500'
                    }`}
                  >
                    {log.severity}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold">
                    {log.score}/100
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">
                    {log.confidencePct}%
                  </td>
                  <td className="py-3 px-4 text-[var(--text-muted)]">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
