'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  Cpu,
  Download,
  Flame,
  Globe2,
  Layers,
  Map as MapIcon,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { MAX_SUPPLY, TOKENOMICS_ALLOCATION, formatInfc } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

function buildValidPdfBlob(lines: string[]): Blob {
  const escapePdfText = (s: string) =>
    s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');

  // Split into 2 clean pages if lines exceed 38
  const pageSize = 36;
  const pagesLines: string[][] = [];
  for (let i = 0; i < lines.length; i += pageSize) {
    pagesLines.push(lines.slice(i, i + pageSize));
  }

  const objects: string[] = [];
  // 1: Catalog, 2: Pages, 3: Font
  const pageObjNums: number[] = [];
  const contentObjNums: number[] = [];
  let nextObjNum = 4;

  pagesLines.forEach(() => {
    pageObjNums.push(nextObjNum);
    contentObjNums.push(nextObjNum + 1);
    nextObjNum += 2;
  });

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>\nendobj\n`
  );
  objects.push(
    `3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n`
  );

  pagesLines.forEach((chunk, idx) => {
    const pageObj = pageObjNums[idx];
    const contentObj = contentObjNums[idx];
    const streamCommands = [
      'BT',
      '/F1 10 Tf',
      '50 755 Td',
      '18 TL',
      ...chunk.map((line) => `(${escapePdfText(line)}) Tj T*`),
      'ET',
    ].join('\n');

    objects.push(
      `${pageObj} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObj} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentObj} 0 obj\n<< /Length ${streamCommands.length} >>\nstream\n${streamCommands}\nendstream\nendobj\n`
    );
  });

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${offsets.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export default function WhitepaperPage() {
  const { state } = useDevnet();
  const [shareMsg, setShareMsg] = useState<string | null>(null);

  const bondedCount = state.validators.filter((v) => v.status === 'BONDED').length;
  const supplyAfterBurn = Math.max(0, Number((MAX_SUPPLY - state.burnedSupply).toFixed(4)));

  const handleDownloadPdf = () => {
    const lines = [
      'INFINITY CHAIN v3.3 - OFFICIAL WHITEPAPER (SIMULASI DEVNET)',
      'Chain ID: infinity-chain-1 | Native Token: INFC | Author: KOSASIH',
      '------------------------------------------------------------------------',
      '',
      '1. VISION (STANDALONE LAYER-1, NO PI)',
      'INFINITY CHAIN adalah Layer-1 blockchain independen berbasis Cosmos SDK',
      'dan CometBFT + PQC Simulation. Berdiri penuh sebagai jaringan standalone',
      'berdaulat dengan token native INFC tanpa ketergantungan jaringan pihak ketiga.',
      '',
      '2. ARCHITECTURE & TECH STACK',
      `- Throughput Maksimum: 3,600 TPS (Live saat ini: ${state.tps.toLocaleString()} TPS)`,
      `- Block Time: 3 detik | Instant Finality: ~730ms (< 1 detik simulasi)`,
      `- Validator Genesis: ${bondedCount}/5 Validator aktif (ML-DSA-65, SLH-DSA, ML-KEM-1024)`,
      '- Keamanan Transaksi: Digest SHA3-512 pada setiap transaksi & blok',
      '',
      '3. TOKENOMICS 1B INFC & DEFLATION BURN ENGINE',
      `- Total Genesis Supply (MAX_SUPPLY): ${MAX_SUPPLY.toLocaleString()} INFC`,
      `- 40% Reward Kerja/Misi: ${TOKENOMICS_ALLOCATION.workReward.toLocaleString()} INFC`,
      `- 20% Staking & Vault: ${TOKENOMICS_ALLOCATION.stakingVault.toLocaleString()} INFC`,
      `- 15% Kas World/Chain: ${TOKENOMICS_ALLOCATION.kasChain.toLocaleString()} INFC`,
      `- 15% Founder (Locked 2 Tahun): ${TOKENOMICS_ALLOCATION.founderLocked.toLocaleString()} INFC`,
      `- 10% Awal & Airdrop: ${TOKENOMICS_ALLOCATION.initialAirdrop.toLocaleString()} INFC`,
      `- Pembagian Fee Jaringan: 50% Validator Aktif / 50% Kas Chain`,
      `- Supply After Burn: ${supplyAfterBurn.toLocaleString()} INFC (Burned: ${state.burnedSupply.toLocaleString()} INFC)`,
      '- Auto-Burn DEX Swap: 0.1% | NFT Sale: 0.5% | Transfer: 0.01 INFC',
      '- Keamanan v3.0.0: Alamat infc1... (43 kar), PIN 6-digit, Auto-Lock 15m, Panic Freeze & Audit 10 Domain',
      '',
      '4. ECOSYSTEM MODULES',
      '- DEX Infinity Swap: AMM likuiditas INFC, INFT, ATOM, OSMO + Candlestick live',
      '- NFT Marketplace: Minting, listing, royalti, dan auto-burn 0.5%',
      '- Cross-Chain Bridge (x/ibc): WORLD <-> CHAIN (0 Fee) & INFC <-> USDT, ETH, SOL, BTC, BNB, ATOM, OSMO',
      '- Infinity Game: Click-to-Earn (+1 INFC per klik + bonus siklus 10 klik)',
      '- Infinity Metaverse: Peta Virtual 5x5 + 3D Land (Genesis City, Validator Island, DEX Plaza)',
      '- AI Trading Bot & AI Super Command Center: Auto-Buy/Sell & Oracle Health 98/100',
      '',
      '5. ROADMAP',
      '- v1.0 - v2.0 (DONE): Core Layer-1, 5 PQC Validators, DEX, Launchpad, Game & Social',
      '- v3.0 - v3.3 (DONE): AI Bot, Metaverse 5x5, Burn Engine, Explorer Pro, Whitepaper, Profile & ID Card',
      '- v3.0.0 FINAL PATCH (DONE): Keamanan 10 Lapis, Tokenomics 1B Terkunci, Validator Konsensus & Audit API',
      '- MAINNET NEXT: Desentralisasi Tahun 1-3 (5 -> 11 -> 21 Validators), Mainnet Genesis & PQC Audit',
      '',
      'Disclaimer: INFINITY CHAIN berdiri sendiri, TIDAK terhubung ke Pi Network. Simulasi Devnet.',
    ];

    const blob = buildValidPdfBlob(lines);
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'INFINITY-CHAIN-v3.3-Whitepaper.pdf';
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const shareTitle = 'Whitepaper - INFINITY CHAIN v3.3 (INFC Standalone Layer-1)';
    const shareText =
      'Pelajari arsitektur Layer-1 INFINITY CHAIN (infinity-chain-1): TPS 3600, Finality <1s, 5 PQC Validators, Burn Engine Deflasi, DEX, Bridge & Metaverse.';
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        setShareMsg('Tautan Whitepaper berhasil dibagikan!');
        return;
      }
    } catch {
      // Fallback ke clipboard jika user cancel atau iframe membatasi navigator.share
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(`${shareTitle}\n${shareText}\n${shareUrl}`);
        setShareMsg('Ringkasan & tautan Whitepaper disalin ke clipboard!');
        return;
      }
    } catch {
      // ignore
    }
    setShareMsg(`Siap dibagikan: ${shareTitle} (${shareUrl})`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Dokumen Teknis Resmi Layer-1 · Chain ID {state.chainId} · INFC Standalone Edition
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
            Whitepaper - INFINITY CHAIN v3.3
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download Whitepaper PDF</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)] border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 text-sky-500" />
            <span>Share</span>
          </button>
        </div>
      </section>

      {shareMsg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{shareMsg}</span>
        </div>
      )}

      {/* Ringkasan Eksekutif */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-sky-500/30 bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Throughput Target</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold text-sky-500">3,600 TPS</p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Live: {state.tps.toLocaleString()} TPS
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Block &amp; Finality</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold">3s / 730ms</p>
          <p className="mt-1 text-[11px] text-emerald-500">CometBFT Instant Finality</p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Genesis Validators</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold text-emerald-500">
            {bondedCount}/5 BONDED
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">PQC Shield Simulation</p>
        </div>
        <div className="rounded-xl border border-amber-500/30 bg-[var(--bg-surface)] p-4">
          <p className="text-xs text-[var(--text-muted)]">Supply After Burn</p>
          <p className="mt-1.5 text-xl font-mono tabular-nums font-bold text-amber-400">
            {supplyAfterBurn.toLocaleString()} INFC
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Burned: {state.burnedSupply.toLocaleString()} INFC
          </p>
        </div>
      </section>

      {/* 1. Vision */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <Globe2 className="w-5 h-5 text-sky-500 shrink-0" />
          <h2 className="text-base font-bold">1. Vision — Standalone Layer-1, No Pi</h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <strong>INFINITY CHAIN ({state.chainId})</strong> dirancang oleh <strong>KOSASIH</strong> sebagai
          jaringan blockchain Layer-1 mandiri (<em>Standalone Layer-1</em>) dengan token native{' '}
          <span className="font-mono text-sky-400">INFC</span>. Arsitektur v3.2+ menghapus seluruh
          ketergantungan eksternal (No Pi) untuk memfokuskan likuiditas, tata kelola DAO, dan
          keamanan kriptografi simulasi Post-Quantum sepenuhnya pada ekosistem Cosmos SDK + EVM/IBC
          cross-chain bridge (USDT, ETH, SOL, BTC, ATOM, OSMO, INFT).
        </p>
      </section>

      {/* 2. Tech */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Cpu className="w-5 h-5 text-sky-500 shrink-0" />
          <h2 className="text-base font-bold">
            2. Tech — TPS 3,600 · Block 3s · Finality 730ms · 5 Validators
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-1.5">
            <p className="font-semibold text-sky-400">Konsensus CometBFT + PQC Simulation</p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Setiap blok diproduksi setiap <strong>3 detik</strong> dengan rata-rata finality{' '}
              <strong>730ms</strong> dan kapasitas puncak hingga <strong>3,600 TPS</strong>. Setiap
              transaksi menyertakan digest <strong>SHA3-512</strong> sebagai simulasi integritas
              tahan-kuantum (x/quantum).
            </p>
          </div>
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-1.5">
            <p className="font-semibold text-emerald-400">5 Genesis Validators Terdesentralisasi</p>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              Diamankan oleh 5 Genesis Validator (<strong>KOSASIH Genesis</strong>, Sentinel Prime,
              Quantum Guard, Infinity Node, Cosmos Pioneer) dengan skema ML-DSA-65, SLH-DSA,
              ML-KEM-1024, dan ML-DSA-44 (simulasi) serta modul slashing otomatis x/evidence.
            </p>
          </div>
        </div>
      </section>

      {/* 3. Tokenomics */}
      <section className="rounded-xl border border-amber-500/30 bg-[var(--bg-surface)] p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Flame className="w-5 h-5 text-amber-400 shrink-0" />
          <h2 className="text-base font-bold">
            3. Tokenomics — Supply 1B INFC Terkunci &amp; Deflation Burn Engine
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          Total pasokan genesis maksimal adalah <strong>1.000.000.000,00 INFC</strong> (tidak dapat
          melebihi batas keras 1 Miliar) dengan pembagian 5 alokasi resmi dan mekanisme{' '}
          <strong>Fee 50% Validator Aktif / 50% Kas Chain</strong>:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {[
            ['40% Reward Kerja', TOKENOMICS_ALLOCATION.workReward, 'Misi, Event & Produktivitas'],
            ['20% Staking & Vault', TOKENOMICS_ALLOCATION.stakingVault, 'Bunga Chain Stake 2-25% & Vault 40%'],
            ['15% Kas World/Chain', TOKENOMICS_ALLOCATION.kasChain, 'Cadangan Operasi & Likuiditas'],
            ['15% Founder (Locked)', TOKENOMICS_ALLOCATION.founderLocked, 'Terkunci 2 Tahun On-Chain'],
            ['10% Awal & Airdrop', TOKENOMICS_ALLOCATION.initialAirdrop, 'Launching & Airdrop Komunitas'],
          ].map(([label, amount, note]) => (
            <div
              key={String(label)}
              className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5"
            >
              <p className="font-semibold text-sky-400">{label}</p>
              <p className="mt-1 font-mono font-bold tabular-nums text-[var(--text-primary)]">
                {formatInfc(Number(amount))} INFC
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">{note}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
            <p className="font-mono font-bold text-amber-400 text-base">0.1% Auto-Burn</p>
            <p className="mt-1 font-medium">Setiap DEX Swap</p>
            <p className="mt-1 text-[var(--text-muted)]">
              Membakar 0.1% volume swap INFC secara permanen.
            </p>
          </div>
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
            <p className="font-mono font-bold text-amber-400 text-base">0.5% Auto-Burn</p>
            <p className="mt-1 font-medium">Setiap NFT Sale</p>
            <p className="mt-1 text-[var(--text-muted)]">
              Membakar 0.5% nilai penjualan NFT di Marketplace.
            </p>
          </div>
          <div className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
            <p className="font-mono font-bold text-amber-400 text-base">0.01 INFC</p>
            <p className="mt-1 font-medium">Setiap Transfer</p>
            <p className="mt-1 text-[var(--text-muted)]">
              Biaya deflasi tetap + pembagian Fee 50% Validator / 50% Kas Chain.
            </p>
          </div>
        </div>

        <div className="rounded-lg bg-sky-500/10 border border-sky-500/30 p-4 text-xs space-y-1">
          <p className="font-semibold text-sky-400">
            Arsitektur Keamanan 10 Lapis (v3.0.0 Final Patch)
          </p>
          <p className="text-[var(--text-secondary)]">
            Alamat wajib 43 karakter <span className="font-mono">infc1...</span>, enkripsi Seed
            12 kata dengan PBKDF2/SHA3-512, PIN 6-digit dengan proteksi brute-force &amp; Auto-Lock
            15 menit, Limit Withdraw Harian + Whitelist, Anti-Salah-Kirim, Panic Freeze, serta Audit
            10 Domain &amp; Rekonsiliasi Supply Real-Time.
          </p>
        </div>
      </section>

      {/* 4. Ecosystem */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Layers className="w-5 h-5 text-sky-500 shrink-0" />
          <h2 className="text-base font-bold">
            4. Ecosystem — DEX, NFT, Bridge IBC, Game, Metaverse, AI Bot
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {[
            ['DEX Infinity Swap', 'AMM Pool INFC/INFT/ATOM/OSMO dengan candlestick live & auto-burn 0.1%.', '/dex'],
            ['NFT Marketplace', 'Mint, jual-beli, filter rarity, dan PQC SHA3-512 certificate.', '/nft'],
            ['Cross-Chain Bridge IBC', 'Transfer INFC ↔ USDT, ETH, SOL, BTC, BNB, Cosmos & Osmosis.', '/bridge'],
            ['Infinity GameFi', 'Mini-game Click-to-Earn +1 INFC per klik & leaderboard miner.', '/game'],
            ['Infinity Metaverse', 'Peta 3D landmark & grid virtual 5x5 (Genesis City, Validator Island, DEX Plaza).', '/metaverse'],
            ['AI Trading Bot & Command', 'Auto-Buy/Auto-Sell berbasis harga DEX + Oracle deteksi anomali.', '/ai-bot'],
          ].map(([title, desc, href]) => (
            <Link
              key={title}
              href={href}
              className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-sky-500/50 p-4 transition-colors block"
            >
              <p className="font-semibold text-sky-400">{title}</p>
              <p className="mt-1 text-[var(--text-muted)] leading-relaxed">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Roadmap */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <MapIcon className="w-5 h-5 text-emerald-500 shrink-0" />
          <h2 className="text-base font-bold">5. Roadmap — v1–v3.3 Done · Mainnet Next</h2>
        </div>
        <div className="space-y-3 text-xs">
          {[
            {
              phase: 'v1.0 – v2.0 (DONE)',
              status: 'DONE',
              detail:
                'Genesis Layer-1 infinity-chain-1, 5 PQC Validators, Staking 15% APY, DEX Swap, Launchpad, Infinity Game & Social.',
            },
            {
              phase: 'v3.0 – v3.2 (DONE)',
              status: 'DONE',
              detail:
                'AI Trading Bot, Metaverse 5x5, Burn Engine 0.1%/0.5%/0.01 INFC, Explorer Pro, Wallet Connect & INFC Standalone (No Pi).',
            },
            {
              phase: 'v3.3 Final Polish (DONE)',
              status: 'DONE',
              detail:
                'Whitepaper Resmi INFC + PDF Download, Profil KOSASIH & Validator ID Card (INFC-VAL-0001), 3D Metaverse Preview & Full Menu Polish.',
            },
            {
              phase: 'Mainnet Genesis & Institutional Audit (NEXT)',
              status: 'NEXT',
              detail:
                'Peluncuran Mainnet publik, audit kriptografi NIST PQC penuh (ML-DSA / ML-KEM), serta ekspansi likuiditas IBC & EVM.',
            },
          ].map((item) => (
            <div
              key={item.phase}
              className="rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <p className="font-semibold flex items-center gap-2">
                  <ShieldCheck
                    className={`w-4 h-4 ${
                      item.status === 'DONE' ? 'text-emerald-500' : 'text-sky-400'
                    }`}
                  />
                  {item.phase}
                </p>
                <p className="mt-1 text-[var(--text-muted)]">{item.detail}</p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-md font-mono font-semibold text-[11px] shrink-0 self-start sm:self-center ${
                  item.status === 'DONE'
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
