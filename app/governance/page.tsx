'use client';

import React, { useState } from 'react';
import { useDevnet } from '@/lib/devnet-store';

export default function GovernancePage() {
  const { state, activeWallet, createProposal, voteProposal } = useDevnet();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createProposal(title, description);
    if (res.ok) {
      setTitle('');
      setDescription('');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          DAO Super Governance (x/gov) · Deposit Proposal 1,000 INFC · Quorum 40% · Live Voting
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">DAO Super Governance (x/gov)</h1>
      </div>

      {/* Form Buat Proposal Baru */}
      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Buat Proposal Baru</h2>
          <span className="text-xs font-mono text-amber-500">
            Wajib Deposit: 1,000 INFC (Saldo: {activeWallet.balance.toLocaleString()} INFC)
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label htmlFor="gov-title" className="block text-xs font-medium mb-1.5">
              Judul Proposal
            </label>
            <input
              id="gov-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: IC-03: Aktifkan Insentif DEX Liquidity Mining"
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              required
            />
          </div>
          <div>
            <label htmlFor="gov-desc" className="block text-xs font-medium mb-1.5">
              Deskripsi Proposal
            </label>
            <textarea
              id="gov-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Jelaskan perubahan parameter Layer-1 INFINITY CHAIN..."
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              required
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Ajukan Proposal (Deposit 1,000 INFC)
          </button>
        </div>
      </form>

      {/* Daftar Proposal */}
      <section className="space-y-4">
        {state.governance.map((prop) => {
          const totalVotes =
            prop.yesVotes + prop.noVotes + prop.abstainVotes + prop.vetoVotes;
          const quorumPct = Math.min(100, Math.round((totalVotes / prop.quorumRequired) * 100));
          const yesPct = totalVotes > 0 ? Math.round((prop.yesVotes / totalVotes) * 100) : 0;
          const noPct = totalVotes > 0 ? Math.round((prop.noVotes / totalVotes) * 100) : 0;
          const vetoPct = totalVotes > 0 ? Math.round((prop.vetoVotes / totalVotes) * 100) : 0;
          const votingOpen = prop.status === 'VOTING' || prop.status === 'VOTING_PERIOD';

          return (
            <article
              key={prop.id}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-mono text-[var(--text-muted)]">
                    Proposal #{prop.id} · Deposit {prop.depositInfc.toLocaleString()} INFC · Pengusul:{' '}
                    {prop.proposer}
                  </p>
                  <h3 className="mt-1 text-base font-semibold">{prop.title}</h3>
                </div>
                <span
                  className={`text-xs font-mono font-semibold ${
                    prop.status === 'PASSED' || prop.status === 'EXECUTED'
                      ? 'text-emerald-500'
                      : prop.status === 'REJECTED'
                      ? 'text-red-500'
                      : 'text-sky-500'
                  }`}
                >
                  {prop.status}
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {prop.description}
              </p>

              {/* Quorum 40% Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono tabular-nums">
                  <span className="text-[var(--text-muted)]">Quorum Progress (Min 40%)</span>
                  <span>
                    {totalVotes.toLocaleString()} / {prop.quorumRequired.toLocaleString()} ({quorumPct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
                  <div className="h-full bg-sky-500 transition-all" style={{ width: `${quorumPct}%` }} />
                </div>
              </div>

              {/* Hasil Voting Live */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap justify-between gap-2 text-xs font-mono tabular-nums">
                  <span className="text-emerald-500">Yes: {prop.yesVotes.toLocaleString()} ({yesPct}%)</span>
                  <span className="text-red-500">No: {prop.noVotes.toLocaleString()} ({noPct}%)</span>
                  <span className="text-[var(--text-muted)]">
                    Abstain: {prop.abstainVotes.toLocaleString()}
                  </span>
                  <span className="text-amber-500">
                    Veto: {prop.vetoVotes.toLocaleString()} ({vetoPct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden flex">
                  <div className="h-full bg-emerald-500 transition-all" style={{ width: `${yesPct}%` }} />
                  <div className="h-full bg-red-500 transition-all" style={{ width: `${noPct}%` }} />
                  <div className="h-full bg-amber-500 transition-all" style={{ width: `${vetoPct}%` }} />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={!votingOpen}
                  onClick={() => voteProposal(prop.id, 'yes')}
                  className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 disabled:opacity-40 rounded-lg transition-colors"
                >
                  Vote Yes
                </button>
                <button
                  type="button"
                  disabled={!votingOpen}
                  onClick={() => voteProposal(prop.id, 'no')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 disabled:opacity-40 rounded-lg transition-colors"
                >
                  Vote No
                </button>
                <button
                  type="button"
                  disabled={!votingOpen}
                  onClick={() => voteProposal(prop.id, 'abstain')}
                  className="px-4 py-2 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] disabled:opacity-40 rounded-lg transition-colors"
                >
                  Vote Abstain
                </button>
                <button
                  type="button"
                  disabled={!votingOpen}
                  onClick={() => voteProposal(prop.id, 'veto')}
                  className="px-4 py-2 text-xs font-semibold text-amber-950 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 rounded-lg transition-colors"
                >
                  Vote Veto
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
