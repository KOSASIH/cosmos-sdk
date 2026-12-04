'use client';

import React, { useMemo, useState } from 'react';
import { hashPqcSim, predictFeeOracle, useDevnet } from '@/lib/devnet-store';

export default function TransferPage() {
  const { state, activeWallet, transferInft } = useDevnet();
  const [recipient, setRecipient] = useState(
    state.wallets.find((w) => w.address !== activeWallet.address)?.address ??
      'cosmos1kosasih_treasury_devnet'
  );
  const [amountInput, setAmountInput] = useState('500');
  const [memo, setMemo] = useState('Transfer devnet x/infinity');
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const numericAmount = Number(amountInput) || 0;

  const feePrediction = useMemo(() => {
    const loadRatio = Math.min(1, state.tps / 3200);
    return predictFeeOracle(260 + memo.length, loadRatio);
  }, [state.tps, memo.length]);

  const digestPreview = useMemo(() => {
    return hashPqcSim(`${activeWallet.address}:${recipient}:${numericAmount}:${memo}`);
  }, [activeWallet.address, recipient, numericAmount, memo]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = transferInft(recipient, numericAmount, memo);
    setResult({ ok: res.ok, message: res.message });
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-slate-400">
          Modul x/infinity · Estimasi Fee x/ai · Digest SHA3-512 x/quantum (Simulasi)
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
          Transfer INFT Antar Wallet Devnet
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Transfer */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 bg-[#0F172A] border border-slate-800 rounded-xl p-6 space-y-5"
        >
          <div>
            <p className="text-xs text-slate-400">Wallet Pengirim Aktif</p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#0B1120] border border-slate-800">
              <div>
                <p className="text-sm font-medium text-slate-100">{activeWallet.label}</p>
                <p className="text-xs font-mono text-slate-400">{activeWallet.address}</p>
              </div>
              <span className="text-sm font-mono tabular-nums font-semibold text-sky-400">
                {activeWallet.balance.toLocaleString()} INFT
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="transfer-recipient"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Alamat Wallet Penerima
            </label>
            <input
              id="transfer-recipient"
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="cosmos1..."
              className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm font-mono text-slate-100 focus:outline-none focus:border-sky-500"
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
                    className="px-2.5 py-1 text-xs text-slate-300 bg-slate-800/80 hover:bg-slate-800 border border-slate-700 rounded-md transition-colors"
                  >
                    Pilih: {w.label}
                  </button>
                ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="transfer-amount"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Jumlah (INFT)
              </label>
              <input
                id="transfer-amount"
                type="number"
                step="any"
                min="0.0001"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-100 focus:outline-none focus:border-sky-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="transfer-memo"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Memo Transaksi
              </label>
              <input
                id="transfer-memo"
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {result && (
            <div
              className={`px-4 py-3 rounded-lg border text-xs ${
                result.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-red-500/30 bg-red-500/10 text-red-300'
              }`}
            >
              {result.message}
            </div>
          )}

          <div className="pt-1 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Tanpa private key asli · Simulasi lokal di browser
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Kirim INFT Sekarang
            </button>
          </div>
        </form>

        {/* Live AI Fee & Quantum Digest Preview */}
        <aside className="lg:col-span-5 bg-[#0F172A] border border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-100">
              Estimasi Oracle &amp; Digest Simulasi
            </h3>
            <p className="text-xs text-slate-400">
              Dihitung sebelum transaksi dicatat ke blok simulasi
            </p>
          </div>

          <dl className="space-y-3 text-xs border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">Prediksi Fee (x/ai)</dt>
              <dd className="font-mono tabular-nums text-slate-100">
                {feePrediction.predictedFeeInft} INFT
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">Estimasi Gas</dt>
              <dd className="font-mono tabular-nums text-slate-100">
                {feePrediction.estimatedGas.toLocaleString()} ugas
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">Confidence Oracle</dt>
              <dd className="font-mono tabular-nums text-emerald-400">
                {(feePrediction.confidence * 100).toFixed(1)}%
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-400">Total Debit</dt>
              <dd className="font-mono tabular-nums font-semibold text-sky-400">
                {(numericAmount + feePrediction.predictedFeeInft).toFixed(6)} INFT
              </dd>
            </div>
          </dl>

          <div className="border-t border-slate-800 pt-4">
            <p className="text-xs font-medium text-slate-300">
              Preview SHA3-512 Digest (x/quantum - Simulasi)
            </p>
            <p className="mt-2 p-3 rounded-lg bg-[#0B1120] border border-slate-800 font-mono text-[11px] text-slate-400 break-all">
              {digestPreview}
            </p>
          </div>
        </aside>
      </div>

      {/* Wallet Balances & Transfer History */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-100">Daftar Wallet Devnet</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 font-medium">Label</th>
                <th className="py-3 px-4 font-medium">Alamat</th>
                <th className="py-3 px-4 font-medium">Peran</th>
                <th className="py-3 px-4 font-medium text-right">Saldo INFT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.wallets.map((w) => (
                <tr key={w.address} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-medium text-slate-100 whitespace-nowrap">
                    {w.label}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-400">{w.address}</td>
                  <td className="py-3 px-4 text-slate-400">{w.role}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-100 whitespace-nowrap">
                    {w.balance.toLocaleString()} INFT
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
