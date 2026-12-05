'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  Camera,
  CheckCircle2,
  Download,
  Edit3,
  ShieldCheck,
  Sparkles,
  Upload,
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

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

function readAndNormalizePhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Format file harus berupa gambar (JPG/PNG).'));
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      reject(new Error('Ukuran foto maksimal 5MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('File gambar kosong.'));
        return;
      }

      // If under ~1.2MB base64, keep original quality directly
      if (rawDataUrl.length <= 1_200_000) {
        resolve(rawDataUrl);
        return;
      }

      // Downscale oversized images cleanly so localStorage (5MB limit) never overflows
      const img = new window.Image();
      img.onload = () => {
        const maxDim = 512;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.86));
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const { state, profilePhoto, updateProfilePhoto, updateKosasihProfile } = useDevnet();
  const profile = state.kosasihProfile;

  const avatarFileInputRef = useRef<HTMLInputElement | null>(null);
  const modalFileInputRef = useRef<HTMLInputElement | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [nameInput, setNameInput] = useState(profile.name);
  const [bioInput, setBioInput] = useState(profile.bio);
  const [modalPhotoPreview, setModalPhotoPreview] = useState<string | null>(profilePhoto);
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(profile.name);
    setBioInput(profile.bio);
  }, [profile.name, profile.bio]);

  useEffect(() => {
    setModalPhotoPreview(profilePhoto);
  }, [profilePhoto]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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

  const initialLetter = profile.name.slice(0, 1).toUpperCase() || 'K';

  const handleDirectPhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError(null);
    try {
      const dataUrl = await readAndNormalizePhoto(file);
      updateProfilePhoto(dataUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    }
  };

  const handleModalPhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setPhotoError(null);
    try {
      const dataUrl = await readAndNormalizePhoto(file);
      setModalPhotoPreview(dataUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Gagal membaca foto.');
    }
  };

  const handleOpenEditModal = () => {
    setNameInput(profile.name);
    setBioInput(profile.bio);
    setModalPhotoPreview(profilePhoto);
    setPhotoError(null);
    setEditOpen(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateKosasihProfile(nameInput, bioInput, modalPhotoPreview);
    if (res.ok) setEditOpen(false);
  };

  const renderCanvasAndExport = (loadedImg: HTMLImageElement | null) => {
    const canvas = document.createElement('canvas');
    canvas.width = 960;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 960, 560);
    grad.addColorStop(0, '#070b14');
    grad.addColorStop(0.55, '#0d192b');
    grad.addColorStop(1, '#09111f');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 560);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 924, 524);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.12)';
    ctx.fillRect(20, 20, 920, 86);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('INFINITY CHAIN · LAYER-1 VALIDATOR CREDENTIAL', 48, 60);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px monospace';
    ctx.fillText(`CHAIN ID: ${state.chainId.toUpperCase()}`, 48, 86);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(`TRUST ${profile.trustScore}/100`, 770, 72);

    // Avatar circle (photo if uploaded, else initial letter)
    ctx.save();
    ctx.beginPath();
    ctx.arc(125, 225, 68, 0, Math.PI * 2);
    ctx.closePath();
    if (loadedImg) {
      ctx.clip();
      const aspect = loadedImg.width / Math.max(1, loadedImg.height);
      const size = 136;
      const drawW = aspect >= 1 ? size * aspect : size;
      const drawH = aspect >= 1 ? size : size / aspect;
      ctx.drawImage(loadedImg, 125 - drawW / 2, 225 - drawH / 2, drawW, drawH);
      ctx.restore();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(125, 225, 68, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText(initialLetter, 106, 243);
    }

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

  const handleDownloadIdCard = () => {
    if (profilePhoto) {
      const img = new window.Image();
      img.onload = () => renderCanvasAndExport(img);
      img.onerror = () => renderCanvasAndExport(null);
      img.src = profilePhoto;
    } else {
      renderCanvasAndExport(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hidden Direct Avatar File Input */}
      <input
        ref={avatarFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleDirectPhotoSelect}
        className="hidden"
        aria-label="Upload Foto Profil"
      />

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
            onClick={handleOpenEditModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[var(--bg-surface)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Edit3 className="w-4 h-4 text-sky-500" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadIdCard}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download ID Card</span>
          </button>
        </div>
      </section>

      {photoError && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs text-red-300">
          {photoError}
        </div>
      )}

      {/* Profile Header + Stats + Validator ID Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Profile Details */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            <div className="flex flex-col items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => avatarFileInputRef.current?.click()}
                title="Klik untuk upload atau ganti foto profil"
                aria-label="Klik avatar untuk upload foto profil"
                className="group relative w-24 h-24 rounded-2xl overflow-hidden bg-gradient-to-br from-sky-500/30 via-indigo-500/20 to-emerald-500/20 border-2 border-sky-400 flex items-center justify-center text-3xl font-bold text-sky-300 shadow-lg cursor-pointer"
              >
                {profilePhoto ? (
                  <img
                    src={profilePhoto}
                    alt={`Foto profil ${profile.name}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{initialLetter}</span>
                )}
                <span className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-[10px] font-mono text-white">
                  <Camera className="w-4 h-4 text-sky-400" />
                  <span>Ganti Foto</span>
                </span>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-md transition-colors cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload Foto Profil</span>
                </button>
                <button
                  type="button"
                  onClick={() => avatarFileInputRef.current?.click()}
                  className="px-2.5 py-1 text-[11px] font-medium bg-[var(--bg-canvas)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-md transition-colors cursor-pointer"
                >
                  Ganti Foto
                </button>
              </div>
            </div>

            <div className="space-y-1.5 min-w-0 flex-1">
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
              <p className="text-[11px] text-[var(--text-muted)]">
                Format JPG/PNG · Maksimal 5MB · Tersimpan otomatis di browser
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

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-4 flex-1 min-w-0">
                <div className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-sky-500/20 border border-sky-400 flex items-center justify-center text-2xl font-bold text-sky-300 shrink-0">
                    {profilePhoto ? (
                      <img
                        src={profilePhoto}
                        alt={`Validator ID ${profile.name}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span>{initialLetter}</span>
                    )}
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
                <span className="text-[10px] font-mono text-slate-400">
                  QR · {profile.validatorId}
                </span>
              </div>
            </div>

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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download ID Card</span>
            </button>
          </div>
        </section>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Profile KOSASIH"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setEditOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSaveProfile}
            className="relative z-10 w-full max-w-lg rounded-2xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Edit Profile &amp; Foto</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Perubahan Name, Bio &amp; Foto tersimpan instan di localStorage
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] cursor-pointer"
                aria-label="Tutup modal edit profil"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Hidden Modal File Input */}
            <input
              ref={modalFileInputRef}
              type="file"
              accept="image/*"
              onChange={handleModalPhotoSelect}
              className="hidden"
              aria-label="Pilih foto profil di modal"
            />

            {/* Foto Preview + Upload Foto Button */}
            <div className="flex items-center gap-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4">
              <div className="w-16 h-16 rounded-xl overflow-hidden bg-sky-500/20 border border-sky-400 flex items-center justify-center text-2xl font-bold text-sky-300 shrink-0">
                {modalPhotoPreview ? (
                  <img
                    src={modalPhotoPreview}
                    alt="Preview foto profil"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{nameInput.slice(0, 1).toUpperCase() || 'K'}</span>
                )}
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => modalFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Foto</span>
                  </button>
                  {modalPhotoPreview && (
                    <button
                      type="button"
                      onClick={() => setModalPhotoPreview(null)}
                      className="px-3 py-2 text-xs font-medium text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg hover:bg-red-500/20 cursor-pointer"
                    >
                      Hapus Foto
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  JPG / PNG · Maks 5MB · Klik Simpan untuk menerapkan ke Profile, Top Bar, Sidebar &amp; ID Card
                </p>
              </div>
            </div>

            {photoError && (
              <p className="text-xs text-red-400 font-medium">{photoError}</p>
            )}

            <div className="space-y-3">
              <div>
                <label htmlFor="modal-profile-name" className="block text-xs font-medium mb-1.5">
                  Name
                </label>
                <input
                  id="modal-profile-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label htmlFor="modal-profile-bio" className="block text-xs font-medium mb-1.5">
                  Bio
                </label>
                <textarea
                  id="modal-profile-bio"
                  rows={3}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
                  required
                />
              </div>

              <div>
                <label htmlFor="modal-profile-wallet" className="block text-xs font-medium mb-1.5">
                  Wallet
                </label>
                <input
                  id="modal-profile-wallet"
                  type="text"
                  value={`${kosasihWallet.cosmosAddress} (${kosasihWallet.balance.toLocaleString()} INFC)`}
                  readOnly
                  className="w-full rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)] px-3.5 py-2 text-xs font-mono text-[var(--text-muted)]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                className="px-4 py-2.5 text-xs font-medium bg-[var(--bg-canvas)] border border-[var(--border-hairline)] rounded-lg hover:opacity-85 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simpan</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
