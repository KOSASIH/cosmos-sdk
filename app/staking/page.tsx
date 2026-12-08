'use client';

import React, { useMemo, useState } from 'react';
import { Award, Coins, Landmark, Lock, ShieldCheck } from 'lucide-react';
import { formatInfc, roundInfc } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

export default function StakingPage() {
  const {
    state,
    activeWallet,
    delegateInfc,
    undelegateInfc,
    completeUnbonding,
    claimAllRewards,
    stakeChain,
    cancelStakeChain,
    lockVaultChain,
    forceOpenVault,
    borrowChainLoan,
    repayChainLoan,
    defaultSeizeLoan,
  } = useDevnet();

  const [selectedValidator, setSelectedValidator] = useState(
    state.validators[0]?.operatorAddress ?? ''
  );
  const [amountInput, setAmountInput] = useState('1000');

  // Chain Staking / Vault / Loan Form States
  const [planDays, setPlanDays] = useState<7 | 30 | 90>(30);
  const [chainStakeAmount, setChainStakeAmount] = useState('500');
  const [vaultAmount, setVaultAmount] = useState('1000');
  const [loanCollateral, setLoanCollateral] = useState('1000');
  const [loanTenor, setLoanTenor] = useState<7 | 30>(7);
  const [pinInput, setPinInput] = useState('');

  const totalStaked = state.validators.reduce((s, v) => s + v.stakedByUser, 0);
  const totalRewards = state.validators.reduce((s, v) => s + v.pendingReward, 0);

  const myChainStakes = useMemo(
    () => (state.chainStakes ?? []).filter((s) => s.ownerAddress === activeWallet.address),
    [state.chainStakes, activeWallet.address]
  );
  const myVaults = useMemo(
    () => (state.chainVaults ?? []).filter((v) => v.ownerAddress === activeWallet.address),
    [state.chainVaults, activeWallet.address]
  );
  const myLoans = useMemo(
    () => (state.chainLoans ?? []).filter((l) => l.borrowerAddress === activeWallet.address),
    [state.chainLoans, activeWallet.address]
  );

  const activeStakingLocked = roundInfc(
    myChainStakes.filter((s) => s.status === 'ACTIVE').reduce((sum, s) => sum + s.principalInfc, 0)
  );
  const activeVaultLocked = roundInfc(
    myVaults.filter((v) => v.status === 'LOCKED').reduce((sum, v) => sum + v.principalInfc, 0)
  );
  const activeCollateralLocked = roundInfc(
    myLoans.filter((l) => l.status === 'ACTIVE').reduce((sum, l) => sum + l.collateralInfc, 0)
  );
  const totalWealth = roundInfc(
    activeWallet.balance + activeStakingLocked + activeVaultLocked + activeCollateralLocked
  );
  const isVaultMember = activeVaultLocked >= 1000;

  const handleStake = (e: React.FormEvent) => {
    e.preventDefault();
    delegateInfc(selectedValidator, Number(amountInput) || 0);
  };

  const handleUnstake = () => {
    undelegateInfc(selectedValidator, Number(amountInput) || 0);
  };

  const maybePin = activeWallet.pinHash ? pinInput : undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            Staking Chain (7/30/90h) · Sovereign Vault (180h 40%) · Pinjaman 50% LTV · 5 PQC Validator (15% APY)
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight flex flex-wrap items-center gap-2.5">
            <span>Staking, Vault &amp; Pinjaman INFINITY CHAIN</span>
            {isVaultMember && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-mono">
                <Award className="w-3.5 h-3.5" />
                VAULT MEMBER
              </span>
            )}
          </h1>
        </div>

        <button
          type="button"
          onClick={claimAllRewards}
          className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap self-start"
        >
          Claim Reward ({totalRewards.toFixed(4)} INFC)
        </button>
      </div>

      {/* Total Kekayaan Aset INFC */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Saldo Tersedia (W+C)</p>
          <p className="mt-1.5 text-base font-mono font-bold">
            {formatInfc(activeWallet.balance)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Terkunci Staking Chain</p>
          <p className="mt-1.5 text-base font-mono font-bold text-sky-400">
            {formatInfc(activeStakingLocked)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Terkunci di Vault (180h)</p>
          <p className="mt-1.5 text-base font-mono font-bold text-emerald-400">
            {formatInfc(activeVaultLocked)} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
          <p className="text-[var(--text-muted)]">Jaminan Pinjaman</p>
          <p className="mt-1.5 text-base font-mono font-bold text-amber-400">
            {formatInfc(activeCollateralLocked)} INFC
          </p>
        </div>
        <div className="col-span-2 lg:col-span-1 rounded-xl border border-sky-500/40 bg-sky-500/10 p-4">
          <p className="text-sky-300">Total Kekayaan Aset</p>
          <p className="mt-1.5 text-base font-mono font-bold text-sky-400">
            {formatInfc(totalWealth)} INFC
          </p>
        </div>
      </section>

      {activeWallet.pinHash && (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[var(--text-muted)]">
            Wallet terproteksi PIN: masukkan PIN 6-digit untuk mengunci/membatalkan Staking, Vault, atau Pinjaman.
          </span>
          <input
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="PIN 6 digit"
            className="w-36 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 font-mono"
          />
        </div>
      )}

      {/* 3 Modul Terikat Ledger Chain: Staking 7/30/90h + Sovereign Vault 180h + Pinjaman Agunan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Staking Chain 7/30/90 Hari */}
        <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-sky-400" />
            <h2 className="text-sm font-bold">Staking Chain (7/30/90 Hari)</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Pilih tenor: 7 hari (2%), 30 hari (8%), atau 90 hari (25%). Batalkan awal terkena penalti 5% ke Kas.
          </p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { d: 7 as const, pct: '2%' },
              { d: 30 as const, pct: '8%' },
              { d: 90 as const, pct: '25%' },
            ].map((p) => (
              <button
                key={p.d}
                type="button"
                onClick={() => setPlanDays(p.d)}
                className={`p-2.5 rounded-lg border font-mono text-center ${
                  planDays === p.d
                    ? 'bg-sky-500/15 border-sky-500 text-sky-400 font-bold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                {p.d} Hari · {p.pct}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              stakeChain(planDays, Number(chainStakeAmount) || 0, maybePin);
            }}
            className="flex gap-2"
          >
            <input
              type="number"
              min="1"
              step="0.01"
              value={chainStakeAmount}
              onChange={(e) => setChainStakeAmount(e.target.value)}
              className="flex-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg whitespace-nowrap"
            >
              Kunci Staking
            </button>
          </form>

          {myChainStakes.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)] text-xs max-h-48 overflow-y-auto">
              {myChainStakes.map((stk) => (
                <div
                  key={stk.id}
                  className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1.5"
                >
                  <div className="flex justify-between font-mono">
                    <span className="font-bold text-sky-400">
                      {formatInfc(stk.principalInfc)} INFC ({stk.planDays}h · {stk.interestPct}%)
                    </span>
                    <span className={stk.status === 'ACTIVE' ? 'text-emerald-400' : 'text-[var(--text-muted)]'}>
                      {stk.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>Est. Bunga: +{formatInfc(stk.accruedInterestInfc)} INFC</span>
                    {stk.status === 'ACTIVE' && (
                      <button
                        type="button"
                        onClick={() => cancelStakeChain(stk.id, maybePin)}
                        className="text-amber-400 hover:underline font-semibold"
                      >
                        Batalkan Awal (-5%)
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 2. Sovereign Vault (180 Hari · 40% · Min 1,000 INFC) */}
        <section className="rounded-xl border border-emerald-500/30 bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold">Sovereign Vault (180 Hari · 40%)</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Minimal 1.000 INFC. Otomatis mendapat badge <strong className="text-emerald-400">VAULT MEMBER</strong>{' '}
            dan syarat Validator (≥10.000 INFC). Buka paksa sebelum jatuh tempo kena penalti 10%.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              lockVaultChain(Number(vaultAmount) || 0, maybePin);
            }}
            className="flex gap-2"
          >
            <input
              type="number"
              min="1000"
              step="0.01"
              value={vaultAmount}
              onChange={(e) => setVaultAmount(e.target.value)}
              className="flex-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg whitespace-nowrap"
            >
              Kunci Vault
            </button>
          </form>

          {myVaults.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)] text-xs max-h-48 overflow-y-auto">
              {myVaults.map((vlt) => (
                <div
                  key={vlt.id}
                  className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1.5"
                >
                  <div className="flex justify-between font-mono">
                    <span className="font-bold text-emerald-400">
                      {formatInfc(vlt.principalInfc)} INFC (180h · +{vlt.interestPct}%)
                    </span>
                    <span className={vlt.status === 'LOCKED' ? 'text-emerald-400' : 'text-[var(--text-muted)]'}>
                      {vlt.status}
                    </span>
                  </div>
                  {vlt.status === 'LOCKED' && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => forceOpenVault(vlt.id, maybePin)}
                        className="text-[11px] text-red-400 hover:underline font-semibold"
                      >
                        Buka Paksa (Penalti 10%)
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Pinjaman Agunan Chain (50% LTV · 1%/7 Hari) */}
        <section className="rounded-xl border border-amber-500/30 bg-[var(--bg-surface)] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Landmark className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold">Pinjaman Agunan Chain (50% LTV)</h2>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Jaminkan INFC → cair 50% ke Saldo WORLD (Jamin 1.000 → Pinjam 500). Bunga 1%/7 hari; gagal bayar menyita jaminan ke Kas.
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[7 as const, 30 as const].map((td) => (
              <button
                key={td}
                type="button"
                onClick={() => setLoanTenor(td)}
                className={`p-2 rounded-lg border font-mono ${
                  loanTenor === td
                    ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                    : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                }`}
              >
                Tenor {td} Hari ({td === 7 ? '1%' : '4%'})
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              borrowChainLoan(Number(loanCollateral) || 0, loanTenor, maybePin);
            }}
            className="space-y-2"
          >
            <div className="flex gap-2">
              <input
                type="number"
                min="100"
                step="0.01"
                value={loanCollateral}
                onChange={(e) => setLoanCollateral(e.target.value)}
                placeholder="Jaminan INFC"
                className="flex-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs font-mono"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-amber-950 bg-amber-400 hover:bg-amber-300 rounded-lg whitespace-nowrap"
              >
                Pinjam {formatInfc((Number(loanCollateral) || 0) * 0.5)}
              </button>
            </div>
          </form>

          {myLoans.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)] text-xs max-h-48 overflow-y-auto">
              {myLoans.map((ln) => (
                <div
                  key={ln.id}
                  className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1.5"
                >
                  <div className="flex justify-between font-mono">
                    <span>
                      Pinjam <strong className="text-amber-400">{formatInfc(ln.borrowedInfc)}</strong> (Tagihan{' '}
                      {formatInfc(ln.totalDueInfc)})
                    </span>
                    <span className={ln.status === 'ACTIVE' ? 'text-amber-400' : 'text-[var(--text-muted)]'}>
                      {ln.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Jaminan Terkunci: {formatInfc(ln.collateralInfc)} INFC
                  </p>
                  {ln.status === 'ACTIVE' && (
                    <div className="flex justify-between pt-1">
                      <button
                        type="button"
                        onClick={() => repayChainLoan(ln.id, maybePin)}
                        className="text-[11px] text-emerald-400 hover:underline font-semibold"
                      >
                        Lunasi Pinjaman
                      </button>
                      <button
                        type="button"
                        onClick={() => defaultSeizeLoan(ln.id)}
                        className="text-[11px] text-red-400 hover:underline"
                      >
                        Simulasi Gagal Bayar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* KPI Validator Staking (Preserved v1-v4) */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Saldo Tersedia ({activeWallet.label})</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold">
            {activeWallet.balance.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total Delegasi Validator</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-sky-500">
            {totalStaked.toLocaleString()} INFC
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Live Reward Validator (15% APY)</p>
          <p className="mt-2 text-2xl font-mono tabular-nums font-semibold text-emerald-500">
            {totalRewards.toFixed(4)} INFC
          </p>
        </div>
      </section>

      {/* Form Delegate / Undelegate */}
      <form
        onSubmit={handleStake}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-5">
          <label htmlFor="val-select" className="block text-xs font-medium mb-1.5">
            Pilih Genesis Validator
          </label>
          <select
            id="val-select"
            value={selectedValidator}
            onChange={(e) => setSelectedValidator(e.target.value)}
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
          >
            {state.validators.map((v) => (
              <option key={v.operatorAddress} value={v.operatorAddress}>
                {v.moniker} ({v.pqcAlgorithm} · Komisi {v.commissionRate}%)
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="stake-qty" className="block text-xs font-medium mb-1.5">
            Jumlah INFC
          </label>
          <input
            id="stake-qty"
            type="number"
            min="1"
            step="any"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:outline-none focus:border-sky-500"
            required
          />
        </div>

        <div className="md:col-span-4 flex items-center gap-3">
          <button
            type="submit"
            className="flex-1 px-4 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Delegate INFC
          </button>
          <button
            type="button"
            onClick={handleUnstake}
            className="flex-1 px-4 py-2.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
          >
            Undelegate (14 Hari)
          </button>
        </div>
      </form>

      {/* Tabel My Staking & Validator */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-sky-400" />
          <h2 className="text-sm font-semibold">Delegasi pada 5 PQC Genesis Validator</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Validator</th>
                <th className="py-3 px-4 font-medium">PQC Shield</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">APY</th>
                <th className="py-3 px-4 font-medium text-right">Voting Power</th>
                <th className="py-3 px-4 font-medium text-right">My Staking</th>
                <th className="py-3 px-4 font-medium text-right">Live Reward</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.validators.map((v) => (
                <tr key={v.operatorAddress} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4">
                    <p className="font-medium">{v.moniker}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">
                      {v.operatorAddress}
                    </p>
                  </td>
                  <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                    {v.pqcAlgorithm}
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-semibold ${
                      v.status === 'BONDED' ? 'text-emerald-500' : 'text-red-500'
                    }`}
                  >
                    {v.status}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">{v.apy}%</td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right">
                    {v.votingPower.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-sky-500 font-semibold">
                    {v.stakedByUser.toLocaleString()} INFC
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-500 font-semibold">
                    {v.pendingReward.toFixed(4)} INFC
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Antrean Unbonding 14 Hari Simulasi */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">Antrean Unbonding 14 Hari (Simulasi)</h2>
        </div>
        {state.unbondingQueue.length === 0 ? (
          <p className="p-5 text-xs text-[var(--text-muted)]">
            Belum ada token INFC dalam masa unbonding.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-hairline)]">
            {state.unbondingQueue.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs"
              >
                <div>
                  <p className="font-medium">
                    {item.amount.toLocaleString()} INFC dari {item.validatorMoniker}
                  </p>
                  <p className="text-[var(--text-muted)]">{item.remainingLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => completeUnbonding(item.id)}
                  className="px-3.5 py-1.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-md transition-colors whitespace-nowrap"
                >
                  Simulasi Selesai 14 Hari
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
