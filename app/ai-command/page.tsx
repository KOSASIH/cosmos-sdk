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
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'NOMINAL' | 'WARNING' | 'ANOMALY'>('ALL');
  const [messages, setMessages] = useState<ChatItem[]>([
    {
      id: 'init-ai',
      role: 'ai',
      text: 'AI Command Center (x/ai) untuk INFINITY CHAIN aktif. Tanyakan tentang gas fee INFC, prediksi TPS, 5 validator PQC, atau deteksi anomali.',
    },
  ]);

  const feeInfo = useMemo(() => predictFeeAi(260, state.tps), [state.tps]);
  const gasInfo = useMemo(
    () => autoSuggestGasAi('TRANSFER', Math.min(35, state.txs.length)),
    [state.txs.length]
  );
  const tpsForecast = useMemo(() => predictTpsAi(state.blocks), [state.blocks]);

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
            Modul x/ai · Prediksi Fee INFC &amp; TPS, Rekomendasi Gas, Deteksi Anomali (0–100)
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">AI Command Center (x/ai)</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => runAnomalyScan(false)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Scan Network
          </button>
          <button
            type="button"
            onClick={() => runAnomalyScan(true)}
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Simulasi Spike Anomali
          </button>
        </div>
      </div>

      {/* Rekomendasi AI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Rekomendasi AI Mempool</p>
          <p className="mt-2 text-sm font-semibold text-emerald-500">{gasInfo.recommendation}</p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Suggested Gas: {gasInfo.suggestedGas.toLocaleString()} ugas · Confidence {gasInfo.confidencePct}%
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Prediksi Fee Dinamis (x/ai)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            {feeInfo.predictedFee} INFC
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Confidence {feeInfo.confidencePct}% · Load {(feeInfo.networkLoad * 100).toFixed(0)}%
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Prediksi TPS Berikutnya</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-sky-500">
            {tpsForecast.predictedTps.toLocaleString()} TPS
          </p>
          <p className="mt-1 text-xs font-mono tabular-nums text-[var(--text-muted)]">
            Tren: {tpsForecast.trend} · Confidence {tpsForecast.confidencePct}%
          </p>
        </div>
      </section>

      {/* Chat AI Simulasi + Charts */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Chat AI Simulasi Layer-1 (Deterministic x/ai)</h2>
          <div className="flex flex-wrap gap-2">
            {[
              'Bagaimana gas fee INFC?',
              'Apakah ada anomali / slashing?',
              'Status validator & APY?',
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
                {m.role === 'user' ? 'Anda' : 'Infinity Chain AI Oracle'}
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
            placeholder="Ketik pertanyaan seputar chain infinity-chain-1..."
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
          <h2 className="text-sm font-semibold">Log Anomali (Skor 0–100)</h2>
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
              {filteredLogs.map((log) => (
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
