'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface GuideItem {
  id: string;
  title: string;
  module: string;
  href: string;
  cta: string;
  steps: string[];
}

const DOC_GUIDES: GuideItem[] = [
  {
    id: 'how-to-stake',
    title: 'How to Stake (Delegasi INFC ke 5 PQC Genesis Validators)',
    module: 'x/staking · APY 15% · Unbonding 14 Hari',
    href: '/staking',
    cta: 'Buka Halaman Staking →',
    steps: [
      'Pastikan saldo INFC Anda mencukupi (atau klik Mint Faucet +10,000 INFC di Dashboard).',
      'Buka menu Staking atau Validators, pilih salah satu dari 5 Genesis Validator (KOSASIH Genesis, Sentinel Prime, Quantum Guard, Infinity Node, atau Cosmos Pioneer).',
      'Masukkan jumlah INFC yang ingin didelegasikan lalu klik Delegate INFC — voting power validator langsung bertambah.',
      'Reward staking terakumulasi setiap detik secara live (15% APY simulasi) dan dapat diklaim kapan saja dengan tombol Claim All Rewards.',
    ],
  },
  {
    id: 'how-to-bridge',
    title: 'How to Bridge (Transfer Lintas Jaringan INFC ↔ USDT / ETH / SOL / BTC / IBC)',
    module: 'x/ibc · Cross-Chain Relayer Simulasi',
    href: '/bridge',
    cta: 'Buka Halaman Bridge IBC →',
    steps: [
      'Buka halaman Bridge IBC dan pilih jaringan asal (From) serta tujuan (To), misalnya INFC ke USDT (Tether) atau ETH (Ethereum).',
      'Masukkan jumlah token yang ingin dipindahkan dan periksa estimasi diterima, fee relayer INFC, serta estimasi waktu.',
      'Klik tombol Bridge Now untuk mengirim paket lintas jaringan yang terverifikasi digest SHA3-512.',
      'Pantau progress bar relayer (Pending → Relaying → Success) pada daftar Bridge History beserta Tx Hash di Explorer Pro.',
    ],
  },
  {
    id: 'how-to-deploy',
    title: 'How to Deploy dApp (Deploy Smart Contract ke infinity-chain-1)',
    module: 'x/wasm / Custom Layer-1 Modules',
    href: '/deploy',
    cta: 'Buka Halaman Deploy dApp →',
    steps: [
      'Buka menu Deploy dApp di sidebar untuk membuka formulir deployment smart contract simulasi.',
      'Isi Nama dApp, Kategori (DeFi, NFT, GameFi, AI Oracle), deskripsi singkat, dan centang modul Layer-1 yang digunakan (x/bank, x/quantum, x/ai, x/ibc).',
      'Klik Deploy dApp — sistem menghitung checksum SHA3-512 dan mencatat transaksi ke Block Explorer.',
      'Kelola status contract (Running / Paused) langsung dari tabel daftar dApp ter-deploy.',
    ],
  },
  {
    id: 'how-to-burn',
    title: 'How Burn Engine & Deflation Works (0.1% DEX · 0.5% NFT · 0.01 Transfer)',
    module: 'x/bank · Deflation Engine v3.1+',
    href: '/transfer',
    cta: 'Buka Transfer & Burn INFC →',
    steps: [
      'Setiap transaksi DEX Swap otomatis membakar 0.1% volume, setiap NFT Sale membakar 0.5%, dan setiap Transfer INFC membakar 0.01 INFC.',
      'Anda juga dapat menekan tombol Burn Now (100 INFC) di Dashboard atau menentukan nominal sendiri di halaman Transfer & Burn.',
      'Total Supply setelah pembakaran (Supply after burn) dan Burn Chart di Dashboard diperbarui real-time.',
    ],
  },
];

export function DocsAccordion() {
  const [openId, setOpenId] = useState<string>(DOC_GUIDES[0].id);

  return (
    <section className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-6 space-y-4">
      <div>
        <p className="text-xs font-mono text-sky-500">INTERACTIVE GUIDES · CLICK TO EXPAND</p>
        <h2 className="text-base font-bold mt-0.5">
          Panduan Lengkap: How to Stake · How to Bridge · How to Deploy dApp
        </h2>
      </div>

      <div className="space-y-3">
        {DOC_GUIDES.map((guide) => {
          const isOpen = openId === guide.id;
          return (
            <div
              key={guide.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? '' : guide.id)}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-subtle)]/50 transition-colors cursor-pointer"
                aria-expanded={isOpen}
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{guide.title}</p>
                  <p className="text-[11px] font-mono text-sky-400 mt-0.5">{guide.module}</p>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-sky-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-2 border-t border-[var(--border-hairline)] space-y-3 text-xs">
                  <ol className="list-decimal list-inside space-y-1.5 text-[var(--text-secondary)] leading-relaxed">
                    {guide.steps.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                  <div>
                    <Link
                      href={guide.href}
                      className="inline-flex items-center text-xs font-semibold text-sky-400 hover:underline"
                    >
                      {guide.cta}
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
