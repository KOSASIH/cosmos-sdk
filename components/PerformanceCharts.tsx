'use client';

import React from 'react';
import type { BlockSummary, ValidatorNode } from '@/lib/infinity_engine';

export function PerformanceCharts({ blocks }: { blocks: BlockSummary[] }) {
  const ordered = [...blocks].slice(0, 14).reverse();
  if (ordered.length === 0) return null;

  const width = 620;
  const height = 200;
  const padLeft = 46;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const tpsVals = ordered.map((b) => b.tps);
  const minTps = Math.max(0, Math.min(...tpsVals) - 250);
  const maxTps = Math.max(...tpsVals) + 250;
  const tpsRange = Math.max(1, maxTps - minTps);

  const latVals = ordered.map((b) => b.finalityMs);
  const minLat = Math.max(0, Math.min(...latVals) - 80);
  const maxLat = Math.max(...latVals) + 80;
  const latRange = Math.max(1, maxLat - minLat);

  const toX = (idx: number) =>
    padLeft + (ordered.length === 1 ? plotW / 2 : (idx / (ordered.length - 1)) * plotW);

  const tpsPoints = ordered
    .map((b, i) => {
      const y = padTop + plotH - ((b.tps - minTps) / tpsRange) * plotH;
      return `${toX(i).toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const tpsArea = `${padLeft},${padTop + plotH} ${tpsPoints} ${toX(ordered.length - 1).toFixed(1)},${padTop + plotH}`;

  const latPoints = ordered
    .map((b, i) => {
      const y = padTop + plotH - ((b.finalityMs - minLat) / latRange) * plotH;
      return `${toX(i).toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
  const latArea = `${padLeft},${padTop + plotH} ${latPoints} ${toX(ordered.length - 1).toFixed(1)},${padTop + plotH}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <div>
            <h2 className="text-sm font-semibold">Grafik TPS (CometBFT + PQC)</h2>
            <p className="text-xs text-[var(--text-muted)]">
              {ordered.length} blok terakhir · Block time 3 detik
            </p>
          </div>
          <span className="text-lg font-mono tabular-nums font-semibold text-sky-500">
            {ordered[ordered.length - 1].tps.toLocaleString()} TPS
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Grafik TPS">
          {[0, 0.5, 1].map((r) => {
            const y = padTop + plotH * (1 - r);
            return (
              <g key={r}>
                <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="var(--border-hairline)" strokeWidth="1" />
                <text x={padLeft - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                  {Math.round(minTps + tpsRange * r)}
                </text>
              </g>
            );
          })}
          <polygon points={tpsArea} fill="rgba(56, 189, 248, 0.16)" />
          <polyline fill="none" stroke="#38BDF8" strokeWidth="2.5" strokeLinejoin="round" points={tpsPoints} />
          {ordered.map((b, i) =>
            i === 0 || i === ordered.length - 1 || i % 3 === 0 ? (
              <text key={b.height} x={toX(i)} y={height - 6} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                #{b.height}
              </text>
            ) : null
          )}
        </svg>
      </section>

      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <div>
            <h2 className="text-sm font-semibold">Grafik Latensi Finalitas (ms)</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Target finality &lt; 1 detik simulasi
            </p>
          </div>
          <span className="text-lg font-mono tabular-nums font-semibold text-emerald-500">
            {ordered[ordered.length - 1].finalityMs} ms
          </span>
        </div>

        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Grafik Latensi Finalitas">
          {[0, 0.5, 1].map((r) => {
            const y = padTop + plotH * (1 - r);
            return (
              <g key={r}>
                <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="var(--border-hairline)" strokeWidth="1" />
                <text x={padLeft - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                  {Math.round(minLat + latRange * r)}
                </text>
              </g>
            );
          })}
          <polygon points={latArea} fill="rgba(34, 197, 94, 0.14)" />
          <polyline fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinejoin="round" points={latPoints} />
          {ordered.map((b, i) =>
            i === 0 || i === ordered.length - 1 || i % 3 === 0 ? (
              <text key={b.height} x={toX(i)} y={height - 6} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
                #{b.height}
              </text>
            ) : null
          )}
        </svg>
      </section>
    </div>
  );
}

export function StakingDistributionChart({ validators }: { validators: ValidatorNode[] }) {
  const maxPower = Math.max(1, ...validators.map((v) => v.votingPower));
  const totalStaked = validators.reduce((s, v) => s + v.stakedByUser, 0);

  return (
    <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">Grafik Staking &amp; Voting Power Genesis</h2>
          <p className="text-xs text-[var(--text-muted)]">
            5 Genesis Validator PQC · APY 15% · Unbonding 14 hari
          </p>
        </div>
        <span className="text-xs font-mono tabular-nums text-sky-500 font-semibold">
          My Stake: {totalStaked.toLocaleString()} INFC
        </span>
      </div>

      <div className="space-y-3">
        {validators.map((val) => {
          const pct = Math.round((val.votingPower / maxPower) * 100);
          return (
            <div key={val.operatorAddress} className="space-y-1">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-medium truncate">
                  {val.moniker}{' '}
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    · {val.pqcAlgorithm}
                  </span>
                </span>
                <span className="font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                  {val.votingPower.toLocaleString()} INFC · {val.status}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    val.status === 'JAILED' ? 'bg-red-500' : 'bg-sky-500'
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
