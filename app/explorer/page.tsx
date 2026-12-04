'use client';

import React, { useMemo, useState } from 'react';
import { useDevnet } from '@/lib/devnet-store';

export default function ExplorerPage() {
  const { state } = useDevnet();
  const [query, setQuery] = useState('');
  const [selectedTxHash, setSelectedTxHash] = useState<string | null>(null);

  const q = query.trim().toLowerCase();

  const filteredBlocks = useMemo(() => {
    const recent20 = state.blocks.slice(0, 20);
    if (!q) return recent20;
    return recent20.filter(
      (b) =>
        String(b.height).includes(q) ||
        b.hash.toLowerCase().includes(q) ||
        b.proposer.toLowerCase().includes(q)
    );
  }, [state.blocks, q]);

  const filteredTxs = useMemo(() => {
    if (!q) return state.txs;
    return state.txs.filter(
      (t) =>
        t.txHash.toLowerCase().includes(q) ||
        String(t.blockNumber).includes(q) ||
        t.from.toLowerCase().includes(q) ||
        t.to.toLowerCase().includes(q) ||
        t.sha3512Digest.toLowerCase().includes(q)
    );
  }, [state.txs, q]);

  const inspectedTx =
    state.txs.find((t) => t.txHash === selectedTxHash) ?? filteredTxs[0] ?? null;

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Block &amp; Transaction Explorer · Chain {state.chainId} · Verifikasi SHA3-512
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">INFINITY CHAIN Explorer</h1>
      </div>

      {/* Search Bar */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
        <label htmlFor="explorer-search" className="sr-only">
          Cari Block, Tx Hash, atau Alamat Wallet
        </label>
        <input
          id="explorer-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nomor block (misal 4096), Tx Hash (0x...), atau alamat infc1..."
          className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-4 py-2.5 text-sm font-mono focus:outline-none focus:border-sky-500"
        />
      </section>

      {/* Detail Transaksi Terpilih */}
      {inspectedTx && (
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Detail Transaksi Layer-1</h2>
            <span className="text-xs font-mono text-emerald-500">
              PQC Shield SHA3-512: {inspectedTx.pqcVerified ? 'VERIFIED (Simulasi)' : 'UNVERIFIED'}
            </span>
          </div>
          <dl className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <dt className="text-[var(--text-muted)]">Tx Hash</dt>
              <dd className="font-mono break-all mt-0.5">{inspectedTx.txHash}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Block Number &amp; Timestamp</dt>
              <dd className="font-mono tabular-nums mt-0.5">
                #{inspectedTx.blockNumber} · {new Date(inspectedTx.timestamp).toLocaleString('id-ID')}
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Dari</dt>
              <dd className="font-mono break-all mt-0.5">{inspectedTx.from}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Ke</dt>
              <dd className="font-mono break-all mt-0.5">{inspectedTx.to}</dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Jumlah &amp; Fee</dt>
              <dd className="font-mono tabular-nums mt-0.5">
                {inspectedTx.amount.toLocaleString()} INFC (Fee: {inspectedTx.fee} INFC)
              </dd>
            </div>
            <div>
              <dt className="text-[var(--text-muted)]">Memo</dt>
              <dd className="mt-0.5">{inspectedTx.memo}</dd>
            </div>
            <div className="md:col-span-2">
              <dt className="text-[var(--text-muted)]">SHA3-512 Digest (x/quantum)</dt>
              <dd className="font-mono text-[11px] break-all mt-0.5 p-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
                {inspectedTx.sha3512Digest}
              </dd>
            </div>
          </dl>
        </section>
      )}

      {/* List Transaksi */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">Transaksi ({filteredTxs.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Tx Hash</th>
                <th className="py-3 px-4 font-medium">Tipe</th>
                <th className="py-3 px-4 font-medium">Dari → Ke</th>
                <th className="py-3 px-4 font-medium text-right">Jumlah</th>
                <th className="py-3 px-4 font-medium text-right">Fee</th>
                <th className="py-3 px-4 font-medium text-right">Block</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filteredTxs.map((tx) => (
                <tr
                  key={tx.txHash}
                  onClick={() => setSelectedTxHash(tx.txHash)}
                  className="hover:bg-[var(--bg-subtle)]/60 cursor-pointer"
                >
                  <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                    {tx.txHash.slice(0, 16)}...
                  </td>
                  <td className="py-3 px-4 font-mono whitespace-nowrap">{tx.type}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)] max-w-[260px] truncate">
                    {tx.from} → {tx.to}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                    {tx.amount.toLocaleString()} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-[var(--text-muted)] whitespace-nowrap">
                    {tx.fee} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                    #{tx.blockNumber}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 20 Block Terakhir */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">20 Block Terakhir (Block Time 3s · Finality &lt;1s)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Height</th>
                <th className="py-3 px-4 font-medium">Block Hash</th>
                <th className="py-3 px-4 font-medium">Proposer</th>
                <th className="py-3 px-4 font-medium text-right">Tx</th>
                <th className="py-3 px-4 font-medium text-right">TPS</th>
                <th className="py-3 px-4 font-medium text-right">Finality</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filteredBlocks.map((b) => (
                <tr key={b.height} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4 font-mono tabular-nums font-semibold text-sky-500">
                    #{b.height}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)]">
                    {b.hash.slice(0, 18)}...
                  </td>
                  <td className="py-3 px-4">{b.proposer}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">{b.txCount}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">
                    {b.tps.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-500">
                    {b.finalityMs} ms
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
