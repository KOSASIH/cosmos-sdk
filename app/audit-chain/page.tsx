'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, FileSearch, ShieldAlert, ShieldCheck, Terminal } from 'lucide-react';
import {
  FOUNDER_ADDRESS,
  FOUNDER_USERNAME,
  formatInfc,
  runComprehensiveChainAudit,
} from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function AuditChainPage() {
  const { state, activeWallet, setActiveWallet } = useDevnet();
  const [apiPreview, setApiPreview] = useState<{ endpoint: string; status: number; body: string } | null>(
    null
  );

  const isFounder = activeWallet.address === FOUNDER_ADDRESS;
  const audit = useMemo(() => runComprehensiveChainAudit(state), [state]);

  const testApiEndpoint = async (endpoint: string) => {
    try {
      const res = await fetch(endpoint);
      const json = await res.json();
      setApiPreview({
        endpoint,
        status: res.status,
        body: JSON.stringify(json, null, 2),
      });
    } catch {
      setApiPreview({
        endpoint,
        status: 500,
        body: 'Gagal memanggil endpoint.',
      });
    }
  };

  if (!isFounder) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl border border-red-500/50 bg-red-500/10 p-8 text-center space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-400 mx-auto" />
        <h1 className="text-2xl font-bold text-red-300 tracking-tight">AKSES DITOLAK</h1>
        <p className="text-xs text-red-200 leading-relaxed">
          Halaman <span className="font-mono">/audit-chain</span> (Laporan Audit &amp; Rekonsiliasi 10
          Bidang) hanya dapat dibuka oleh Founder <strong>{FOUNDER_USERNAME}</strong> ({FOUNDER_ADDRESS}).
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setActiveWallet(FOUNDER_ADDRESS)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
          >
            Aktifkan Wallet Founder (Kosasihg88)
          </button>
          <Link
            href="/"
            className="px-4 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-lg"
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-emerald-400">
            AUDIT RESMI FOUNDER {FOUNDER_USERNAME} · INFINITY CHAIN v3.0.0 STANDALONE
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Audit Menyeluruh 10 Bidang &amp; Rekonsiliasi Supply
          </h1>
        </div>
        <Link
          href="/admin"
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg self-start"
        >
          ← Buka Panel Admin
        </Link>
      </div>

      {/* Ringkasan Angka Audit */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="rounded-xl border border-emerald-500/40 bg-[var(--bg-surface)] p-5">
          <p className="text-[var(--text-muted)]">Bidang Diaudit</p>
          <p className="mt-1.5 text-2xl font-mono font-bold text-emerald-400">
            {audit.totalDomainsChecked} / 10
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {audit.totalBugsFixed}/{audit.totalBugsFound} Temuan Diperbaiki [FIXED]
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-[var(--text-muted)]">Rantai Block Putus</p>
          <p className="mt-1.5 text-2xl font-mono font-bold text-sky-400">
            {audit.brokenBlocks.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Previous Hash + Merkle Root Valid</p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-[var(--text-muted)]">Duplikat TxHash / Nonce</p>
          <p className="mt-1.5 text-2xl font-mono font-bold text-emerald-400">
            {audit.duplicateTxHashes.length} / {audit.nonceConflicts.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">Anti-Double-Spend &amp; Anti-Replay</p>
        </div>
        <div className="rounded-xl border border-sky-500/40 bg-[var(--bg-surface)] p-5">
          <p className="text-[var(--text-muted)]">Mismatch WORLD+CHAIN</p>
          <p className="mt-1.5 text-2xl font-mono font-bold text-emerald-400">
            {audit.balanceMismatches.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Selisih Supply: {audit.supplyReconciliation.discrepancy.toFixed(2)} INFC
          </p>
        </div>
      </section>

      {/* Tabel 10 Bidang Audit */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <FileSearch className="w-4 h-4 text-sky-400" />
            Hasil Audit 10 Bidang INFINITY CHAIN
          </h2>
          <span className="text-xs font-mono text-emerald-400">STANDALONE (TANPA PI NETWORK)</span>
        </div>
        <div className="divide-y divide-[var(--border-hairline)]">
          {audit.domains.map((dom) => (
            <div key={dom.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <p className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{dom.domain}</span>
                </p>
                <p className="text-[var(--text-muted)] pl-6">{dom.summary}</p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-mono text-[11px] font-bold shrink-0 self-start sm:self-center">
                [{dom.status}] · {dom.bugsFixed} FIXED
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Tabel Rekonsiliasi Supply 1.000.000.000,00 INFC */}
      <section className="rounded-xl border border-emerald-500/30 bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Rekonsiliasi Tepat Supply 1.000.000.000,00 INFC
          </h2>
          <span className="text-xs font-mono font-bold text-emerald-400">
            {audit.supplyReconciliation.isExact ? 'TEPAT (SELISIH 0,00)' : 'PERLU REKONSILIASI'}
          </span>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            ['Saldo Wallet Beredar (WORLD + CHAIN)', audit.supplyReconciliation.circulatingWallets],
            ['Terkunci di Staking Chain', audit.supplyReconciliation.stakingLocked],
            ['Terkunci di Vault 180 Hari', audit.supplyReconciliation.vaultLocked],
            ['Terkunci Jaminan Pinjaman', audit.supplyReconciliation.loanCollateralLocked],
            ['Founder Terkunci 2 Tahun (15%)', audit.supplyReconciliation.founderLocked],
            ['Kas Chain (Fee Terkumpul)', audit.supplyReconciliation.kasChain],
            ['Pool Reward Validator', audit.supplyReconciliation.validatorPool],
            ['Pool Belum Dicetak (Unissued)', audit.supplyReconciliation.unissuedPool],
            ['Total Burn Permanen', audit.supplyReconciliation.burnedSupply],
          ].map(([label, val]) => (
            <div
              key={String(label)}
              className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5"
            >
              <p className="text-[var(--text-muted)]">{label}</p>
              <p className="mt-1 font-mono font-bold">{formatInfc(val as number)} INFC</p>
            </div>
          ))}
        </div>
        <div className="px-5 py-3.5 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <span>
            Total Rekonsiliasi:{' '}
            <strong className="text-emerald-400">
              {formatInfc(audit.supplyReconciliation.reconciledSum)} INFC
            </strong>
          </span>
          <span>
            Target Maksimum: <strong>{formatInfc(audit.supplyReconciliation.totalSupply)} INFC</strong> ·
            Selisih: <strong className="text-emerald-400">{audit.supplyReconciliation.discrepancy.toFixed(2)} INFC</strong>
          </span>
        </div>
      </section>

      {/* Penguji API Internal Live */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold">Uji Endpoint API Internal (/api/*)</h2>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          {[
            '/api/chain/status',
            '/api/wallet/infc1kosasih_treasury',
            '/api/block/4096',
          ].map((ep) => (
            <button
              key={ep}
              type="button"
              onClick={() => testApiEndpoint(ep)}
              className="px-3 py-1.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-sky-500/50 text-sky-400"
            >
              GET {ep}
            </button>
          ))}
        </div>
        {apiPreview && (
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3 text-xs space-y-2">
            <p className="font-mono text-emerald-400">
              {apiPreview.endpoint} → HTTP {apiPreview.status}
            </p>
            <pre className="overflow-x-auto text-[11px] font-mono text-[var(--text-muted)] max-h-60">
              {apiPreview.body}
            </pre>
          </div>
        )}
      </section>
    </div>
  );
}
