'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Box, CheckCircle2, Search, X } from 'lucide-react';
import type { BlockSummary, TxRecord } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function ExplorerPage() {
  const { state } = useDevnet();
  const [query, setQuery] = useState('');
  const [selectedTx, setSelectedTx] = useState<TxRecord | null>(null);
  const [selectedBlock, setSelectedBlock] = useState<BlockSummary | null>(null);

  const q = query.trim().toLowerCase();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedTx(null);
        setSelectedBlock(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredBlocks = useMemo(() => {
    const recent = state.blocks.slice(0, 25);
    if (!q) return recent;
    return recent.filter(
      (b) =>
        String(b.height).includes(q) ||
        `#${b.height}`.includes(q) ||
        b.hash.toLowerCase().includes(q) ||
        b.proposer.toLowerCase().includes(q) ||
        b.sha3512Root.toLowerCase().includes(q)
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
        t.sha3512Digest.toLowerCase().includes(q)
    );
  }, [state.txs, q]);

  const blockTxs = useMemo(() => {
    if (!selectedBlock) return [];
    return state.txs.filter((t) => t.blockNumber === selectedBlock.height);
  }, [state.txs, selectedBlock]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Explorer Pro · Cari Block / Tx Hash / Wallet Address · Chain {state.chainId}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">INFINITY CHAIN Explorer Pro</h1>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            Block: <strong className="text-sky-500">#{state.blockHeight.toLocaleString()}</strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
            Total Tx: <strong className="text-emerald-500">{state.txs.length}</strong>
          </span>
        </div>
      </div>

      {/* Search Bar */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-2.5">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 pointer-events-none" />
          <input
            id="explorer-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor Block (4096), Tx Hash (0x...), Wallet Address (infc1... / cosmos1...), atau Validator..."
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
            { label: 'Block Terbaru', val: String(state.blockHeight) },
            { label: 'KOSASIH Treasury', val: 'infc1kosasih_treasury' },
            { label: 'Devnet Alpha', val: 'infc1devnet_user_alpha' },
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

      {/* Latest Blocks List */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Latest Blocks ({filteredBlocks.length})</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Klik baris block mana saja untuk membuka detail popup block
            </p>
          </div>
          <span className="text-xs font-mono text-sky-500">Block Time 3s · Finality &lt;1s</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Block</th>
                <th className="py-3 px-4 font-medium">Time</th>
                <th className="py-3 px-4 font-medium text-right">Tx Count</th>
                <th className="py-3 px-4 font-medium">Validator</th>
                <th className="py-3 px-4 font-medium">Block Hash</th>
                <th className="py-3 px-4 font-medium text-right">TPS / Finality</th>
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
                    #{b.height.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                    {new Date(b.timestamp).toLocaleTimeString('id-ID')}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold">
                    {b.txCount} Tx
                  </td>
                  <td className="py-3 px-4 font-medium whitespace-nowrap">{b.proposer}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                    {b.hash.slice(0, 18)}...
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-500 whitespace-nowrap">
                    {b.tps.toLocaleString()} TPS · {b.finalityMs} ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Latest Transactions List */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold">Latest Transactions ({filteredTxs.length})</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Klik transaksi mana saja untuk melihat detail popup &amp; SHA3-512 digest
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
                <th className="py-3 px-4 font-medium">From → To</th>
                <th className="py-3 px-4 font-medium text-right">Amount</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Block</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filteredTxs.map((tx) => (
                <tr
                  key={tx.txHash}
                  onClick={() => {
                    setSelectedBlock(null);
                    setSelectedTx(tx);
                  }}
                  className="hover:bg-[var(--bg-subtle)]/60 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                    {tx.txHash.slice(0, 16)}...
                  </td>
                  <td className="py-3 px-4 font-mono whitespace-nowrap">{tx.type}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)] max-w-[260px] truncate">
                    {tx.from} → {tx.to}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap font-semibold">
                    {tx.amount.toLocaleString()} INFC
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-mono text-[11px] font-semibold">
                      SUCCESS
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                    #{tx.blockNumber.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Block Detail Popup Modal */}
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
          <div className="relative z-10 w-full max-w-xl rounded-2xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-500/40 flex items-center justify-center text-sky-400">
                  <Box className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono text-sky-500">BLOCK DETAIL</p>
                  <h3 className="text-lg font-bold font-mono">
                    Block #{selectedBlock.height.toLocaleString()}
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
                <dt className="text-[var(--text-muted)]">Validator Proposer</dt>
                <dd className="font-semibold mt-1">{selectedBlock.proposer}</dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Timestamp</dt>
                <dd className="font-mono mt-1">
                  {new Date(selectedBlock.timestamp).toLocaleString('id-ID')}
                </dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Tx Count &amp; TPS</dt>
                <dd className="font-mono mt-1 text-sky-500 font-semibold">
                  {selectedBlock.txCount} Tx · {selectedBlock.tps.toLocaleString()} TPS
                </dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Finality Time</dt>
                <dd className="font-mono mt-1 text-emerald-500 font-semibold">
                  {selectedBlock.finalityMs} ms (&lt;1s)
                </dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Block Hash</dt>
                <dd className="font-mono text-[11px] break-all mt-1">{selectedBlock.hash}</dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">SHA3-512 State Root (x/quantum)</dt>
                <dd className="font-mono text-[11px] break-all mt-1 text-emerald-400">
                  {selectedBlock.sha3512Root}
                </dd>
              </div>
            </dl>

            {blockTxs.length > 0 && (
              <div className="space-y-2 text-xs">
                <p className="font-semibold">Transaksi di Block Ini ({blockTxs.length})</p>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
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
                      <span className="font-mono text-sky-400">{t.txHash.slice(0, 18)}...</span>
                      <span className="font-mono">
                        {t.type} · {t.amount.toLocaleString()} INFC
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Transaction Detail Popup Modal */}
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
          <div className="relative z-10 w-full max-w-xl rounded-2xl border border-emerald-500/40 bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-mono text-emerald-500">
                    TRANSACTION DETAIL · STATUS: SUCCESS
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
                <dt className="text-[var(--text-muted)]">Block &amp; Timestamp</dt>
                <dd className="font-mono mt-1">
                  #{selectedTx.blockNumber.toLocaleString()} ·{' '}
                  {new Date(selectedTx.timestamp).toLocaleTimeString('id-ID')}
                </dd>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">Amount &amp; Fee</dt>
                <dd className="font-mono mt-1 font-semibold text-emerald-500">
                  {selectedTx.amount.toLocaleString()} INFC (Fee {selectedTx.fee} INFC)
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
                <dt className="text-[var(--text-muted)]">Memo</dt>
                <dd className="mt-1">{selectedTx.memo}</dd>
              </div>
              <div className="sm:col-span-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3">
                <dt className="text-[var(--text-muted)]">
                  SHA3-512 Digest (x/quantum ·{' '}
                  {selectedTx.pqcVerified ? 'PQC-Sim Verified' : 'Unverified'})
                </dt>
                <dd className="font-mono text-[11px] break-all mt-1 text-emerald-400">
                  {selectedTx.sha3512Digest}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
