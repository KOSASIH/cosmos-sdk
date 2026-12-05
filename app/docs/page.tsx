import fs from 'node:fs';
import path from 'node:path';
import { CodeViewer } from '@/components/CodeViewer';
import { DocsAccordion } from '@/components/DocsAccordion';

const CHAIN_IDENTITY = [
  ['Chain ID', 'infinity-chain-1'],
  ['Nama Chain', 'INFINITY CHAIN'],
  ['Native Coin', 'INFC (1,000,000,000 Supply)'],
  ['Konsensus', 'CometBFT + PQC Simulation'],
  ['Block Time / Finality', '3 detik / < 1 detik (simulasi)'],
  ['Staking & Gov', 'APY 15% · Unbonding 14h · Deposit 1,000 INFC · Quorum 40%'],
];

const EIGHT_MODULES = [
  ['x/bank', 'Token INFC (1 Miliar supply), Mint Faucet +10,000, Transfer, Burn, Balance.'],
  ['x/staking', '5 PQC Genesis Validators, Delegate/Undelegate, APY 15%, Unbonding 14 Hari.'],
  ['x/gov', 'Proposal dengan Deposit 1,000 INFC, Quorum 40%, Voting Yes/No/Abstain/Veto.'],
  ['x/quantum', 'PQC Shield berbasis SHA3-512 Digest per transaksi & visualisasi (Bukan PQC Asli).'],
  ['x/ai', 'AI Oracle: Prediksi Fee & TPS, Deteksi Anomali (skor 0–100), Rekomendasi Gas.'],
  ['x/ibc', 'Bridge INFC ke USDT, ETH, SOL, BTC, Cosmos Hub, Osmosis & INFINITY NET.'],
  ['x/nft', 'Mint NFT Infinity, Galeri, Transfer kepemilikan, dan Marketplace INFC.'],
  ['x/evidence', 'Slashing Simulasi: validator offline otomatis JAILED & voting power berkurang 10%.'],
];

const GENESIS_VALIDATORS = [
  ['KOSASIH Genesis', '52,000,000 INFC', 'ML-DSA-65 (Simulasi)'],
  ['Sentinel Prime', '44,500,000 INFC', 'ML-DSA-65 (Simulasi)'],
  ['Quantum Guard', '39,000,000 INFC', 'SLH-DSA (Simulasi)'],
  ['Infinity Node', '34,200,000 INFC', 'ML-KEM-1024 (Simulasi)'],
  ['Cosmos Pioneer', '28,000,000 INFC', 'ML-DSA-44 (Simulasi)'],
];

export default function DocsPage() {
  const genesisCode = fs.readFileSync(path.join(process.cwd(), 'lib', 'genesis.json'), 'utf-8');
  const appGoCode = fs.readFileSync(path.join(process.cwd(), 'lib', 'app.go'), 'utf-8');
  const pythonCode = fs.readFileSync(
    path.join(process.cwd(), 'lib', 'cosmos_integration.py'),
    'utf-8'
  );

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Arsitektur Layer-1 · genesis.json · app.go · cosmos_integration.py
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">
          Dokumentasi &amp; Spesifikasi INFINITY CHAIN
        </h1>
      </div>

      {/* Interactive Guides Accordion */}
      <DocsAccordion />

      {/* Chain Identity */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="text-sm font-semibold">Identitas Layer-1 &amp; Parameter Ekonomi</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {CHAIN_IDENTITY.map(([label, val]) => (
            <div
              key={label}
              className="p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]"
            >
              <p className="text-[var(--text-muted)]">{label}</p>
              <p className="mt-1 font-mono font-semibold text-sky-500">{val}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Genesis Validators */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="text-sm font-semibold">5 Genesis Validator dengan PQC Shield (Simulasi)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {GENESIS_VALIDATORS.map(([moniker, stake, pqc]) => (
            <div
              key={moniker}
              className="p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] space-y-1"
            >
              <p className="font-semibold">{moniker}</p>
              <p className="font-mono text-sky-500">{stake}</p>
              <p className="font-mono text-[var(--text-muted)]">PQC: {pqc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8 Modul Chain */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h2 className="text-sm font-semibold">Arsitektur 8 Modul Layer-1 (x/...)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {EIGHT_MODULES.map(([modName, desc]) => (
            <div
              key={modName}
              className="p-3.5 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)]"
            >
              <p className="font-mono font-semibold text-sky-500">{modName}</p>
              <p className="mt-1 text-[var(--text-muted)] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* genesis.json */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">1. Spesifikasi Genesis Chain (lib/genesis.json)</h2>
        <CodeViewer code={genesisCode} filename="lib/genesis.json" />
      </section>

      {/* app.go */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">2. Referensi App Chain Cosmos SDK Go (lib/app.go)</h2>
        <CodeViewer code={appGoCode} filename="lib/app.go" />
      </section>

      {/* cosmos_integration.py */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold">
          3. Implementasi Python In-Memory 8 Modul (lib/cosmos_integration.py)
        </h2>
        <CodeViewer code={pythonCode} filename="lib/cosmos_integration.py" />
      </section>
    </div>
  );
}
