'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  Download,
  Edit3,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import { hashPqcSha3512 } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

function buildQrMatrix(seed: string, size = 15): boolean[][] {
  const digest = hashPqcSha3512(seed, 'VALIDATOR-QR');
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (r0: number, c0: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const border = r === 0 || r === 4 || c === 0 || c === 4;
        const center = r === 2 && c === 2;
        matrix[r0 + r][c0 + c] = border || center;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 5);
  drawFinder(size - 5, 0);

  let idx = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c >= size - 6;
      const inBottomLeft = r >= size - 6 && c < 6;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      const code = digest.charCodeAt(idx % digest.length);
      matrix[r][c] = code % 2 === 0;
      idx++;
    }
  }
  return matrix;
}

export default function ProfilePage() {
  const { state, updateKosasihProfile } = useDevnet();
  const profile = state.kosasihProfile;

  const [editOpen, setEditOpen] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [bioInput, setBioInput] = useState(profile.bio);

  useEffect(() => {
    setNameInput(profile.name);
    setBioInput(profile.bio);
  }, [profile.name, profile.bio]);

  const kosasihWallet =
    state.wallets.find((w) => w.address === 'infc1kosasih_treasury') ?? state.wallets[0];
  const kosasihValidator =
    state.validators.find((v) => v.moniker === 'KOSASIH Genesis') ?? state.validators[0];

  const kosasihTxsCount = useMemo(
    () =>
      state.txs.filter(
        (t) =>
          t.from.includes('kosasih') ||
          t.to.includes('kosasih') ||
          t.from.includes('infc1devnet_user_alpha')
      ).length + 124,
    [state.txs]
  );

  const ownedNftsCount = useMemo(() => {
    const dynamicOwned = state.nft.filter(
      (n) => n.owner === 'infc1kosasih_treasury' || n.owner === 'infc1devnet_user_alpha'
    ).length;
    return Math.max(profile.genesisNftsOwned, 39 + dynamicOwned);
  }, [state.nft, profile.genesisNftsOwned]);

  const qrMatrix = useMemo(
    () => buildQrMatrix(`${profile.validatorId}:${kosasihWallet.cosmosAddress}`),
    [profile.validatorId, kosasihWallet.cosmosAddress]
  );

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateKosasihProfile(nameInput, bioInput);
    if (res.ok) setEditOpen(false);
  };

  const handleDownloadIdCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background obsidian gradient
    const grad = ctx.createLinearGradient(0, 0, 960, 560);
    grad.addColorStop(0, '#070b14');
    grad.addColorStop(0.55, '#0d192b');
    grad.addColorStop(1, '#09111f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 560);

    // Metallic border
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 924, 524);

    // Subtle header bar
    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.fillRect(20, 20, 920, 86);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('INFINITY CHAIN · LAYER-1 VALIDATOR CREDENTIAL', 48, 60);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText(`CHAIN ID: ${state.chainId.toUpperCase()}`, 48, 86);

    // Badge
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`TRUST ${profile.trustScore}/100`, 770, 72);

    // Left avatar circle
    ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.beginPath();
    ctx.arc(125, 225, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText(profile.name.slice(0, 1).toUpperCase(), 106, 243);

    // Profile details
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText('VALIDATOR NAME', 230, 170);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(profile.name, 230, 208);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(profile.role, 230, 242);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText('VALIDATOR ID', 230, 300);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(profile.validatorId, 230, 330);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText('VALID UNTIL', 480, 300);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(profile.validUntil, 480, 330);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText('COSMOS / TREASURY ADDRESS', 48, 415);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '18px monospace';
    ctx.fillText(kosasihWallet.cosmosAddress, 48, 444);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`BALANCE: ${kosasihWallet.balance.toLocaleString()} INFC · RANK #1 HOLDER`, 48, 494);

    // Draw QR matrix on right
    const qrX = 720;
    const qrY = 175;
    const cell = 11;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX - 14, qrY - 14, qrMatrix.length * cell + 28, qrMatrix.length * cell + 28);
    ctx.fillStyle = '#070b14';
    qrMatrix.forEach((row, r) => {
      row.forEach((filled, c) => {
        if (filled) {
          ctx.fillRect(qrX + c * cell, qrY + r * cell, cell, cell);
        }
      });
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('SHA3-512 VERIFIED', 722, qrY + qrMatrix.length * cell + 36);

    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = `${profile.name.replace(/\s+/g, '_')}-${profile.validatorId}-ID-Card.png`;
    link.click();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            KOSASIH Treasury · Genesis Validator #1 · Sovereign Identity ({state.chainId})
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight">
            My Profile - {profile.name}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setEditOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[var(--bg-surface)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            <Edit3 className="w-4 h-4 text-sky-500" />
            <span>{editOpen ? 'Tutup Edit Profile' : 'Edit Profile'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadIdCard}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            <span>Download ID Card</span>
          </button>
        </div>
      </section>

      {/* Edit Profile Form (Instant Save) */}
      {editOpen && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Edit Profile (Tersimpan Instan ke localStorage)</h2>
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="p-1.5 rounded-lg bg-[var(--bg-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              aria-label="Tutup form edit profil"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-name" className="block text-xs font-medium mb-1.5">
                Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
                required
              />
            </div>
            <div>
              <label htmlFor="profile-bio" className="block text-xs font-medium mb-1.5">
                Bio
              </label>
              <input
                id="profile-bio"
                type="text"
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
                required
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      )}

      {/* Profile Header + Stats + Validator ID Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Profile Details */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500/30 via-indigo-500/20 to-emerald-500/20 border-2 border-sky-400 flex items-center justify-center text-3xl font-bold text-sky-300 shadow-lg shrink-0">
              {profile.name.slice(0, 1).toUpperCase()}
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold">{profile.name}</h2>
                <span className="px-2.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-400 text-[11px] font-mono font-semibold">
                  Rank #1 Holder
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{profile.bio}</p>
              <p className="text-[11px] font-mono text-sky-400 break-all">
                {kosasihWallet.cosmosAddress} · {kosasihWallet.address}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[var(--bg-canvas)] border border-sky-500/30 p-3.5">
              <p className="text-[var(--text-muted)] flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-sky-500" />
                Balance
              </p>
              <p className="mt-1 text-base font-mono tabular-nums font-bold text-sky-400">
                {kosasihWallet.balance.toLocaleString()} INFC
              </p>
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
              <p className="text-[var(--text-muted)] flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                Validator
              </p>
              <p className="mt-1 text-sm font-mono font-bold text-emerald-400">
                Genesis Validator #1
              </p>
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
              <p className="text-[var(--text-muted)]">Total Staked</p>
              <p className="mt-1 text-base font-mono tabular-nums font-bold">
                {kosasihValidator.votingPower.toLocaleString()} INFC
              </p>
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
              <p className="text-[var(--text-muted)]">Total Tx</p>
              <p className="mt-1 text-base font-mono tabular-nums font-bold text-sky-400">
                {kosasihTxsCount.toLocaleString()} Tx
              </p>
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
              <p className="text-[var(--text-muted)]">NFT Owned</p>
              <p className="mt-1 text-base font-mono tabular-nums font-bold text-amber-400">
                {ownedNftsCount} NFT
              </p>
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5">
              <p className="text-[var(--text-muted)]">Joined</p>
              <p className="mt-1 text-sm font-mono font-semibold">{profile.joinedLabel}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href="/validators"
              className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-canvas)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-lg transition-colors"
            >
              Kelola Validator #1 →
            </Link>
            <Link
              href="/nft"
              className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-canvas)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-lg transition-colors"
            >
              Lihat NFT Collection →
            </Link>
          </div>
        </section>

        {/* Right: Premium Dark VALIDATOR ID CARD */}
        <section className="lg:col-span-6 space-y-4">
          <div className="relative overflow-hidden rounded-2xl border-2 border-sky-400/50 bg-gradient-to-br from-[#070b14] via-[#0d192b] to-[#08101e] p-6 text-slate-100 shadow-2xl space-y-6">
            {/* Header Strip */}
            <div className="flex items-start justify-between gap-3 border-b border-sky-400/20 pb-4">
              <div>
                <p className="text-[11px] font-mono tracking-wider text-sky-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  INFINITY CHAIN VALIDATOR ID CARD
                </p>
                <p className="text-xs font-mono text-slate-400 mt-0.5">
                  Chain: {state.chainId} · PQC ML-DSA-65 (Simulasi)
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 border border-emerald-400/40 text-emerald-300 text-xs font-mono font-bold">
                Trust {profile.trustScore}/100
              </span>
            </div>

            {/* Body with Avatar, Metadata & QR Code */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-4 flex-1 min-w-0">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl bg-sky-500/20 border border-sky-400 flex items-center justify-center text-2xl font-bold text-sky-300 shrink-0">
                    {profile.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-mono text-slate-400">NAME</p>
                    <p className="text-xl font-bold tracking-tight truncate">{profile.name}</p>
                    <p className="text-[11px] font-mono text-sky-400 font-semibold flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {profile.role}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-slate-900/80 border border-slate-700/70 p-2.5">
                    <span className="text-[10px] font-mono text-slate-400 block">ID</span>
                    <span className="font-mono font-bold text-sky-300">{profile.validatorId}</span>
                  </div>
                  <div className="rounded-lg bg-slate-900/80 border border-slate-700/70 p-2.5">
                    <span className="text-[10px] font-mono text-slate-400 block">VALID UNTIL</span>
                    <span className="font-mono font-bold text-emerald-300">
                      {profile.validUntil}
                    </span>
                  </div>
                </div>
              </div>

              {/* Scannable-style Deterministic QR Code */}
              <div className="flex flex-col items-center gap-1.5 shrink-0 self-center sm:self-auto">
                <div className="p-2.5 rounded-xl bg-white shadow-lg">
                  <svg
                    width="105"
                    height="105"
                    viewBox={`0 0 ${qrMatrix.length} ${qrMatrix.length}`}
                    aria-label={`QR Code ${profile.validatorId}`}
                  >
                    {qrMatrix.map((row, r) =>
                      row.map((filled, c) =>
                        filled ? (
                          <rect
                            key={`${r}-${c}`}
                            x={c}
                            y={r}
                            width={1}
                            height={1}
                            fill="#070b14"
                          />
                        ) : null
                      )
                    )}
                  </svg>
                </div>
                <span className="text-[10px] font-mono text-slate-400">QR · {profile.validatorId}</span>
              </div>
            </div>

            {/* Footer Strip */}
            <div className="pt-3 border-t border-sky-400/20 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span>{kosasihWallet.cosmosAddress}</span>
              <span className="text-sky-400 font-semibold">
                {kosasihWallet.balance.toLocaleString()} INFC
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[var(--text-muted)]">
              Kartu identitas validator terverifikasi SHA3-512 siap diunduh sebagai PNG.
            </span>
            <button
              type="button"
              onClick={handleDownloadIdCard}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download ID Card</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
