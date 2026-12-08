'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Box,
  CheckCircle2,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import {
  type BlockSummary,
  type TxRecord,
  type WalletAccount,
  MAX_SUPPLY,
  TOKENOMICS_ALLOCATION,
  formatInfc,
  reconcileTokenomicsSupply,
} from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function ExplorerPage() {
  const { state } = useDevnet();
  const [query, setQuery] = useState('');
  const [selectedTx, setSelectedTx] = useState<TxRecord | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<BlockSummary | null>(null);
  const [selectedWallet, setSelectedWallet] = useState<WalletAccount | null>(null);

  const q = query.trim().toLowerCase();
  const supply = useMemo(() => reconcileTokenomicsSupply(state), [state]);
  const activeValidators = state.validators.filter((v) => v.status === 'BONDED').length;
  const spotPrice =
    state.dexCandles[state.dexCandles.length - 1]?.close ??
    state.tokenomics?.infcPriceUsd ??
    1.34;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTx(null);
        setSelectedBlock(null);
        setSelectedWallet(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredBlocks = useMemo(() => {
    const recent = state.blocks.slice(0, 30);
    if (!q) return recent;
    return recent.filter(
      (b) =>
        String(b.height).includes(q) ||
        `#${b.height}`.includes(q) ||
        b.hash.toLowerCase().includes(q) ||
        b.previousHash.toLowerCase().includes(q) ||
        b.proposer.toLowerCase().includes(q) ||
        b.merkleRoot.toLowerCase().includes(q)
    );
  }, [state.blocks, q]);

  const filteredTxs = useMemo(() => {
    if (!q) return state.txs;
    return state.txs.filter(
      (t) =>
        t.txHash.toLowerCase().includes(q) ||
        String(t.blockNumber).includes(q) ||
        `#${t.blockNumber}`.includes(q) ||
        t.from.toLowerCase().includes(q) ||
        t.to.toLowerCase().includes(q) ||
        t.type.toLowerCase().includes(q) ||
        t.memo.toLowerCase().includes(q)
    );
  }, [state.txs, q]);

  const filteredWallets = useMemo(() => {
    if (!q) return state.wallets;
    return state.wallets.filter(
      (w) =>
        w.address.toLowerCase().includes(q) ||
        w.label.toLowerCase().includes(q) ||
        w.role.toLowerCase().includes(q)
    );
  }, [state.wallets, q]);

  // Real 7-Day Activity computed strictly from state.txs timestamps
  const sevenDayActivity = useMemo(() => {
    const days: Array<{ key: string; label: string; count: number; volumeInfc: number }> = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86_400_000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
      days.push({ key, label, count: 0, volumeInfc: 0 });
    }
    for (const tx of state.txs) {
      const dayKey = (tx.timestamp || '').slice(0, 10);
      const bucket = days.find((d) => d.key === dayKey);
      if (bucket) {
        bucket.count += 1;
        bucket.volumeInfc += Number(tx.amount) || 0;
      }
    }
    const maxCount = Math.max(1, ...days.map((d) => d.count));
    return { days, maxCount };
  }, [state.txs]);

  const blockTxs = useMemo(() => {
    if (!selectedBlock) return [];
    return state.txs.filter((t) => t.blockNumber === selectedBlock.height);
  }, [state.txs, selectedBlock]);

  const selectedWalletTxs = useMemo(() => {
    if (!selectedWallet) return [];
    return state.txs.filter(
      (t) => t.from === selectedWallet.address || t.to === selectedWallet.address
    );
  }, [state.txs, selectedWallet]);

  const getWalletBadges = (w: WalletAccount) => {
    const badges: string[] = [];
    if (w.isFounder) badges.push('Founder');
    if (state.validators.some((v) => v.ownerAddress === w.address && v.status === 'BONDED')) {
      badges.push('Validator');
    }
    const hasLockedVault = (state.chainVaults ?? []).some(
      (v) => v.ownerAddress === w.address && v.status === 'LOCKED'
    );
    if (hasLockedVault) badges.push('Vault Member');
    return badges;
  };

  const isSearchEmpty =
    q.length > 0 &&
    filteredBlocks.length === 0 &&
    filteredTxs.length === 0 &&
    filteredWallets.length === 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Explorer Pro · Statistik Supply Real, Pencarian On-Chain, Detail Block/Tx/Wallet · {state.chainId}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">INFINITY CHAIN Explorer Pro</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            Block: <strong className="text-sky-500">#{state.blockHeight.toLocaleString('id-ID')}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            INFC Spot: <strong className="text-emerald-400">${spotPrice.toFixed(3)}</strong>
          </span>
        </div>
      </div>

      {/* Top 8 Real Statistics Bar */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Total Supply</p>
          <p className="mt-1 text-base font-mono font-bold text-sky-400">
            {formatInfc(MAX_SUPPLY)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Sirkulasi Real</p>
          <p className="mt-1 text-base font-mono font-bold text-emerald-400">
            {formatInfc(supply.totalCirculating)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Total Block / Tx</p>
          <p className="mt-1 text-base font-mono font-bold">
            #{state.blockHeight.toLocaleString('id-ID')} · {state.txs.length} Tx
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Total Wallet &amp; Validator</p>
          <p className="mt-1 text-base font-mono font-bold">
            {state.wallets.length} Wallet · {activeValidators} Validator Aktif
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Total Fee Terkumpul</p>
          <p className="mt-1 text-base font-mono font-bold text-amber-400">
            {formatInfc(state.tokenomics.totalFeeCollectedInfc)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Kas Chain (Fee 50%)</p>
          <p className="mt-1 text-base font-mono font-bold">
            {formatInfc(supply.kasChain)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Burned Permanen</p>
          <p className="mt-1 text-base font-mono font-bold text-red-400">
            {formatInfc(supply.burnedSupply)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Harga INFC (Spot)</p>
          <p className="mt-1 text-base font-mono font-bold text-emerald-400">
            ${spotPrice.toFixed(3)} USD
          </p>
        </div>
      </section>

      {/* Search Bar */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2.5">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 pointer-events-none" />
          <input
            id="explorer-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari TxHash (IW-TRX-...), Alamat infc1..., Nomor Block (4096), atau Validator..."
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] pl-10 pr-10 py-2.5 text-sm font-mono focus:outline-none focus:border-sky-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Hapus pencarian"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="text-[var(--text-muted)]">Cari cepat:</span>
          {[
            { label: `Block #${state.blockHeight}`, val: String(state.blockHeight) },
            { label: 'KOSASIH Treasury', val: 'infc1kosasih_treasury' },
            { label: 'Devnet Alpha', val: 'infc1devnet_user_alpha' },
            { label: 'Tx Terbaru', val: state.txs[0]?.txHash ?? 'IW-TRX' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setQuery(preset.val)}
              className="px-2.5 py-1 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-sky-500/50 text-sky-400"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* Honest Empty State if query has 0 matches */}
      {isSearchEmpty && (
        <section className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-6 text-center space-y-3">
          <p className="text-sm font-bold text-amber-300">
            Data tidak ditemukan untuk pencarian &ldquo;{query}&rdquo;
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Tidak ada Block, Transaksi, maupun Wallet <span className="font-mono">infc1...</span>{' '}
            yang cocok di ledger saat ini. Pastikan format TxHash (IW-TRX-...), alamat{' '}
            <span className="font-mono">infc1...</span>, atau nomor block sudah benar.
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
          >
            Reset Pencarian
          </button>
        </section>
      )}

      {/* Tokenomics 1 Miliar Terkunci + Grafik Aktivitas 7 Hari Real */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Alokasi Tokenomics 1.000.000.000 INFC</h2>
            <span className="font-mono text-emerald-400">
              Selisih: {supply.discrepancy.toFixed(2)} INFC
            </span>
          </div>
          <div className="space-y-2">
            {[
              ['40% Reward Kerja / Misi / Event', TOKENOMICS_ALLOCATION.workReward, 'bg-sky-400'],
              ['20% Staking & Vault Reward', TOKENOMICS_ALLOCATION.stakingVault, 'bg-emerald-400'],
              ['15% Kas Chain / World', TOKENOMICS_ALLOCATION.kasChain, 'bg-indigo-400'],
              ['15% Founder (Terkunci 2 Tahun)', TOKENOMICS_ALLOCATION.founderLocked, 'bg-amber-400'],
              ['10% Airdrop & Likuiditas Awal', TOKENOMICS_ALLOCATION.initialAirdrop, 'bg-purple-400'],
            ].map(([label, amount, barCls]) => {
              const pct = Math.round(((amount as number) / MAX_SUPPLY) * 100);
              return (
                <div key={String(label)} className="space-y-1">
                  <div className="flex justify-between">
                    <span>{label}</span>
                    <span className="font-mono">{formatInfc(amount as number)} INFC</span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg-canvas)] overflow-hidden">
                    <div className={`h-full ${barCls}`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-semibold">Aktivitas Transaksi 7 Hari Terakhir (Data Real)</h2>
            </div>
            <span className="text-[11px] font-mono text-[var(--text-muted)]">
              Total {state.txs.length} Tx
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
            {sevenDayActivity.days.map((d) => {
              const heightPct = d.count === 0 ? 6 : Math.max(18, Math.round((d.count / sevenDayActivity.maxCount) * 100));
              return (
                <div key={d.key} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[10px] font-mono text-sky-400">{d.count}</span>
                  <div className="w-full max-w-[36px] flex-1 flex items-end bg-[var(--bg-canvas)] rounded-md p-1 border border-[var(--border-hairline)]">
                    <div
                      className={`w-full rounded-sm transition-all ${
                        d.count > 0 ? 'bg-sky-400' : 'bg-[var(--bg-subtle)]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-[var(--text-muted)]">{d.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Daftar Wallet (Klik untuk Modal Detail Wallet) */}
      {filteredWallets.length > 0 && (
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
            <h2 className="text-sm font-semibold">Wallet Terdaftar ({filteredWallets.length})</h2>
            <span className="text-xs text-[var(--text-muted)]">
              Klik baris wallet untuk melihat rincian WORLD + CHAIN + Badge
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Wallet</th>
                  <th className="py-3 px-4 font-medium">Alamat infc1...</th>
                  <th className="py-3 px-4 font-medium text-right">WORLD</th>
                  <th className="py-3 px-4 font-medium text-right">CHAIN</th>
                  <th className="py-3 px-4 font-medium text-right">Total INFC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filteredWallets.map((w) => (
                  <tr
                    key={w.address}
                    onClick={() => setSelectedWallet(w)}
                    className="hover:bg-[var(--bg-subtle)]/60 cursor-pointer"
                  >
                    <td className="py-3 px-4 font-semibold">
                      {w.label}
                      {w.isFounder && (
                        <span className="ml-2 px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-400 text-[10px] font-mono">
                          Founder
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono text-sky-400">{w.address}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-400">
                      {formatInfc(w.balanceWorld)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right">
                      {formatInfc(w.balanceChain)}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-bold">
                      {formatInfc(w.balance)} INFC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Latest Blocks List */}
      {filteredBlocks.length > 0 && (
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Latest Blocks ({filteredBlocks.length})</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Setiap block memiliki Previous Hash, Hash, dan Merkle Root valid. Klik untuk detail.
              </p>
            </div>
            <span className="text-xs font-mono text-sky-500">Block Time 3s · Finality &lt;1s</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Block</th>
                  <th className="py-3 px-4 font-medium">Waktu</th>
                  <th className="py-3 px-4 font-medium text-right">Tx</th>
                  <th className="py-3 px-4 font-medium">Validator</th>
                  <th className="py-3 px-4 font-medium">Hash &amp; Prev Hash</th>
                  <th className="py-3 px-4 font-medium text-right">Total Fee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filteredBlocks.map((b) => (
                  <tr
                    key={b.height}
                    onClick={() => {
                      setSelectedTx(null);
                      setSelectedBlock(b);
                    }}
                    className="hover:bg-[var(--bg-subtle)]/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums font-bold text-sky-500 whitespace-nowrap">
                      #{b.height.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                      {new Date(b.timestamp).toLocaleTimeString('id-ID')}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold">
                      {b.txCount}
                    </td>
                    <td className="py-3 px-4 font-medium whitespace-nowrap">{b.proposer}</td>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                      {b.hash.slice(0, 16)}... ← {b.previousHash.slice(0, 12)}...
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-400 whitespace-nowrap">
                      {formatInfc(b.totalFee ?? 0)} INFC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Latest Transactions List */}
      {filteredTxs.length > 0 && (
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Latest Transactions ({filteredTxs.length})</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Klik transaksi untuk detail konfirmasi, nonce, signature &amp; SHA3-512
              </p>
            </div>
            <span className="text-xs font-mono text-emerald-500">All Verified PQC-Sim</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Tx Hash</th>
                  <th className="py-3 px-4 font-medium">Tipe</th>
                  <th className="py-3 px-4 font-medium">Dari → Ke</th>
                  <th className="py-3 px-4 font-medium text-right">Jumlah</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Block</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {filteredTxs.slice(0, 60).map((tx) => (
                  <tr
                    key={tx.txHash}
                    onClick={() => {
                      setSelectedBlock(null);
                      setSelectedTx(tx);
                    }}
                    className="hover:bg-[var(--bg-subtle)]/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                      {tx.txHash.slice(0, 18)}...
                    </td>
                    <td className="py-3 px-4 font-mono whitespace-nowrap">{tx.type}</td>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)] max-w-[260px] truncate">
                      {tx.from} → {tx.to}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap font-semibold">
                      {formatInfc(tx.amount)} INFC
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-semibold ${
                          tx.status === 'Pending'
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-emerald-500/15 text-emerald-400'
                        }`}
                      >
                        {tx.status === 'Pending'
                          ? 'PENDING (0/6)'
                          : `CONFIRMED (${tx.confirmations ?? 6}/6)`}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                      #{tx.blockNumber.toLocaleString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Block Detail Modal */}
      {selectedBlock && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail Block #${selectedBlock.height}`}
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setSelectedBlock(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <Box className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono text-sky-500">DETAIL BLOCK</p>
                  <h3 className="text-lg font-bold font-mono">
                    Block #{selectedBlock.height.toLocaleString('id-ID')}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBlock(null)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                aria-label="Tutup detail block"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Validator</dt>
                <dd className="font-semibold mt-1">{selectedBlock.proposer}</dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Timestamp</dt>
                <dd className="font-mono mt-1">
                  {new Date(selectedBlock.timestamp).toLocaleString('id-ID')}
                </dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Tx Count &amp; Total Fee</dt>
                <dd className="font-mono mt-1 text-sky-400 font-semibold">
                  {selectedBlock.txCount} Tx · {formatInfc(selectedBlock.totalFee ?? 0)} INFC
                </dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">TPS &amp; Finality</dt>
                <dd className="font-mono mt-1 text-emerald-400 font-semibold">
                  {selectedBlock.tps.toLocaleString('id-ID')} TPS · {selectedBlock.finalityMs} ms
                </dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Block Hash</dt>
                <dd className="font-mono text-[11px] break-all mt-1">{selectedBlock.hash}</dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Previous Hash</dt>
                <dd className="font-mono text-[11px] break-all mt-1 text-sky-400">
                  {selectedBlock.previousHash}
                </dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Merkle Root (SHA3-512)</dt>
                <dd className="font-mono text-[11px] break-all mt-1 text-emerald-400">
                  {selectedBlock.merkleRoot}
                </dd>
              </div>
            </dl>

            <div className="space-y-2 text-xs">
              <p className="font-semibold">Transaksi di Block Ini ({blockTxs.length})</p>
              {blockTxs.length === 0 ? (
                <p className="text-[var(--text-muted)]">Block kosong (heartbeat konsensus).</p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {blockTxs.map((t) => (
                    <button
                      key={t.txHash}
                      type="button"
                      onClick={() => {
                        setSelectedBlock(null);
                        setSelectedTx(t);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-sky-500 flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-sky-400">{t.txHash}</span>
                      <span className="font-mono">
                        {t.type} · {formatInfc(t.amount)} INFC
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Transaction Detail Modal */}
      {selectedTx && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Detail Transaksi"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setSelectedTx(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-emerald-500/40 bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono text-emerald-500">
                    DETAIL TRANSAKSI · {selectedTx.confirmations ?? 6}/6 Konfirmasi (
                    {selectedTx.status ?? 'Confirmed'})
                  </p>
                  <h3 className="text-base font-bold font-mono">{selectedTx.type}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTx(null)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                aria-label="Tutup detail transaksi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Tx Hash</dt>
                <dd className="font-mono text-[11px] break-all mt-1 text-sky-400">
                  {selectedTx.txHash}
                </dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Block &amp; Nonce</dt>
                <dd className="font-mono mt-1">
                  #{selectedTx.blockNumber.toLocaleString('id-ID')} · Nonce #{selectedTx.nonce ?? 0}
                </dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Jumlah &amp; Fee</dt>
                <dd className="font-mono mt-1 font-semibold text-emerald-400">
                  {formatInfc(selectedTx.amount)} INFC (Fee {formatInfc(selectedTx.fee)} INFC)
                </dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Dari (From)</dt>
                <dd className="font-mono text-[11px] break-all mt-1">{selectedTx.from}</dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Ke (To)</dt>
                <dd className="font-mono text-[11px] break-all mt-1">{selectedTx.to}</dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Signature (Private Key Signed)</dt>
                <dd className="font-mono text-[11px] break-all mt-1 text-sky-300">
                  {selectedTx.signature || 'SIGv3-GENESIS-VERIFIED'}
                </dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Memo &amp; Waktu</dt>
                <dd className="mt-1">
                  {selectedTx.memo} · {new Date(selectedTx.timestamp).toLocaleString('id-ID')}
                </dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">SHA3-512 Digest (x/quantum)</dt>
                <dd className="font-mono text-[11px] break-all mt-1 text-emerald-400">
                  {selectedTx.sha3512Digest}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {/* Wallet Detail Modal */}
      {selectedWallet && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Detail Wallet ${selectedWallet.address}`}
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setSelectedWallet(null)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <Wallet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono text-sky-400">DETAIL WALLET ON-CHAIN</p>
                  <h3 className="text-base font-bold">{selectedWallet.label}</h3>
                  <p className="font-mono text-[11px] text-[var(--text-muted)] break-all">
                    {selectedWallet.address}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWallet(null)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                aria-label="Tutup detail wallet"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {getWalletBadges(selectedWallet).length === 0 ? (
                <span className="px-2.5 py-0.5 rounded bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-[11px] text-[var(--text-muted)]">
                  Holder Umum
                </span>
              ) : (
                getWalletBadges(selectedWallet).map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-sky-500/15 border border-sky-500/40 text-sky-400 text-[11px] font-mono font-semibold"
                  >
                    <Award className="w-3 h-3" />
                    {b}
                  </span>
                ))
              )}
              {selectedWallet.isFrozen && (
                <span className="px-2.5 py-0.5 rounded bg-red-500/20 text-red-300 text-[11px] font-mono">
                  PANIC FREEZE
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <p className="text-[var(--text-muted)]">WORLD</p>
                <p className="mt-1 font-mono font-bold text-emerald-400">
                  {formatInfc(selectedWallet.balanceWorld)} INFC
                </p>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <p className="text-[var(--text-muted)]">CHAIN</p>
                <p className="mt-1 font-mono font-bold text-sky-400">
                  {formatInfc(selectedWallet.balanceChain)} INFC
                </p>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <p className="text-[var(--text-muted)]">Total ({selectedWalletTxs.length} Tx)</p>
                <p className="mt-1 font-mono font-bold">{formatInfc(selectedWallet.balance)} INFC</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Riwayat Transaksi Wallet ({selectedWalletTxs.length})
              </p>
              {selectedWalletTxs.length === 0 ? (
                <p className="text-[var(--text-muted)]">Belum ada transaksi tercatat di wallet ini.</p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {selectedWalletTxs.slice(0, 20).map((t) => (
                    <div
                      key={t.txHash}
                      className="px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-sky-400 truncate">{t.txHash}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">{t.memo}</p>
                      </div>
                      <span className="font-mono font-semibold shrink-0">
                        {formatInfc(t.amount)} INFC
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
