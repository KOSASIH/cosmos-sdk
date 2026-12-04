import fs from 'node:fs';
import path from 'node:path';
import { CodeViewer } from '@/components/CodeViewer';

export default function DocsPage() {
  const pythonFilePath = path.join(process.cwd(), 'lib', 'cosmos_integration.py');
  const pythonCode = fs.readFileSync(pythonFilePath, 'utf-8');

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-slate-400">
          Dokumentasi Teknis &amp; Kode Sumber Python · /lib/cosmos_integration.py
        </p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-50">
          Arsitektur Integrasi Cosmos SDK + Infinity Net
        </h2>
      </div>

      {/* 3 Modules Reference */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 space-y-2">
          <p className="text-xs font-mono text-sky-400">x/infinity · InfinityTokenModule</p>
          <h3 className="text-sm font-semibold text-slate-100">Token INFT (Max 1 Miliar)</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Menyediakan fungsi <code className="font-mono text-slate-200">mint()</code>,{' '}
            <code className="font-mono text-slate-200">transfer()</code>, dan{' '}
            <code className="font-mono text-slate-200">balance()</code> dengan batas suplai
            1.000.000.000 INFT menggunakan dictionary in-memory.
          </p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 space-y-2">
          <p className="text-xs font-mono text-sky-400">x/ai · AIOracleModule</p>
          <h3 className="text-sm font-semibold text-slate-100">Oracle Fee &amp; Anomaly</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Menyediakan <code className="font-mono text-slate-200">predict_fee()</code> untuk
            estimasi gas &amp; fee dinamis serta{' '}
            <code className="font-mono text-slate-200">detect_anomaly()</code> untuk menandai
            lonjakan transaksi.
          </p>
        </div>

        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-5 space-y-2">
          <p className="text-xs font-mono text-amber-400">x/quantum · QuantumSecurityModule</p>
          <h3 className="text-sm font-semibold text-slate-100">Simulasi Digest SHA3-512</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Menggunakan <code className="font-mono text-slate-200">hashlib.sha3_512</code> pada{' '}
            <code className="font-mono text-slate-200">hash_pqc()</code> dan{' '}
            <code className="font-mono text-slate-200">verify_pqc()</code> sebagai simulasi
            devnet (bukan PQC asli).
          </p>
        </div>
      </section>

      {/* 8 Methods Overview */}
      <section className="bg-[#0F172A] border border-slate-800 rounded-xl p-5">
        <h3 className="text-sm font-semibold text-slate-100 mb-3">
          8 Method Lengkap pada CosmosSDKIntegration
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            ['1. add_infinity_net_to_sdk()', 'Inisialisasi akun & validator devnet'],
            ['2. create_custom_modules()', 'Registrasi x/infinity, x/ai, x/quantum'],
            ['3. implement_ai_features()', 'Prediksi fee & inspeksi anomali awal'],
            ['4. optimize_performance()', 'Tuning TPS & latensi blok simulasi'],
            ['5. enhance_security()', 'Verifikasi snapshot genesis SHA3-512'],
            ['6. deploy_on_cosmos()', 'Simulasi deploy dApp ke chain state'],
            ['7. gather_feedback()', 'Pencatatan evaluasi QA devnet'],
            ['8. generate_integration_report()', 'Output laporan JSON lengkap'],
          ].map(([fnName, desc]) => (
            <div key={fnName} className="p-3 rounded-lg bg-[#0B1120] border border-slate-800">
              <p className="font-mono text-sky-400">{fnName}</p>
              <p className="mt-1 text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Full Python Source Code */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-100">
          Kode Lengkap Python (Simulasi In-Memory)
        </h3>
        <CodeViewer code={pythonCode} filename="lib/cosmos_integration.py" />
      </section>
    </div>
  );
}
