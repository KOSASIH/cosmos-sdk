'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Fingerprint,
  Lock,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import {
  autoSuggestGasAi,
  formatInfc,
  hashPqcSha3512,
  predictFeeAi,
  roundInfc,
  verifyPqcSha3512,
} from '@/lib/infinity_engine';
import { isValidInfinityAddress } from '@/lib/infinity_crypto';
import { useDevnet } from '@/lib/devnet-store';

export default function TransferPage() {
  const {
    state,
    activeWallet,
    executeSecuredTransfer,
    processDelayedTx,
    mintFaucet,
    burnInfc,
  } = useDevnet();

  const [channel, setChannel] = useState<'WORLD' | 'CHAIN' | 'WITHDRAW'>('CHAIN');
  const [recipient, setRecipient] = useState(
    state.wallets.find((w) => w.address !== activeWallet.address)?.address ??
      'infc1kosasih_treasury'
  );
  const [amountInput, setAmountInput] = useState('100');
  const [memo, setMemo] = useState('Transfer INFC Layer-1');
  const [confirmedCheck, setConfirmedCheck] = useState(false);

  // Confirmation Modal State
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [burnAmount, setBurnAmount] = useState('100');

  const numericAmount = roundInfc(Number(amountInput) || 0);

  const addrValidation = useMemo(
    () => isValidInfinityAddress(recipient.trim(), { allowLegacyGenesis: true }),
    [recipient]
  );

  const knownRecipient = useMemo(
    () => state.wallets.find((w) => w.address === recipient.trim()) ?? null,
    [state.wallets, recipient]
  );

  const isWhitelisted = useMemo(
    () => (activeWallet.whitelist ?? []).some((e) => e.address === recipient.trim()),
    [activeWallet.whitelist, recipient]
  );

  const isSelfSend = recipient.trim() === activeWallet.address;
  const channelFeePct =
    channel === 'WORLD'
      ? 0
      : channel === 'WITHDRAW'
      ? state.feeConfig.withdrawPct
      : state.feeConfig.chainTransferPct;
  const estimatedFee =
    channel === 'WORLD' ? 0 : roundInfc(Math.max(0.01, numericAmount * (channelFeePct / 100)));
  const totalDebit = roundInfc(numericAmount + estimatedFee);

  const availableChannelBalance =
    channel === 'WORLD' ? activeWallet.balanceWorld : activeWallet.balanceChain;
  const insufficientChannelBalance = numericAmount > 0 && availableChannelBalance < totalDebit;

  const feeAi = useMemo(
    () => predictFeeAi(260 + memo.length, state.tps),
    [memo.length, state.tps]
  );
  const gasAi = useMemo(
    () => autoSuggestGasAi('TRANSFER', Math.min(35, state.txs.length)),
    [state.txs.length]
  );
  const digestPreview = useMemo(
    () => hashPqcSha3512(`${activeWallet.address}:${recipient}:${numericAmount}:${memo}`),
    [activeWallet.address, recipient, numericAmount, memo]
  );
  const pqcVerified = useMemo(
    () =>
      verifyPqcSha3512(
        `${activeWallet.address}:${recipient}:${numericAmount}:${memo}`,
        digestPreview
      ),
    [activeWallet.address, recipient, numericAmount, memo, digestPreview]
  );

  const pendingWithdraws = useMemo(
    () => state.txs.filter((t) => t.status === 'Pending'),
    [state.txs]
  );

  const openConfirmationModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrValidation.valid || isSelfSend || numericAmount <= 0 || !confirmedCheck) return;
    setConfirmModalOpen(true);
  };

  const handleConfirmSend = (useBiometric = false) => {
    const res = executeSecuredTransfer({
      toAddress: recipient,
      amount: numericAmount,
      memo,
      channel,
      pin: pinInput,
      confirmedCheck,
      useBiometric,
    });
    if (res.ok) {
      setConfirmModalOpen(false);
      setPinInput('');
      setConfirmedCheck(false);
    }
  };

  const handleBurn = (e: React.FormEvent) => {
    e.preventDefault();
    burnInfc(Number(burnAmount) || 0, 'Manual Burn dari Halaman Transfer');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Anti-Salah-Kirim · Fee Transparan (50% Validator / 50% Kas) · PQC SHA3-512
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Transfer INFC, Withdraw &amp; Burn
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/wallet/backup"
            className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-surface)] border border-[var(--border-hairline)] hover:border-sky-500/50 rounded-lg"
          >
            Atur PIN &amp; Whitelist
          </Link>
          <button
            type="button"
            onClick={() => mintFaucet(10_000)}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Mint Faucet +10,000 INFC
          </button>
        </div>
      </div>

      {/* Panic Freeze Alert */}
      {activeWallet.isFrozen && (
        <section className="rounded-xl border border-red-500/50 bg-red-500/15 p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-red-200">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
            <span>
              <strong>PANIC FREEZE AKTIF:</strong> Akun Anda sedang dibekukan. Seluruh transfer &amp;
              withdraw keluar diblokir.
            </span>
          </div>
          <Link
            href="/wallet/backup"
            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-semibold"
          >
            Buka Kunci di Backup Wallet →
          </Link>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Kirim INFC Terproteksi */}
        <form
          onSubmit={openConfirmationModal}
          className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
        >
          {/* Channel Selector WORLD / CHAIN / WITHDRAW */}
          <div>
            <p className="text-xs font-medium mb-2">1. Pilih Jalur Saldo Pengiriman</p>
            <div className="grid grid-cols-3 gap-2 text-xs">
              {[
                { id: 'CHAIN' as const, title: 'CHAIN (0.1%)', bal: activeWallet.balanceChain },
                { id: 'WORLD' as const, title: 'WORLD (Fee 0)', bal: activeWallet.balanceWorld },
                { id: 'WITHDRAW' as const, title: 'WITHDRAW (0.1%)', bal: activeWallet.balanceChain },
              ].map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannel(ch.id)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    channel === ch.id
                      ? 'bg-sky-500/15 border-sky-500 text-sky-400'
                      : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                  }`}
                >
                  <p className="font-semibold">{ch.title}</p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                    {formatInfc(ch.bal)} INFC
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Insufficient Channel Balance Helper */}
          {insufficientChannelBalance && (
            <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200">
              <span>
                Saldo {channel} tidak cukup ({formatInfc(availableChannelBalance)} INFC). Total saldo
                Anda {formatInfc(activeWallet.balance)} INFC.
              </span>
              <Link
                href="/bridge"
                className="px-3 py-1.5 rounded-md bg-amber-400 text-slate-950 font-semibold whitespace-nowrap"
              >
                {channel === 'WORLD' ? 'Bridge CHAIN → WORLD Dulu' : 'Bridge WORLD → CHAIN Dulu'}
              </Link>
            </div>
          )}

          {/* Recipient + Anti-Salah-Kirim Lookup */}
          <div>
            <label htmlFor="recipient-input" className="block text-xs font-medium mb-1.5">
              2. Alamat Penerima Wajib infc1... (Tolak 0x...)
            </label>
            <input
              id="recipient-input"
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="infc1..."
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:border-sky-500"
              required
            />

            {/* Anti-Salah-Kirim Preview Badge */}
            <div className="mt-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3 text-xs flex flex-wrap items-center justify-between gap-2">
              {!recipient.trim() ? (
                <span className="text-[var(--text-muted)]">Masukkan alamat tujuan infc1...</span>
              ) : isSelfSend ? (
                <span className="text-red-400 font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  Dilarang mengirim ke alamat Anda sendiri!
                </span>
              ) : !addrValidation.valid ? (
                <span className="text-red-400 font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" />
                  {addrValidation.reason || 'Alamat INFC tidak valid'}
                </span>
              ) : knownRecipient ? (
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-sky-400 font-bold text-[11px]">
                    {knownRecipient.label.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-emerald-400 flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5" />
                      Penerima Dikenali: {knownRecipient.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">{knownRecipient.role}</p>
                  </div>
                </div>
              ) : (
                <span className="text-emerald-400 font-mono flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Format Alamat infc1... Valid (Wallet Eksternal)
                </span>
              )}

              {channel === 'WITHDRAW' && addrValidation.valid && !isSelfSend && (
                <span
                  className={`px-2 py-0.5 rounded font-mono text-[10px] font-bold ${
                    isWhitelisted
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : 'bg-amber-500/15 text-amber-300'
                  }`}
                >
                  {isWhitelisted ? 'WHITELIST INSTAN' : 'NON-WHITELIST (DELAY 10 MENIT)'}
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap gap-2">
              {state.wallets
                .filter((w) => w.address !== activeWallet.address)
                .map((w) => (
                  <button
                    key={w.address}
                    type="button"
                    onClick={() => setRecipient(w.address)}
                    className="px-2.5 py-1 text-xs bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-md transition-colors"
                  >
                    {w.label}
                  </button>
                ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="amount-input" className="block text-xs font-medium mb-1.5">
                3. Jumlah INFC (Presisi 0,01)
              </label>
              <input
                id="amount-input"
                type="number"
                step="0.01"
                min="0.01"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-sky-500"
                required
              />
            </div>

            <div>
              <label htmlFor="memo-input" className="block text-xs font-medium mb-1.5">
                Memo Transaksi
              </label>
              <input
                id="memo-input"
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Mandatory Checkbox Anti-Salah-Kirim */}
          <label className="flex items-center gap-2.5 text-xs cursor-pointer select-none p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
            <input
              type="checkbox"
              checked={confirmedCheck}
              onChange={(e) => setConfirmedCheck(e.target.checked)}
              className="w-4 h-4 accent-sky-400"
              required
            />
            <span>
              <strong>Saya sudah cek alamat ini benar</strong> dan transaksi di INFINITY CHAIN tidak
              bisa dibatalkan setelah masuk Block.
            </span>
          </label>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <span className="text-xs font-mono text-[var(--text-muted)]">
              Fee: {formatInfc(estimatedFee)} INFC · Total Debit: {formatInfc(totalDebit)} INFC
            </span>
            <button
              type="submit"
              disabled={
                activeWallet.isFrozen ||
                !addrValidation.valid ||
                isSelfSend ||
                numericAmount <= 0 ||
                !confirmedCheck
              }
              className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
            >
              Kirim INFC Sekarang
            </button>
          </div>
        </form>

        {/* Estimasi AI + PQC + Burn */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Keamanan &amp; Pembagian Fee</h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-500">
                <ShieldCheck className="w-4 h-4" />
                {pqcVerified ? 'SHA3-512 Verified' : 'Unverified'}
              </span>
            </div>

            <dl className="space-y-2 text-xs border-t border-[var(--border-hairline)] pt-4">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Fee Jalur {channel}</dt>
                <dd className="font-mono tabular-nums">{formatInfc(estimatedFee)} INFC</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Pembagian Fee (50/50)</dt>
                <dd className="font-mono text-sky-400">
                  {formatInfc(estimatedFee * 0.5)} Val / {formatInfc(estimatedFee * 0.5)} Kas
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Limit Withdraw Harian</dt>
                <dd className="font-mono tabular-nums">
                  {formatInfc(activeWallet.dailyWithdrawnInfc ?? 0)} /{' '}
                  {formatInfc(activeWallet.dailyWithdrawLimitInfc ?? 500)} INFC
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Rekomendasi Gas Oracle</dt>
                <dd className="font-mono tabular-nums">
                  {gasAi.suggestedGas.toLocaleString('id-ID')} ugas ({feeAi.confidencePct}%)
                </dd>
              </div>
            </dl>

            <div>
              <p className="text-xs font-medium mb-1.5">Preview SHA3-512 Digest</p>
              <p className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] font-mono text-[11px] text-[var(--text-muted)] break-all">
                {digestPreview}
              </p>
            </div>
          </section>

          <form
            onSubmit={handleBurn}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Burn Token INFC</h2>
              <span className="text-xs font-mono tabular-nums text-amber-500">
                Total Burn: {formatInfc(state.burnedSupply)} INFC
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Membakar INFC permanen dan mencatat transaksi IW-BURN-...
            </p>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                step="0.01"
                value={burnAmount}
                onChange={(e) => setBurnAmount(e.target.value)}
                className="flex-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono tabular-nums focus:outline-none focus:border-sky-500"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-red-100 bg-red-600 hover:bg-red-500 rounded-lg transition-colors whitespace-nowrap"
              >
                Burn INFC
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Antrean Withdraw Pending (Delay 10 Menit Non-Whitelist) */}
      {pendingWithdraws.length > 0 && (
        <section className="rounded-xl border border-amber-500/40 bg-amber-500/5 overflow-hidden">
          <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-semibold">
              Withdraw Pending Keamanan 10 Menit ({pendingWithdraws.length})
            </h2>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {pendingWithdraws.map((tx) => (
              <div
                key={tx.txHash}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-mono font-semibold text-amber-300">
                    {tx.txHash} · {formatInfc(tx.amount)} INFC → {tx.to}
                  </p>
                  <p className="text-[var(--text-muted)]">{tx.memo}</p>
                </div>
                <button
                  type="button"
                  onClick={() => processDelayedTx(tx.txHash, true)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg"
                >
                  Konfirmasi Selesai Delay (Simulasi 10m)
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tabel Saldo Semua Wallet */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">Saldo Wallet Terdaftar (WORLD + CHAIN)</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Wallet</th>
                <th className="py-3 px-4 font-medium">Alamat infc1...</th>
                <th className="py-3 px-4 font-medium text-right">WORLD</th>
                <th className="py-3 px-4 font-medium text-right">CHAIN</th>
                <th className="py-3 px-4 font-medium text-right">Total INFC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.wallets.map((w) => (
                <tr key={w.address} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4 font-medium">{w.label}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{w.address}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-400">
                    {formatInfc(w.balanceWorld)} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-sky-400">
                    {formatInfc(w.balanceChain)} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold">
                    {formatInfc(w.balance)} INFC
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal Konfirmasi Alamat Lengkap + PIN 6-Digit / Biometrik */}
      {confirmModalOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi Transfer INFC"
        >
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setConfirmModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-sky-500/40 bg-[var(--bg-surface)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-sky-400" />
                <div>
                  <h3 className="text-base font-bold">Konfirmasi Pengiriman INFC</h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Periksa alamat tujuan lengkap sebelum menandatangani
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="p-1.5 rounded-lg bg-[var(--bg-subtle)]"
                aria-label="Tutup modal konfirmasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-4 space-y-2 text-xs">
              <div>
                <p className="text-[var(--text-muted)]">Alamat Tujuan Lengkap:</p>
                <p className="font-mono text-sky-400 break-all font-semibold mt-0.5">
                  {recipient.trim()}
                </p>
                {knownRecipient && (
                  <p className="text-emerald-400 mt-0.5">Penerima: {knownRecipient.label}</p>
                )}
              </div>
              <div className="pt-2 border-t border-[var(--border-hairline)] flex justify-between">
                <span className="text-[var(--text-muted)]">Jalur &amp; Jumlah:</span>
                <span className="font-mono font-bold">
                  {channel} · {formatInfc(numericAmount)} INFC
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Fee Jaringan:</span>
                <span className="font-mono">{formatInfc(estimatedFee)} INFC</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">Total Potong Saldo:</span>
                <span className="font-mono font-bold text-amber-400">
                  {formatInfc(totalDebit)} INFC
                </span>
              </div>
            </div>

            {(channel !== 'WORLD' || activeWallet.pinHash) && (
              <div className="space-y-2">
                {!activeWallet.pinHash ? (
                  <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-300">
                    PIN Transaksi 6-digit belum diatur pada wallet ini.{' '}
                    <Link href="/wallet/backup" className="underline font-semibold">
                      Atur PIN di /wallet/backup →
                    </Link>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Masukkan PIN Transaksi (6 Digit)
                    </label>
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="******"
                      className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono"
                    />
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleConfirmSend(false)}
                className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg"
              >
                Konfirmasi &amp; Kirim INFC
              </button>
              {activeWallet.biometricEnabled && (
                <button
                  type="button"
                  onClick={() => handleConfirmSend(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold text-emerald-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg"
                >
                  <Fingerprint className="w-4 h-4" />
                  Biometrik
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
