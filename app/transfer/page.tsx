'use client';

import React, { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import {
  autoSuggestGasAi,
  hashPqcSha3512,
  predictFeeAi,
  verifyPqcSha3512,
} from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function TransferPage() {
  const { state, activeWallet, transferInfc, mintFaucet, burnInfc } = useDevnet();
  const [recipient, setRecipient] = useState(
    state.wallets.find((w) => w.address !== activeWallet.address)?.address ??
      'infc1kosasih_treasury'
  );
  const [amountInput, setAmountInput] = useState('500');
  const [memo, setMemo] = useState('Transfer INFC Layer-1');
  const [burnAmount, setBurnAmount] = useState('100');

  const numericAmount = Number(amountInput) || 0;

  const feeAi = useMemo(
    () => predictFeeAi(260 + memo.length, state.tps),
    [memo.length, state.tps]
  );

  const gasAi = useMemo(
    () => autoSuggestGasAi('TRANSFER', Math.min(35, state.txs.length)),
    [state.txs.length]
  );

  const totalDebit = Number((numericAmount + feeAi.predictedFee).toFixed(6));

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

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    transferInfc(recipient, numericAmount, memo);
  };

  const handleBurn = (e: React.FormEvent) => {
    e.preventDefault();
    burnInfc(Number(burnAmount) || 0);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Modul x/bank · Oracle Fee x/ai · PQC Shield SHA3-512 x/quantum
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Transfer, Faucet &amp; Burn INFC
          </h1>
        </div>

        <button
          type="button"
          onClick={() => mintFaucet(10_000)}
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap self-start"
        >
          Mint Faucet +10,000 INFC
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Kirim INFC */}
        <form
          onSubmit={handleTransfer}
          className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
        >
          <div>
            <p className="text-xs text-[var(--text-muted)]">Wallet Pengirim Aktif</p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
              <div>
                <p className="text-sm font-medium">{activeWallet.label}</p>
                <p className="text-xs font-mono text-[var(--text-muted)]">{activeWallet.address}</p>
              </div>
              <span className="text-sm font-mono tabular-nums font-semibold text-sky-500">
                {activeWallet.balance.toLocaleString()} INFC
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="recipient-input" className="block text-xs font-medium mb-1.5">
              Pilih / Masukkan Alamat Penerima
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
                Jumlah INFC
              </label>
              <input
                id="amount-input"
                type="number"
                step="any"
                min="0.0001"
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

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <span className="text-xs text-[var(--text-muted)]">
              Block +1 otomatis · Disimpan ke localStorage
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
            >
              Kirim INFC Sekarang
            </button>
          </div>
        </form>

        {/* Estimasi Fee AI + PQC Shield Preview + Burn */}
        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Estimasi AI &amp; PQC Shield</h2>
              <span className="inline-flex items-center gap-1.5 text-xs font-mono text-emerald-500">
                <ShieldCheck className="w-4 h-4" />
                {pqcVerified ? 'Quantum-Safe (Sim)' : 'Unverified'}
              </span>
            </div>

            <dl className="space-y-2.5 text-xs border-t border-[var(--border-hairline)] pt-4">
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Estimasi Fee AI (x/ai)</dt>
                <dd className="font-mono tabular-nums">{feeAi.predictedFee} INFC</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Rekomendasi Gas</dt>
                <dd className="font-mono tabular-nums">{gasAi.suggestedGas.toLocaleString()} ugas</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[var(--text-muted)]">Confidence Oracle</dt>
                <dd className="font-mono tabular-nums text-emerald-500">{feeAi.confidencePct}%</dd>
              </div>
              <div className="flex justify-between gap-4 pt-2 border-t border-[var(--border-hairline)]">
                <dt className="font-medium">Total Debit</dt>
                <dd className="font-mono tabular-nums font-semibold text-sky-500">
                  {totalDebit.toFixed(6)} INFC
                </dd>
              </div>
            </dl>

            <div>
              <p className="text-xs font-medium mb-1.5">Preview SHA3-512 Digest (Simulasi PQC)</p>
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
              <h2 className="text-sm font-semibold">Burn Token INFC (x/bank)</h2>
              <span className="text-xs font-mono tabular-nums text-amber-500">
                Total Burn: {state.burnedSupply.toLocaleString()} INFC
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Mengurangi suplai beredar dari wallet aktif secara simulasi.
            </p>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min="1"
                step="any"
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

      {/* Saldo Semua Wallet & Riwayat Transfer */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">Saldo Wallet Genesis &amp; Simulasi</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Wallet</th>
                <th className="py-3 px-4 font-medium">Peran</th>
                <th className="py-3 px-4 font-medium">Alamat</th>
                <th className="py-3 px-4 font-medium text-right">Saldo INFC</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.wallets.map((w) => (
                <tr key={w.address} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4 font-medium">{w.label}</td>
                  <td className="py-3 px-4 text-[var(--text-muted)]">{w.role}</td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{w.address}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold">
                    {w.balance.toLocaleString()} INFC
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
