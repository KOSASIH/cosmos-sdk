'use client';

import React, { useState } from 'react';
import { useDevnet } from '@/lib/devnet-store';
import { PerformanceCharts } from '@/components/PerformanceCharts';

type SeverityFilter = 'ALL' | 'NOMINAL' | 'WARNING' | 'ANOMALY';

export default function AiMonitorPage() {
  const { state, runAnomalyScan } = useDevnet();
  const [filter, setFilter] = useState<SeverityFilter>('ALL');
  const [lastScanNotice, setLastScanNotice] = useState<string | null>(null);

  const filteredLogs = state.anomalyLogs.filter(
    (log) => filter === 'ALL' || log.severity === filter
  );

  const handleScan = (spike: boolean) => {
    const entry = runAnomalyScan(spike);
    setLastScanNotice(
      `Scan selesai (${entry.txId}): Severity ${entry.severity} · Risk Score ${entry.riskScore} · Action ${entry.action}`
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">
            Modul x/ai · Telemetri TPS, Latensi Blok, dan Deteksi Anomali Mempool
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
            AI Monitor &amp; Performance Telemetry
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleScan(false)}
            className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            Jalankan Scan Normal
          </button>
          <button
            type="button"
            onClick={() => handleScan(true)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Simulasi Spike Anomali
          </button>
        </div>
      </div>

      {lastScanNotice && (
        <div className="px-4 py-3 rounded-lg border border-sky-500/30 bg-sky-500/10 text-xs text-sky-200">
          {lastScanNotice}
        </div>
      )}

      {/* Performance Graphs */}
      <PerformanceCharts data={state.performanceHistory} />

      {/* Anomaly Log Table */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">Log Deteksi Anomali (x/ai)</h3>
            <p className="text-xs text-slate-400">
              Menampilkan {filteredLogs.length} dari {state.anomalyLogs.length} hasil inspeksi
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#0B1120] border border-slate-800 rounded-lg self-start">
            {(['ALL', 'NOMINAL', 'WARNING', 'ANOMALY'] as SeverityFilter[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === item
                    ? 'bg-slate-800 text-slate-50'
                    : 'text-slate-400 hover:text-slate-200'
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
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 font-medium">Tx ID</th>
                <th className="py-3 px-4 font-medium">Severity</th>
                <th className="py-3 px-4 font-medium text-right">Risk Score</th>
                <th className="py-3 px-4 font-medium">Aksi Oracle</th>
                <th className="py-3 px-4 font-medium">Alasan Deteksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    Tidak ada log untuk filter {filter}.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-mono text-slate-200 whitespace-nowrap">
                      {log.txId}
                    </td>
                    <td
                      className={`py-3 px-4 font-mono font-semibold whitespace-nowrap ${
                        log.severity === 'ANOMALY'
                          ? 'text-red-400'
                          : log.severity === 'WARNING'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {log.severity}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-100 whitespace-nowrap">
                      {log.riskScore.toFixed(3)}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{log.reason}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
