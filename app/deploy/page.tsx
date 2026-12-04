'use client';

import React, { useState } from 'react';
import { useDevnet } from '@/lib/devnet-store';

const MODULES = [
  'x/bank',
  'x/staking',
  'x/gov',
  'x/quantum',
  'x/ai',
  'x/ibc',
  'x/nft',
  'x/evidence',
];

export default function DeployPage() {
  const { state, activeWallet, deployDApp, toggleDAppStatus } = useDevnet();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('DeFi / AMM');
  const [description, setDescription] = useState('');
  const [selectedModules, setSelectedModules] = useState<string[]>(['x/bank', 'x/quantum']);

  const toggleModule = (mod: string) => {
    setSelectedModules((prev) =>
      prev.includes(mod) ? prev.filter((m) => m !== mod) : [...prev, mod]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = deployDApp({
      name,
      category,
      description,
      modules: selectedModules,
    });
    if (res.ok) {
      setName('');
      setDescription('');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Deploy Smart Contract / dApp Simulasi di atas Layer-1 {state.chainId} · Checksum SHA3-512
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Deploy dApp ke INFINITY CHAIN</h1>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="dapp-name" className="block text-xs font-medium mb-1.5">
              Nama dApp
            </label>
            <input
              id="dapp-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: INFC PQC Liquidity Vault"
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label htmlFor="dapp-cat" className="block text-xs font-medium mb-1.5">
              Kategori
            </label>
            <select
              id="dapp-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
            >
              <option value="DeFi / AMM">DeFi / AMM</option>
              <option value="AI & Telemetry">AI &amp; Telemetry</option>
              <option value="Governance DAO">Governance DAO</option>
              <option value="NFT & Gaming">NFT &amp; Gaming</option>
              <option value="Cross-Chain IBC">Cross-Chain IBC</option>
            </select>
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium mb-2">8 Modul Layer-1 Terhubung</span>
          <div className="flex flex-wrap gap-2">
            {MODULES.map((mod) => {
              const active = selectedModules.includes(mod);
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => toggleModule(mod)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${
                    active
                      ? 'bg-sky-500/15 text-sky-400 border-sky-500/40'
                      : 'bg-[var(--bg-canvas)] text-[var(--text-muted)] border-[var(--border-hairline)]'
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="dapp-desc" className="block text-xs font-medium mb-1.5">
            Deskripsi
          </label>
          <textarea
            id="dapp-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan arsitektur atau tujuan dApp di INFINITY CHAIN..."
            className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-xs font-mono text-[var(--text-muted)]">
            Deployer: {activeWallet.address}
          </span>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Deploy dApp
          </button>
        </div>
      </form>

      {/* List Deployed dApps */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-semibold">dApp Terdeploy ({state.dapps.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-3 px-4 font-medium">Nama dApp</th>
                <th className="py-3 px-4 font-medium">Kategori</th>
                <th className="py-3 px-4 font-medium">Modul</th>
                <th className="py-3 px-4 font-medium">Checksum SHA3-512</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {state.dapps.map((d) => (
                <tr key={d.id} className="hover:bg-[var(--bg-subtle)]/40">
                  <td className="py-3 px-4">
                    <p className="font-medium">{d.name}</p>
                    <p className="text-[11px] text-[var(--text-muted)] max-w-xs truncate">
                      {d.description}
                    </p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">{d.category}</td>
                  <td className="py-3 px-4 font-mono text-sky-500 whitespace-nowrap">
                    {d.modules.join(', ')}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-muted)] whitespace-nowrap">
                    {d.checksumSha3512.slice(0, 16)}...
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-semibold whitespace-nowrap ${
                      d.status === 'Running' ? 'text-emerald-500' : 'text-amber-500'
                    }`}
                  >
                    {d.status}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleDAppStatus(d.id)}
                      className="px-3 py-1.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-md transition-colors"
                    >
                      {d.status === 'Running' ? 'Pause' : 'Run'}
                    </button>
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
