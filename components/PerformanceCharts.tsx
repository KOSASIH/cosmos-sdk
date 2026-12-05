'use client';

import React from 'react';
import type { BlockSummary, BurnRecord, ValidatorNode } from '@/lib/infinity_engine';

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

export function BurnEngineChart({
  burnHistory,
  totalBurned,
  maxSupply,
  onBurnNow,
}: {
  burnHistory: BurnRecord[];
  totalBurned: number;
  maxSupply: number;
  onBurnNow: () => void;
}) {
  const supplyAfterBurn = Math.max(0, Number((maxSupply - totalBurned).toFixed(4)));
  const dailyBurnRate = Number(Math.max(totalBurned > 0 ? totalBurned * 1.45 : 0, 0).toFixed(2));

  const pointsData =
    burnHistory.length > 0
      ? burnHistory.slice(-14)
      : [
          {
            id: 'genesis-0',
            source: 'MANUAL' as const,
            amountInfc: 0,
            totalBurnedAfter: 0,
            txHash: '0x0',
            memo: 'Genesis',
            timestamp: new Date().toISOString(),
          },
        ];

  const width = 620;
  const height = 190;
  const padLeft = 54;
  const padRight = 16;
  const padTop = 16;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxVal = Math.max(100, ...pointsData.map((d) => d.totalBurnedAfter));
  const toX = (idx: number) =>
    padLeft + (pointsData.length === 1 ? plotW / 2 : (idx / (pointsData.length - 1)) * plotW);
  const toY = (val: number) => padTop + plotH - (val / maxVal) * plotH;

  const linePoints = pointsData
    .map((d, i) => `${toX(i).toFixed(1)},${toY(d.totalBurnedAfter).toFixed(1)}`)
    .join(' ');
  const areaPoints = `${padLeft},${padTop + plotH} ${linePoints} ${toX(pointsData.length - 1).toFixed(1)},${padTop + plotH}`;

  return (
    <section className="rounded-xl border border-amber-500/30 bg-[var(--bg-surface)] p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold">Burn Engine &amp; Deflation Chart (INFC)</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Auto-Burn aktif: DEX Swap 0.1% · NFT Sale 0.5% · Transfer 0.01 INFC · Manual Burn
          </p>
        </div>
        <button
          type="button"
          onClick={onBurnNow}
          className="px-4 py-2 text-xs font-semibold text-amber-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap"
        >
          Burn Now (100 INFC)
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
          <p className="text-[var(--text-muted)]">Total Burned Live</p>
          <p className="mt-1 text-base font-mono tabular-nums font-bold text-amber-500">
            Total Burned: {totalBurned.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
          <p className="text-[var(--text-muted)]">Supply after burn</p>
          <p className="mt-1 text-base font-mono tabular-nums font-bold text-sky-500">
            {supplyAfterBurn.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
          <p className="text-[var(--text-muted)]">Burn Rate / Day</p>
          <p className="mt-1 text-base font-mono tabular-nums font-bold text-emerald-500">
            {dailyBurnRate.toLocaleString()} INFC / hari
          </p>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Burn Chart INFC">
        {[0, 0.5, 1].map((r) => {
          const y = padTop + plotH * (1 - r);
          return (
            <g key={r}>
              <line x1={padLeft} y1={y} x2={width - padRight} y2={y} stroke="var(--border-hairline)" strokeWidth="1" />
              <text x={padLeft - 8} y={y + 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
                {Math.round(maxVal * r).toLocaleString()}
              </text>
            </g>
          );
        })}
        <polygon points={areaPoints} fill="rgba(245, 158, 11, 0.16)" />
        <polyline fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinejoin="round" points={linePoints} />
        {pointsData.map((d, i) => (
          <circle key={d.id} cx={toX(i)} cy={toY(d.totalBurnedAfter)} r="3.5" fill="#F59E0B" />
        ))}
        {pointsData.map((d, i) =>
          i === 0 || i === pointsData.length - 1 || i % 3 === 0 ? (
            <text key={`${d.id}-lbl`} x={toX(i)} y={height - 6} textAnchor="middle" className="fill-slate-500 text-[10px] font-mono">
              {d.source}
            </text>
          ) : null
        )}
      </svg>
    </section>
  );
}
