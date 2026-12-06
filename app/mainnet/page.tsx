'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Rocket,
  Server,
  ShieldCheck,
  Terminal,
  UserPlus,
  X,
} from 'lucide-react';
import { CHAIN_ID, MAX_SUPPLY } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

function formatCountdown(remainingMs: number) {
  const safeMs = Math.max(0, remainingMs);
  const totalSeconds = Math.floor(safeMs / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    formatted: `${pad(days)}:${pad(hours)}:${pad(minutes)}:${pad(seconds)}`,
  };
}

const NODE_SETUP_STEPS = [
  {
    step: 'Step 1: Install Cosmos SDK',
    desc: 'Build Cosmos SDK & binary infinityd dari source resmi (Go 1.22+)',
    command: 'git clone https://github.com/cosmos/cosmos-sdk.git && cd cosmos-sdk && make install',
  },
  {
    step: 'Step 2: Init Node',
    desc: 'Inisialisasi node genesis ke Chain ID resmi infinity-chain-1',
    command: 'infinityd init my-node --chain-id infinity-chain-1',
  },
  {
    step: 'Step 3: Start Node',
    desc: 'Jalankan node validator dengan CometBFT + PQC ML-DSA-65',
    command: 'infinityd start',
  },
];

const LAUNCH_CHECKLIST = [
  { label: 'Whitepaper v3.3 Done', done: true, detail: 'Complete · INFC Standalone' },
  { label: '5 Genesis Validators Bonded', done: true, detail: '5/5 BONDED · 197.7M+ VP' },
  { label: 'Burn Engine Audited', done: true, detail: '0.1% DEX · 0.5% NFT · 0.01 TX' },
  {
    label: 'Bridge IBC Tested - INFC <-> USDT/ETH/SOL/BTC',
    done: true,
    detail: 'Multi-Chain Relayer Active',
  },
  { label: 'Profile & ID Card System Live', done: true, detail: 'INFC-VAL-0001 Verified' },
  {
    label: 'Institutional Audit - IN PROGRESS (85%)',
    done: false,
    detail: 'IN PROGRESS (85%)',
  },
  {
    label: 'Genesis Block #1 - PENDING - Waiting for Launch',
    done: false,
    detail: 'PENDING - Waiting for Launch',
  },
];

export default function MainnetGenesisPage() {
  const { state, activeWallet, hydrated, joinAsValidator } = useDevnet();
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [joinModalOpen, setJoinModalOpen] = useState(false);
  const [valName, setValName] = useState('');
  const [valWallet, setValWallet] = useState('');
  const [valStake, setValStake] = useState('100000');
  const [copiedCmdIdx, setCopiedCmdIdx] = useState<number | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (activeWallet?.address && !valWallet) {
      setValWallet(activeWallet.address);
    }
  }, [activeWallet?.address, valWallet]);

  const targetMs = state.mainnetGenesisTargetMs || nowMs + 7 * 86_400_000;
  const countdown = hydrated
    ? formatCountdown(targetMs - nowMs)
    : { days: '07', hours: '00', minutes: '00', seconds: '00', formatted: '07:00:00:00' };

  const bondedCount = state.validators.filter((v) => v.status === 'BONDED').length;
  const kosasihTreasury =
    state.wallets.find((w) => w.address === 'infc1kosasih_treasury')?.balance ?? 249_000_000;

  const handleDownloadGenesis = () => {
    const genesisPayload = {
      genesis_time: new Date(targetMs).toISOString(),
      chain_id: CHAIN_ID,
      chain_name: 'INFINITY CHAIN',
      native_coin: 'INFC',
      consensus: {
        engine: 'CometBFT + PQC ML-DSA-65',
        block_time_ms: 3000,
        finality_ms: 730,
      },
      supply: {
        genesis_supply: MAX_SUPPLY,
        formatted: '1.000.000.000 INFC',
        burned_testnet_infc: state.burnedSupply,
      },
      genesis_validator_1: {
        name: state.kosasihProfile.name,
        validator_id: state.kosasihProfile.validatorId,
        allocation_infc: kosasihTreasury,
      },
      validators: [
        ...state.validators.map((v, idx) => ({
          rank: idx + 1,
          moniker: v.moniker,
          operator_address: v.operatorAddress,
          pqc_algorithm: v.pqcAlgorithm,
          voting_power_infc: v.votingPower,
          commission_pct: v.commissionRate,
          status: v.status,
        })),
        ...(state.validatorApplications ?? []).map((app, idx) => ({
          rank: state.validators.length + idx + 1,
          moniker: app.name,
          wallet: app.wallet,
          stake_amount_infc: app.stakeAmount,
          status: app.status,
          submitted_at: app.submittedAt,
        })),
      ],
    };

    const blob = new Blob([JSON.stringify(genesisPayload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'genesis.json';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setDownloadNotice('genesis.json berhasil diunduh untuk infinity-chain-1!');
    setTimeout(() => setDownloadNotice(null), 4000);
  };

  const handleCopyCommand = async (cmd: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedCmdIdx(idx);
      setTimeout(() => setCopiedCmdIdx(null), 2000);
    } catch {
      setCopiedCmdIdx(idx);
      setTimeout(() => setCopiedCmdIdx(null), 2000);
    }
  };

  const handleSubmitValidator = (e: React.FormEvent) => {
    e.preventDefault();
    const res = joinAsValidator(valName, valWallet, Number(valStake));
    if (res.ok) {
      setValName('');
      setValStake('100000');
      setJoinModalOpen(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header & Top Actions */}
      <section className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-[11px] font-mono font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            STATUS: GENESIS PREPARATION - 98% READY
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight flex items-center gap-2.5">
            <Rocket className="w-7 h-7 text-sky-400 shrink-0" />
            <span>Mainnet Genesis - LIVE</span>
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Transisi resmi dari <span className="font-mono text-sky-400">Testnet Block #{state.blockHeight.toLocaleString()}</span> menuju{' '}
            <span className="font-mono text-emerald-400">Mainnet Block #1</span> · Chain ID{' '}
            <span className="font-mono">{CHAIN_ID}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleDownloadGenesis}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Download Genesis.json
          </button>
          <button
            type="button"
            onClick={() => {
              setValWallet(activeWallet.address);
              setJoinModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            Join as Validator
          </button>
        </div>
      </section>

      {downloadNotice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-300 flex items-center justify-between gap-3">
          <span>{downloadNotice}</span>
          <button
            type="button"
            onClick={() => setDownloadNotice(null)}
            className="text-emerald-300 hover:text-white"
            aria-label="Tutup pemberitahuan download"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Big Live Countdown Banner */}
      <section className="rounded-2xl border border-sky-500/40 bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950/60 p-6 sm:p-8 text-white shadow-xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-mono tracking-wider text-sky-400 uppercase">
            INFINITY CHAIN v4.0 · MAINNET GENESIS LAUNCH
          </span>
          <span className="text-xs font-mono text-emerald-400">
            Testnet Block #{state.blockHeight.toLocaleString()} -&gt; Mainnet Block #1 Soon
          </span>
        </div>

        <div className="text-center py-2 space-y-3">
          <p className="text-xs sm:text-sm font-mono tracking-widest text-sky-300">
            MAINNET GENESIS - T-MINUS {countdown.formatted}
          </p>
          <div className="grid grid-cols-4 gap-2 sm:gap-4 max-w-xl mx-auto">
            {[
              { label: 'HARI', value: countdown.days },
              { label: 'JAM', value: countdown.hours },
              { label: 'MENIT', value: countdown.minutes },
              { label: 'DETIK', value: countdown.seconds },
            ].map((slot) => (
              <div
                key={slot.label}
                className="rounded-xl bg-slate-900/90 border border-sky-500/30 py-3 sm:py-4 px-2"
              >
                <p className="text-2xl sm:text-4xl font-mono tabular-nums font-bold text-white">
                  {slot.value}
                </p>
                <p className="mt-1 text-[10px] font-mono tracking-widest text-sky-400">
                  {slot.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <span className="text-emerald-400">
            STATUS: GENESIS PREPARATION - 98% READY
          </span>
          <span className="text-slate-300">
            CometBFT + PQC ML-DSA-65 · Finality &lt; 1s
          </span>
        </div>
      </section>

      {/* Genesis Block Info + Launch Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Genesis Block Info */}
        <section className="lg:col-span-6 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-sky-500" />
              <h2 className="text-sm font-semibold">Genesis Block Info</h2>
            </div>
            <span className="text-[11px] font-mono text-sky-400">infinity-chain-1</span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)] text-xs">
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[var(--text-muted)]">Chain ID</span>
              <span className="font-mono font-semibold text-sky-400">infinity-chain-1</span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[var(--text-muted)]">Genesis Validator #1</span>
              <span className="font-mono font-semibold text-right text-emerald-400">
                {state.kosasihProfile.name} - {state.kosasihProfile.validatorId} -{' '}
                {kosasihTreasury.toLocaleString('id-ID')} INFC
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[var(--text-muted)]">Total Validators</span>
              <span className="font-mono font-semibold text-emerald-500">
                {bondedCount}/{state.validators.length} BONDED
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[var(--text-muted)]">Genesis Supply</span>
              <span className="font-mono font-semibold">1.000.000.000 INFC</span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[var(--text-muted)]">Genesis Time</span>
              <span className="font-mono font-semibold text-amber-400">
                Block #1 - Coming Soon
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[var(--text-muted)]">Consensus</span>
              <span className="font-mono font-semibold text-sky-400">
                CometBFT + PQC ML-DSA-65
              </span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={handleDownloadGenesis}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[var(--bg-canvas)] border border-sky-500/40 text-sky-400 hover:bg-sky-500/10 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download Genesis.json
            </button>
            <Link
              href="/validators"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] hover:border-sky-500/40 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              Lihat 5 Genesis Validators →
            </Link>
          </div>
        </section>

        {/* Mainnet Launch Checklist */}
        <section className="lg:col-span-6 rounded-xl border border-emerald-500/30 bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">Mainnet Launch Checklist</h2>
              <p className="text-xs text-[var(--text-muted)]">
                Kesiapan infrastruktur Layer-1 sebelum Block #1 Mainnet
              </p>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400">98% Ready</span>
          </div>

          {/* Progress Bar 98% */}
          <div className="space-y-1.5">
            <div className="h-3 w-full rounded-full bg-[var(--bg-canvas)] border border-[var(--border-hairline)] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-emerald-400 rounded-full transition-all duration-500"
                style={{ width: '98%' }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
              <span>5/7 Milestone Selesai · 1 Audit 85%</span>
              <span className="text-emerald-400 font-semibold">98% Ready</span>
            </div>
          </div>

          <div className="space-y-2">
            {LAUNCH_CHECKLIST.map((item) => (
              <div
                key={item.label}
                className={`p-2.5 rounded-lg border text-xs flex items-center justify-between gap-3 ${
                  item.done
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {item.done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                  <span className="font-medium truncate">
                    {item.done ? '[✓]' : '[ ]'} {item.label}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-mono shrink-0 ${
                    item.done ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {item.done ? 'DONE' : 'ACTIVE'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Node Setup Guide */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-sky-500" />
            <div>
              <h2 className="text-sm font-semibold">
                Node Setup Guide — Cara Menjadi Validator Node
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Jalankan node validator CometBFT + PQC ML-DSA-65 pada jaringan infinity-chain-1
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setValWallet(activeWallet.address);
              setJoinModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Daftarkan Node Anda
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {NODE_SETUP_STEPS.map((s, idx) => {
            const isCopied = copiedCmdIdx === idx;
            return (
              <div
                key={s.step}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-bold text-sky-400">{s.step}</p>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">{s.desc}</p>
                </div>
                <div className="rounded-lg bg-slate-950 border border-slate-800 p-3 flex items-start justify-between gap-2">
                  <code className="text-[11px] font-mono text-emerald-300 break-all">
                    {s.command}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopyCommand(s.command, idx)}
                    className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 shrink-0 transition-colors"
                    aria-label={`Copy ${s.step}`}
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Validator Applicant Queue */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">
              Antrean Pendaftar Validator Mainnet ({(state.validatorApplications ?? []).length})
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Validator yang bergabung melalui formulir Join as Validator tersimpan otomatis di localStorage
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setValWallet(activeWallet.address);
              setJoinModalOpen(true);
            }}
            className="text-xs font-semibold text-sky-400 hover:underline"
          >
            + Join as Validator
          </button>
        </div>

        {(state.validatorApplications ?? []).length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--text-muted)]">
            Belum ada pendaftar validator baru. Klik tombol &ldquo;Join as Validator&rdquo; untuk mendaftarkan node Anda ke genesis.json.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                  <th className="py-3 px-4 font-medium">Nama Validator</th>
                  <th className="py-3 px-4 font-medium">Wallet</th>
                  <th className="py-3 px-4 font-medium text-right">Stake Amount</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium text-right">Waktu Daftar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)]">
                {(state.validatorApplications ?? []).map((app) => (
                  <tr key={app.id} className="hover:bg-[var(--bg-subtle)]/40">
                    <td className="py-3 px-4 font-semibold">{app.name}</td>
                    <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{app.wallet}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold text-emerald-400">
                      {app.stakeAmount.toLocaleString()} INFC
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] font-semibold ${
                          app.status === 'GENESIS_READY'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-sky-500/15 text-sky-400 border border-sky-500/30'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-right text-[var(--text-muted)]">
                      {new Date(app.submittedAt).toLocaleTimeString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Modal Join as Validator */}
      {joinModalOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Join as Validator Mainnet"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setJoinModalOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleSubmitValidator}
            className="relative z-10 w-full max-w-md rounded-2xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold">Join as Validator — Mainnet</h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Daftarkan node validator ke daftar Genesis infinity-chain-1
                </p>
              </div>
              <button
                type="button"
                onClick={() => setJoinModalOpen(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                aria-label="Tutup modal validator"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="val-name" className="block font-medium mb-1">
                  Name (Moniker Validator)
                </label>
                <input
                  id="val-name"
                  type="text"
                  required
                  value={valName}
                  onChange={(e) => setValName(e.target.value)}
                  placeholder="Contoh: Nusantara Quantum Node"
                  className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2.5 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label htmlFor="val-wallet" className="block font-medium mb-1">
                  Wallet Address (infc1... / cosmos1...)
                </label>
                <input
                  id="val-wallet"
                  type="text"
                  required
                  value={valWallet}
                  onChange={(e) => setValWallet(e.target.value)}
                  placeholder="infc1..."
                  className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2.5 font-mono focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label htmlFor="val-stake" className="block font-medium mb-1">
                  Stake Amount (Minimal 1,000 INFC)
                </label>
                <input
                  id="val-stake"
                  type="number"
                  min={1000}
                  step={100}
                  required
                  value={valStake}
                  onChange={(e) => setValStake(e.target.value)}
                  className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2.5 font-mono focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setJoinModalOpen(false)}
                className="px-4 py-2 text-xs font-medium rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors"
              >
                Simpan Validator
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
