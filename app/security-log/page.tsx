'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { type SecurityLogEntry } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

const CATEGORIES: Array<'ALL' | SecurityLogEntry['category']> = [
  'ALL',
  'PIN_FAIL',
  'PIN_LOCK',
  'FREEZE',
  'UNFREEZE',
  'LIMIT_CHANGE',
  'MINT_FAIL',
  'SPAM_DETECTED',
  'DOUBLE_SPEND_BLOCKED',
  'INVALID_ADDRESS',
  'SESSION_LOCK',
  'LOGIN',
];

export default function SecurityLogPage() {
  const { state } = useDevnet();
  const [filterCat, setFilterCat] = useState<'ALL' | SecurityLogEntry['category']>('ALL');

  const logs = useMemo(() => {
    const list = state.securityLogs ?? [];
    if (filterCat === 'ALL') return list;
    return list.filter((l) => l.category === filterCat);
  }, [state.securityLogs, filterCat]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Log Keamanan Permanen (Tidak Bisa Dihapus) · 10 Lapis Proteksi Chain
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Log Keamanan INFINITY CHAIN ({(state.securityLogs ?? []).length})
          </h1>
        </div>
        <Link
          href="/wallet/backup"
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg whitespace-nowrap self-start"
        >
          Kelola PIN, Whitelist &amp; Freeze →
        </Link>
      </div>

      {/* Filter Kategori */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-mono border transition-colors ${
              filterCat === cat
                ? 'bg-sky-500/15 border-sky-500/50 text-sky-400 font-semibold'
                : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-muted)] hover:border-sky-500/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </section>

      {/* Tabel Log Keamanan */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Catatan Kejadian Keamanan ({logs.length})
          </h2>
          <span className="text-[11px] font-mono text-[var(--text-muted)]">Append-Only Immutable</span>
        </div>

        {logs.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--text-muted)]">
            Belum ada log keamanan untuk kategori <strong>{filterCat}</strong>.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Waktu</th>
                  <th className="py-3 px-4 font-medium">Kategori</th>
                  <th className="py-3 px-4 font-medium">Severity</th>
                  <th className="py-3 px-4 font-medium">Wallet</th>
                  <th className="py-3 px-4 font-medium">Detail Kejadian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {logs.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                      {new Date(entry.timestamp).toLocaleString('id-ID')}
                    </td>
                    <td className="py-3 px-4 font-mono text-sky-400 whitespace-nowrap">
                      {entry.category}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                          entry.severity === 'CRITICAL'
                            ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                            : entry.severity === 'WARNING'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {entry.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                      {entry.walletAddress.slice(0, 18)}...
                    </td>
                    <td className="py-3 px-4">{entry.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
