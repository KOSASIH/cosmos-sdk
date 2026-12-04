'use client';

import React from 'react';
import type { PerformancePoint } from '@/lib/devnet-store';

export function PerformanceCharts({ data }: { data: PerformancePoint[] }) {
  if (data.length === 0) {
    return (
      <div className="p-6 border border-slate-800 rounded-xl bg-[#0F172A] text-sm text-slate-400">
        Belum ada data telemetri performa.
      </div>
    );
  }

  const width = 640;
  const height = 210;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 16;
  const padBottom = 28;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const tpsValues = data.map((d) => d.tps);
  const minTps = Math.max(0, Math.min(...tpsValues) - 250);
  const maxTps = Math.max(...tpsValues) + 250;
  const tpsRange = Math.max(1, maxTps - minTps);

  const latencyValues = data.map((d) => d.blockTimeMs);
  const minLat = Math.max(0, Math.min(...latencyValues) - 100);
  const maxLat = Math.max(...latencyValues) + 100;
  const latRange = Math.max(1, maxLat - minLat);

  const toX = (idx: number) =>
    padLeft + (data.length === 1 ? plotW / 2 : (idx / (data.length - 1)) * plotW);

  const tpsPoints = data
    .map((d, idx) => {
      const x = toX(idx);
      const y = padTop + plotH - ((d.tps - minTps) / tpsRange) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const tpsArea = `${padLeft},${padTop + plotH} ${tpsPoints} ${toX(data.length - 1).toFixed(
    1
  )},${padTop + plotH}`;

  const latPoints = data
    .map((d, idx) => {
      const x = toX(idx);
      const y = padTop + plotH - ((d.blockTimeMs - minLat) / latRange) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* TPS Throughput Chart */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Throughput Jaringan (TPS)</h2>
            <p className="text-xs text-slate-400">
              {data.length} blok terakhir · Modul optimasi performa
            </p>
          </div>
          <span className="text-lg font-mono tabular-nums font-semibold text-sky-400">
            {data[data.length - 1].tps.toLocaleString()} TPS
          </span>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Grafik Throughput TPS per blok"
        >
          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const labelVal = Math.round(minTps + tpsRange * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#1E293B"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          <polygon points={tpsArea} fill="rgba(56, 189, 248, 0.12)" />
          <polyline
            fill="none"
            stroke="#38BDF8"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={tpsPoints}
          />

          {data.map((d, idx) => {
            const x = toX(idx);
            const y = padTop + plotH - ((d.tps - minTps) / tpsRange) * plotH;
            return (
              <g key={d.height}>
                <circle cx={x} cy={y} r="3" fill="#0B1120" stroke="#38BDF8" strokeWidth="2" />
                {(idx === 0 || idx === data.length - 1 || idx % 3 === 0) && (
                  <text
                    x={x}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    #{d.height}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </section>

      {/* Block Time Latency Chart */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">Latensi Finalitas Blok (ms)</h2>
            <p className="text-xs text-slate-400">
              {data.length} blok terakhir · Target &lt; 1,000 ms
            </p>
          </div>
          <span className="text-lg font-mono tabular-nums font-semibold text-emerald-400">
            {data[data.length - 1].blockTimeMs} ms
          </span>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          role="img"
          aria-label="Grafik Latensi Blok dalam milidetik"
        >
          {[0, 0.5, 1].map((ratio) => {
            const y = padTop + plotH * (1 - ratio);
            const labelVal = Math.round(minLat + latRange * ratio);
            return (
              <g key={ratio}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#1E293B"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          <polyline
            fill="none"
            stroke="#22C55E"
            strokeWidth="2.5"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={latPoints}
          />

          {data.map((d, idx) => {
            const x = toX(idx);
            const y = padTop + plotH - ((d.blockTimeMs - minLat) / latRange) * plotH;
            return (
              <g key={d.height}>
                <circle cx={x} cy={y} r="3" fill="#0B1120" stroke="#22C55E" strokeWidth="2" />
                {(idx === 0 || idx === data.length - 1 || idx % 3 === 0) && (
                  <text
                    x={x}
                    y={height - 6}
                    textAnchor="middle"
                    className="fill-slate-500 text-[10px] font-mono"
                  >
                    #{d.height}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </section>
    </div>
  );
}
