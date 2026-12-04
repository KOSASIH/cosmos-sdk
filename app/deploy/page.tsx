'use client';

import React, { useState } from 'react';
import { useDevnet } from '@/lib/devnet-store';

const AVAILABLE_MODULES = ['x/infinity', 'x/ai', 'x/quantum'];

export default function DeployPage() {
  const { state, activeWallet, deployDApp, toggleDAppStatus } = useDevnet();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('DeFi / AMM');
  const [modules, setModules] = useState<string[]>(['x/infinity', 'x/quantum']);
  const [gasBudget, setGasBudget] = useState('350000');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null);

  const toggleModule = (mod: string) => {
    setModules((prev) =>
      prev.includes(mod) ? prev.filter((item) => item !== mod) : [...prev, mod]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = deployDApp({
      name,
      category,
      modules,
      gasBudget: Number(gasBudget) || 250000,
      description,
    });
    setResult({ ok: res.ok, message: res.message });
    if (res.ok) {
      setName('');
      setDescription('');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-slate-400">
          Simulasi Deployment dApp ke Cosmos SDK Devnet · Checksum SHA3-512
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
          Deploy dApp ke Infinity Net
        </h2>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-[#0F172A] border border-slate-800 rounded-xl p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="dapp-name" className="block text-xs font-medium text-slate-300 mb-1.5">
              Nama dApp
            </label>
            <input
              id="dapp-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Kosasih Vault v1"
              className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="dapp-category"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Kategori
            </label>
            <select
              id="dapp-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500"
            >
              <option value="DeFi / AMM">DeFi / AMM</option>
              <option value="Oracle / Telemetry">Oracle / Telemetry</option>
              <option value="Governance DAO">Governance DAO</option>
              <option value="Identity & Audit">Identity &amp; Audit</option>
            </select>
          </div>

          <div>
            <label htmlFor="dapp-gas" className="block text-xs font-medium text-slate-300 mb-1.5">
              Gas Budget (ugas)
            </label>
            <input
              id="dapp-gas"
              type="number"
              min="50000"
              step="10000"
              value={gasBudget}
              onChange={(e) => setGasBudget(e.target.value)}
              className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-100 focus:outline-none focus:border-sky-500"
              required
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-300 mb-2">
            Modul Cosmos SDK Terhubung
          </span>
          <div className="flex flex-wrap gap-2">
            {AVAILABLE_MODULES.map((mod) => {
              const selected = modules.includes(mod);
              return (
                <button
                  key={mod}
                  type="button"
                  onClick={() => toggleModule(mod)}
                  className={`px-3.5 py-2 text-xs font-mono rounded-lg border transition-colors ${
                    selected
                      ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                      : 'bg-[#0B1120] text-slate-400 border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {mod}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="dapp-desc" className="block text-xs font-medium text-slate-300 mb-1.5">
            Deskripsi Singkat
          </label>
          <textarea
            id="dapp-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan fungsi dApp simulasi pada devnet Infinity Net..."
            className="w-full rounded-lg bg-[#0B1120] border border-slate-700 px-3.5 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-sky-500"
          />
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

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <span className="text-xs text-slate-400">
            Deployer: <span className="font-mono text-slate-300">{activeWallet.address}</span>
          </span>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Deploy dApp Simulasi
          </button>
        </div>
      </form>

      {/* Deployed dApps Registry */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800">
          <h3 className="text-sm font-semibold text-slate-100">
            Registri dApp Terdeploy ({state.dapps.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-3 px-4 font-medium">dApp</th>
                <th className="py-3 px-4 font-medium">Kategori</th>
                <th className="py-3 px-4 font-medium">Modul</th>
                <th className="py-3 px-4 font-medium">Checksum SHA3-512</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {state.dapps.map((dapp) => (
                <tr key={dapp.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4">
                    <p className="font-medium text-slate-100">{dapp.name}</p>
                    <p className="text-[11px] text-slate-400 max-w-xs truncate">
                      {dapp.description}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-slate-300 whitespace-nowrap">{dapp.category}</td>
                  <td className="py-3 px-4 font-mono text-sky-400 whitespace-nowrap">
                    {dapp.modules.join(', ')}
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">
                    {dapp.checksumSha3512.slice(0, 18)}...
                  </td>
                  <td
                    className={`py-3 px-4 font-mono font-semibold whitespace-nowrap ${
                      dapp.status === 'ACTIVE' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {dapp.status}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => toggleDAppStatus(dapp.id)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors"
                    >
                      {dapp.status === 'ACTIVE' ? 'Jeda' : 'Aktifkan'}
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
