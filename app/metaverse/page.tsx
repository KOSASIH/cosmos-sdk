'use client';

import React, { useMemo, useState } from 'react';
import { Crown, MapPin } from 'lucide-react';
import { useDevnet } from '@/lib/devnet-store';

interface Landmark3D {
  id: string;
  name: string;
  coord: string;
  district: string;
  elevation: string;
  tvlInfc: string;
  owner: string;
  description: string;
  accent: string;
  gridTargetId: string;
}

const LANDMARKS_3D: Landmark3D[] = [
  {
    id: 'lm-genesis-city',
    name: 'Genesis City',
    coord: 'A1 – B2',
    district: 'Citadel Core · Sector 01',
    elevation: '420m Citadel Tower',
    tvlInfc: '52,000,000 INFC',
    owner: 'KOSASIH Treasury',
    description:
      'Ibu kota Layer-1 INFINITY CHAIN tempat Genesis Block #1 dicetak dengan keamanan CometBFT + PQC ML-DSA-65.',
    accent: 'from-sky-500/30 to-indigo-600/30 border-sky-400/60',
    gridTargetId: 'land-0-0',
  },
  {
    id: 'lm-validator-island',
    name: 'Validator Island',
    coord: 'E1 – E2',
    district: 'Sentinel Ridge · Sector 02',
    elevation: '310m Consensus Spire',
    tvlInfc: '145,701,000 INFC',
    owner: '5 Genesis Validators',
    description:
      'Pulau konsensus bagi 5 node validator aktif (KOSASIH Genesis, Sentinel Prime, Quantum Guard, Infinity Node, Cosmos Pioneer).',
    accent: 'from-emerald-500/30 to-teal-600/30 border-emerald-400/60',
    gridTargetId: 'land-0-4',
  },
  {
    id: 'lm-dex-plaza',
    name: 'DEX Plaza',
    coord: 'C3',
    district: 'Infinity Liquidity Hub · Sector 03',
    elevation: '265m AMM Nexus',
    tvlInfc: '4,850,000 INFC',
    owner: 'Infinity AMM Pool',
    description:
      'Pusat likuiditas DEX Infinity Swap (INFC, INFT, ATOM, OSMO) dengan Burn Engine otomatis 0.1% setiap transaksi.',
    accent: 'from-amber-500/30 to-orange-600/30 border-amber-400/60',
    gridTargetId: 'land-2-2',
  },
];

export default function MetaversePage() {
  const { state, activeWallet, claimMetaverseLand } = useDevnet();
  const [selectedLandmarkId, setSelectedLandmarkId] = useState<string>(LANDMARKS_3D[0].id);
  const [selectedId, setSelectedId] = useState<string>(
    () => state.metaverseLands.find((l) => !l.ownerAddress)?.id ?? state.metaverseLands[0]?.id ?? ''
  );

  const selectedLandmark =
    LANDMARKS_3D.find((l) => l.id === selectedLandmarkId) ?? LANDMARKS_3D[0];

  const selectedLand =
    state.metaverseLands.find((l) => l.id === selectedId) ?? state.metaverseLands[0];

  const myLands = useMemo(
    () => state.metaverseLands.filter((l) => l.ownerAddress === activeWallet.address),
    [state.metaverseLands, activeWallet.address]
  );

  const claimedCount = state.metaverseLands.filter((l) => l.ownerAddress !== null).length;

  const landLeaderboard = useMemo(() => {
    const counts = new Map<
      string,
      { address: string; label: string; count: number; plots: string[] }
    >();
    for (const land of state.metaverseLands) {
      if (!land.ownerAddress) continue;
      const existing = counts.get(land.ownerAddress);
      if (existing) {
        existing.count += 1;
        existing.plots.push(land.coord);
      } else {
        counts.set(land.ownerAddress, {
          address: land.ownerAddress,
          label: land.ownerLabel ?? land.ownerAddress,
          count: 1,
          plots: [land.coord],
        });
      }
    }
    return Array.from(counts.values()).sort((a, b) => b.count - a.count);
  }, [state.metaverseLands]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            INFINITY METAVERSE (Grid 5x5) · Harga Klaim Tetap 1,000 INFC / Plot · PQC Verified Deed
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
            Infinity Metaverse World Map (5x5)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <div className="px-3.5 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            Terklaim:{' '}
            <span className="font-bold text-sky-500">
              {claimedCount}/{state.metaverseLands.length} Plot
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            Milik Anda:{' '}
            <span className="font-bold text-emerald-500">{myLands.length} Land</span>
          </div>
        </div>
      </section>

      {/* 3D-Style Map Preview: Genesis City, Validator Island, DEX Plaza */}
      <section className="rounded-2xl border border-sky-500/30 bg-[var(--bg-surface)] p-6 space-y-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-mono text-sky-400">3D-STYLE METAVERSE MAP PREVIEW</p>
            <h2 className="text-base font-bold">
              3 Zona Utama: Genesis City · Validator Island · DEX Plaza
            </h2>
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">
            Klik zona 3D untuk melihat detail &amp; fokus koordinat
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 3D Isometric Plane */}
          <div className="lg:col-span-7 rounded-xl bg-gradient-to-br from-[#060b16] via-[#0c1a30] to-[#081224] border border-sky-500/25 p-6 relative overflow-hidden">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 [perspective:900px]">
              {LANDMARKS_3D.map((lm, idx) => {
                const active = lm.id === selectedLandmark.id;
                return (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => {
                      setSelectedLandmarkId(lm.id);
                      setSelectedId(lm.gridTargetId);
                    }}
                    className={`group text-left rounded-xl border p-4 bg-gradient-to-br ${lm.accent} transition-all duration-300 cursor-pointer [transform:rotateX(12deg)_translateY(0px)] hover:[transform:rotateX(4deg)_translateY(-6px)] ${
                      active ? 'ring-2 ring-sky-400 shadow-2xl -translate-y-1' : 'opacity-85 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
                      <span>ZONE 0{idx + 1}</span>
                      <span>{lm.coord}</span>
                    </div>
                    <div className="my-3 h-14 rounded-lg bg-slate-950/60 border border-white/10 flex items-end justify-center gap-1.5 p-2 shadow-inner">
                      <span className="w-3 h-6 rounded-t bg-sky-400/80" />
                      <span className="w-3.5 h-10 rounded-t bg-sky-300" />
                      <span className="w-3 h-8 rounded-t bg-emerald-400/85" />
                      <span className="w-2.5 h-5 rounded-t bg-amber-400/80" />
                    </div>
                    <p className="text-sm font-bold text-white">{lm.name}</p>
                    <p className="text-[11px] text-slate-300 truncate">{lm.elevation}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Info Zona Terpilih */}
          <div className="lg:col-span-5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-5 space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sky-400 font-semibold">
                {selectedLandmark.district}
              </span>
              <span className="font-mono px-2 py-0.5 rounded bg-sky-500/15 text-sky-400">
                {selectedLandmark.coord}
              </span>
            </div>
            <h3 className="text-lg font-bold">{selectedLandmark.name}</h3>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              {selectedLandmark.description}
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[var(--border-hairline)]">
              <div>
                <span className="text-[var(--text-muted)] block">Pengelola</span>
                <span className="font-semibold">{selectedLandmark.owner}</span>
              </div>
              <div>
                <span className="text-[var(--text-muted)] block">Nilai Zona / TVL</span>
                <span className="font-mono font-semibold text-emerald-400">
                  {selectedLandmark.tvlInfc}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Peta 5x5 + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Peta Dunia Virtual 5x5 (A1 – E5)</h2>
            <div className="flex flex-wrap items-center gap-3 text-[11px]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/80" />
                Milik Anda
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-sky-500/70" />
                Pemilik Lain
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-[var(--bg-subtle)] border border-[var(--border-hairline)]" />
                Tersedia (1,000 INFC)
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2.5">
            {state.metaverseLands.map((land) => {
              const isMine = land.ownerAddress === activeWallet.address;
              const isClaimed = land.ownerAddress !== null;
              const isSelected = selectedLand?.id === land.id;

              return (
                <button
                  key={land.id}
                  type="button"
                  onClick={() => setSelectedId(land.id)}
                  className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[82px] ${
                    isSelected ? 'ring-2 ring-sky-400 ' : ''
                  }${
                    isMine
                      ? 'bg-emerald-500/15 border-emerald-500/50 hover:bg-emerald-500/20'
                      : isClaimed
                      ? 'bg-sky-500/10 border-sky-500/35 hover:bg-sky-500/20'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-sky-400'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-mono font-bold">{land.coord}</span>
                    <span
                      className={`text-[10px] font-mono ${
                        isMine
                          ? 'text-emerald-400'
                          : isClaimed
                          ? 'text-sky-400'
                          : 'text-[var(--text-muted)]'
                      }`}
                    >
                      {isMine ? 'ANDA' : isClaimed ? 'OWNED' : '1K'}
                    </span>
                  </div>
                  <div className="mt-2">
                    <p className="text-[10px] text-[var(--text-muted)] truncate">{land.district}</p>
                    <p className="text-[11px] font-medium truncate mt-0.5">
                      {land.ownerLabel ?? 'Tersedia'}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Inspector Plot & Tombol Klaim */}
        <section className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between space-y-5">
          {selectedLand && (
            <>
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-mono text-sky-500">KOORDINAT {selectedLand.coord}</p>
                    <h2 className="text-lg font-bold mt-0.5">{selectedLand.district}</h2>
                  </div>
                  <MapPin className="w-5 h-5 text-sky-500 shrink-0" />
                </div>

                <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Harga Klaim</span>
                    <span className="font-mono font-semibold text-amber-500">
                      {selectedLand.priceInfc.toLocaleString()} INFC
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Status Kepemilikan</span>
                    <span
                      className={`font-mono font-semibold ${
                        selectedLand.ownerAddress ? 'text-sky-500' : 'text-emerald-500'
                      }`}
                    >
                      {selectedLand.ownerAddress ? 'TERKLAIM' : 'TERSEDIA'}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Pemilik</span>
                    <span className="font-medium truncate max-w-[160px]">
                      {selectedLand.ownerLabel ?? 'Belum ada pemilik'}
                    </span>
                  </div>
                  {selectedLand.ownerAddress && (
                    <p className="font-mono text-[11px] text-[var(--text-muted)] break-all pt-1 border-t border-[var(--border-hairline)]">
                      {selectedLand.ownerAddress}
                    </p>
                  )}
                </div>

                <p className="text-xs text-[var(--text-muted)]">
                  Wallet aktif: <span className="font-medium text-[var(--text-primary)]">{activeWallet.label}</span>{' '}
                  (<span className="font-mono">{activeWallet.balance.toLocaleString()} INFC</span>)
                </p>
              </div>

              <button
                type="button"
                disabled={selectedLand.ownerAddress !== null}
                onClick={() => claimMetaverseLand(selectedLand.id)}
                className="w-full py-3 px-4 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                {selectedLand.ownerAddress !== null
                  ? `Plot ${selectedLand.coord} Sudah Dimiliki`
                  : `Klaim Land ${selectedLand.coord} (1,000 INFC)`}
              </button>
            </>
          )}
        </section>
      </div>

      {/* Land yang Sudah Dimiliki + Leaderboard Pemilik Tanah Terbanyak */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div>
            <h2 className="text-sm font-semibold">
              Land yang Sudah Dimiliki ({activeWallet.label})
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Daftar sertifikat tanah virtual milik wallet aktif saat ini
            </p>
          </div>

          {myLands.length === 0 ? (
            <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 text-xs text-[var(--text-muted)]">
              Wallet ini belum memiliki Land. Pilih plot bertanda &quot;Tersedia&quot; pada peta
              5x5 untuk klaim dengan 1,000 INFC.
            </div>
          ) : (
            <div className="space-y-2.5">
              {myLands.map((land) => (
                <div
                  key={land.id}
                  className="rounded-lg bg-[var(--bg-canvas)] border border-emerald-500/30 p-3.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-mono font-bold text-emerald-500">
                      Plot {land.coord} · {land.district}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Nilai: {land.priceInfc.toLocaleString()} INFC
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedId(land.id)}
                    className="px-3 py-1.5 rounded-md bg-[var(--bg-subtle)] text-[11px] font-medium hover:border-sky-500 border border-[var(--border-hairline)]"
                  >
                    Fokus
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              <div>
                <h2 className="text-sm font-semibold">Leaderboard Pemilik Tanah Terbanyak</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Peringkat penguasa lahan terbanyak di Infinity Metaverse 5x5
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Rank</th>
                  <th className="py-3 px-4 font-medium">Pemilik</th>
                  <th className="py-3 px-4 font-medium">Koordinat Land</th>
                  <th className="py-3 px-4 font-medium text-right">Jumlah Land</th>
                  <th className="py-3 px-4 font-medium text-right">Nilai Aset</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {landLeaderboard.map((row, idx) => (
                  <tr key={row.address} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="py-3 px-4 font-mono font-bold text-sky-500">#{idx + 1}</td>
                    <td className="py-3 px-4">
                      <p className="font-medium">{row.label}</p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)]">
                        {row.address}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                      {row.plots.join(', ')}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold text-emerald-500">
                      {row.count} Land
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right">
                      {(row.count * 1000).toLocaleString()} INFC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
