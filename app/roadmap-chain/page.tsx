'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, ShieldCheck, Users } from 'lucide-react';

const PHASES = [
  {
    year: 'Tahun 1 (Aktif — Fase v3.0.0)',
    status: 'AKTIF SEKARANG',
    validators: '1 Founder + Maks 4 Validator Terpercaya',
    criteria:
      'Ditunjuk dengan syarat ketat: Kunci ≥ 10.000 INFC di Vault 180 Hari, Rating ≥ 4.8, dan tidak pernah terkena Banned.',
    reward: '50% dari seluruh Fee transaksi & withdraw dibagi rata tiap minggu (0,5% pool/minggu).',
    active: true,
  },
  {
    year: 'Tahun 2 (Desentralisasi Guild)',
    status: 'TAHAP BERIKUTNYA',
    validators: '11 Validator Dipilih Komunitas',
    criteria:
      'Pemilihan validator diperluas menjadi 11 node melalui pemungutan suara komunitas Guild dengan saldo Kas > 10.000 INFC.',
    reward: 'Distribusi reward blok otomatis + mekanisme slashing jaminan on-chain.',
    active: false,
  },
  {
    year: 'Tahun 3 (Open Stake Governance)',
    status: 'ROADMAP DESENTRALISASI PENUH',
    validators: '21 Validator Dipilih Seluruh Holder',
    criteria:
      'Konsensus terbuka penuh dengan 21 Validator aktif yang dipilih seluruh holder INFC, syarat minimal kunci 10.000 INFC di Vault.',
    reward: 'Tata kelola penuh oleh DAO Holder INFC tanpa ketergantungan jaringan eksternal.',
    active: false,
  },
];

export default function RoadmapChainPage() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Transisi Bertahap Konsensus INFINITY CHAIN (infinity-chain-1) · Independen Standalone
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Roadmap Konsensus &amp; Desentralisasi 3 Tahun
          </h1>
        </div>
        <Link
          href="/validator"
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg whitespace-nowrap self-start"
        >
          Kelola Validator Sekarang →
        </Link>
      </div>

      <section className="space-y-4">
        {PHASES.map((p) => (
          <div
            key={p.year}
            className={`rounded-xl border p-6 space-y-3 ${
              p.active
                ? 'border-emerald-500/40 bg-emerald-500/5'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                {p.active ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <Clock className="w-5 h-5 text-sky-400 shrink-0" />
                )}
                <h2 className="text-base font-bold">{p.year}</h2>
              </div>
              <span
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold ${
                  p.active
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                }`}
              >
                {p.status}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 text-xs">
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
                <p className="text-[var(--text-muted)] flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-sky-400" />
                  Kapasitas Validator
                </p>
                <p className="mt-1.5 font-semibold text-sky-400">{p.validators}</p>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
                <p className="text-[var(--text-muted)] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Syarat &amp; Mekanisme
                </p>
                <p className="mt-1.5 leading-relaxed">{p.criteria}</p>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
                <p className="text-[var(--text-muted)]">Skema Reward</p>
                <p className="mt-1.5 leading-relaxed">{p.reward}</p>
              </div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
