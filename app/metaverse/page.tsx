'use client';

import React, { useMemo, useState } from 'react';
import { Crown, MapPin } from 'lucide-react';
import { useDevnet } from '@/lib/devnet-store';

export default function MetaversePage() {
  const { state, activeWallet, claimMetaverseLand } = useDevnet();
  const [selectedId, setSelectedId] = useState<string>(
    () => state.metaverseLands.find((l) => !l.ownerAddress)?.id ?? state.metaverseLands[0]?.id ?? ''
  );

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
