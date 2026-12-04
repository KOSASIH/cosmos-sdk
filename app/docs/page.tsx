import fs from 'node:fs';
import path from 'node:path';
import { CodeViewer } from '@/components/CodeViewer';

const SEVEN_MODULES = [
  ['x/infinity', 'Token INFT (1 Miliar supply), Mint Faucet, Transfer, Burn, Balance, Fee dinamis.'],
  ['x/ai', 'AI Oracle: predict_fee, detect_anomaly (skor 0-100), predict_tps, auto_suggest_gas + confidence %.'],
  ['x/quantum', 'Simulasi PQC Shield berbasis SHA3-512 untuk setiap transaksi & snapshot genesis (Bukan PQC Asli).'],
  ['x/staking', '5 Validator, APY simulasi 12.5%, antrean unbonding 7 hari simulasi, klaim reward.'],
  ['x/governance', 'Buat proposal baru, vote Yes/No/Abstain, quorum bar, eksekusi otomatis.'],
  ['x/ibc', 'Simulasi bridge ke QuantumNet, Cosmos Hub, Osmosis (Pending -> Relaying -> Success).'],
  ['x/nft', 'Mint NFT Infinity, galeri, transfer kepemilikan, dan marketplace jual/beli INFT.'],
];

const EIGHT_METHODS = [
  '1. add_infinity_net_to_sdk()',
  '2. create_custom_modules()',
  '3. implement_ai_features()',
  '4. optimize_performance()',
  '5. enhance_security()',
  '6. deploy_on_cosmos()',
  '7. gather_feedback()',
  '8. generate_integration_report()',
];

export default function DocsPage() {
  const pythonFilePath = path.join(process.cwd(), 'lib', 'cosmos_integration.py');
  const pythonCode = fs.readFileSync(pythonFilePath, 'utf-8');

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Arsitektur Sistem &amp; Kode Lengkap Python · /lib/cosmos_integration.py
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          Dokumentasi INFINITY NET v2.0 ULTIMATE
        </h2>
      </div>

      {/* 7 Modul Cosmos SDK */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
        <h3 className="text-sm font-semibold">Arsitektur 7 Modul Cosmos SDK (x/...)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {SEVEN_MODULES.map(([modName, desc]) => (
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

      {/* 8 Method Lengkap CosmosSDKIntegration */}
      <section className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-3">
        <h3 className="text-sm font-semibold">
          8 Method Lengkap CosmosSDKIntegration (Zero pass / placeholder)
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs font-mono">
          {EIGHT_METHODS.map((m) => (
            <div
              key={m}
              className="px-3 py-2 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-emerald-500"
            >
              {m}
            </div>
          ))}
        </div>
      </section>

      {/* Kode Lengkap Python */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">
          Kode Lengkap cosmos_infinity_net_integration.py / lib/cosmos_integration.py
        </h3>
        <CodeViewer code={pythonCode} filename="lib/cosmos_integration.py" />
      </section>
    </div>
  );
}
