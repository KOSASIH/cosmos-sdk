'use client';

import React, { useState } from 'react';
import { useDevnet } from '@/lib/devnet-store';

export default function StakingPage() {
  const { state, activeWallet, stakeInft, unstakeInft, claimAllRewards, advanceBlock } = useDevnet();
  const [selectedValidator, setSelectedValidator] = useState(
    state.validators[0]?.operatorAddress ?? ''
  );
  const [stakeAmount, setStakeAmount] = useState('1000');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const totalStaked = state.validators.reduce((sum, v) => sum + v.stakedByUser, 0);
  const totalRewards = state.validators.reduce((sum, v) => sum + v.pendingReward, 0);

  const handleStake = (e: React.FormEvent) => {
    e.preventDefault();
    const res = stakeInft(selectedValidator, Number(stakeAmount) || 0);
    setFeedback(res);
  };

  const handleUnstake = () => {
    const res = unstakeInft(selectedValidator, Number(stakeAmount) || 0);
    setFeedback(res);
  };

  const handleClaim = () => {
    const res = claimAllRewards();
    setFeedback({ ok: res.ok, message: res.message });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">
            Delegasi Validator Cosmos SDK · Akumulasi Reward per Blok Simulasi
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
            Staking &amp; Reward INFT
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={advanceBlock}
            className="px-4 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            Simulasi +1 Blok Reward
          </button>
          <button
            type="button"
            onClick={handleClaim}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Klaim Semua Reward ({totalRewards.toFixed(4)} INFT)
          </button>
        </div>
      </div>

      {/* Staking Summary KPIs */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400">Saldo Tersedia ({activeWallet.label})</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-slate-50">
            {activeWallet.balance.toLocaleString()} INFT
          </p>
        </div>
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400">Total Di-Stake</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-sky-400">
            {totalStaked.toLocaleString()} INFT
          </p>
        </div>
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-400">Reward Tertunda (Simulasi)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-emerald-400">
            {totalRewards.toFixed(4)} INFT
          </p>
        </div>
      </section>

      {feedback && (
        <div
          className={`px-4 py-3 rounded-lg border text-xs ${
            feedback.ok
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : 'border-red-500/30 bg-red-500/10 text-red-300'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Stake / Unstake Form */}
      <form
        onSubmit={handleStake}
        className="bg-[#0F172A] border border-slate-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-5">
          <label
            htmlFor="validator-select"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Pilih Validator
          </label>
          <select
            id="validator-select"
            value={selectedValidator}
            onChange={(e) => setSelectedValidator(e.target.value)}
            className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500"
          >
            {state.validators.map((val) => (
              <option key={val.operatorAddress} value={val.operatorAddress}>
                {val.moniker} (APR {val.apr}% · Komisi {val.commissionRate}%)
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="stake-amount"
            className="block text-xs font-medium text-slate-300 mb-1.5"
          >
            Jumlah INFT
          </label>
          <input
            id="stake-amount"
            type="number"
            min="1"
            step="any"
            value={stakeAmount}
            onChange={(e) => setStakeAmount(e.target.value)}
            className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-100 focus:outline-none focus:border-sky-500"
            required
          />
        </div>

        <div className="md:col-span-4 flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Stake INFT
          </button>
          <button
            type="button"
            onClick={handleUnstake}
            className="flex-1 px-4 py-2.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap"
          >
            Unstake
          </button>
        </div>
      </form>

      {/* Validators Table */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-100">Daftar Validator Devnet</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 font-medium">Validator</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">APR</th>
                <th className="py-3 px-4 font-medium text-right">Komisi</th>
                <th className="py-3 px-4 font-medium text-right">Voting Power</th>
                <th className="py-3 px-4 font-medium text-right">Stake Anda</th>
                <th className="py-3 px-4 font-medium text-right">Pending Reward</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.validators.map((v) => (
                <tr key={v.operatorAddress} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-100">{v.moniker}</p>
                    <p className="text-[11px] font-mono text-slate-500">{v.operatorAddress}</p>
                  </td>
                  <td className="py-3 px-4 font-mono text-emerald-400">{v.status}</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-100">
                    {v.apr.toFixed(1)}%
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-400">
                    {v.commissionRate}%
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-300">
                    {v.votingPower.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-sky-400">
                    {v.stakedByUser.toLocaleString()} INFT
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-400">
                    {v.pendingReward.toFixed(4)} INFT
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
