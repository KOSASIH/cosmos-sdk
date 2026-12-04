# INFINITY CHAIN by KOSASIH — Layer-1 Quantum-Resistant (Simulasi)

**Chain ID:** `infinity-chain-1` · **Native Coin:** `INFC` · **Total Supply:** `1,000,000,000 INFC` · **Konsensus:** `CometBFT + PQC Simulation`

> **DISCLAIMER:** `SIMULASI DEVNET INFINITY CHAIN - Bukan Mainnet, Bukan PQC Asli`

Platform simulasi Blockchain Layer-1 lengkap berbasis Cosmos SDK + TypeScript + Next.js + Tailwind CSS. Seluruh state tersimpan di `localStorage` browser tanpa backend, tanpa private key asli, tanpa script `curl | bash`, dan tanpa executable `.exe` / `.ps1`.

---

## Genesis & 5 Validator (PQC Simulation)

1. **KOSASIH Genesis** — `52,000,000 INFC` — PQC: `ML-DSA-65 (Simulasi)` — Komisi `5%`
2. **Sentinel Prime** — `44,500,000 INFC` — PQC: `ML-DSA-65 (Simulasi)` — Komisi `5%`
3. **Quantum Guard** — `39,000,000 INFC` — PQC: `SLH-DSA (Simulasi)` — Komisi `5%`
4. **Infinity Node** — `34,200,000 INFC` — PQC: `ML-KEM-1024 (Simulasi)` — Komisi `5%`
5. **Cosmos Pioneer** — `28,000,000 INFC` — PQC: `ML-DSA-44 (Simulasi)` — Komisi `5%`

## 8 Modul Chain (`x/...`)

- `x/bank` — Transfer, Mint Faucet (+10,000 INFC), Burn INFC, Balance & Supply
- `x/staking` — Delegate, Undelegate (14 hari simulasi), Reward APY 15% live per detik
- `x/gov` — Proposal (deposit 1,000 INFC), Voting Yes/No/Abstain/Veto, Quorum 40%
- `x/quantum` — PQC Shield, SHA3-512 digest per transaksi, status Quantum-Safe
- `x/ai` — AI Oracle (prediksi fee, prediksi TPS, deteksi anomali skor 0–100, rekomendasi gas)
- `x/ibc` — Bridge INFC ke Cosmos Hub, Osmosis, dan INFINITY NET (`infinity-devnet-2`)
- `x/nft` — Mint NFT Infinity, Galeri, Transfer, Marketplace INFC
- `x/evidence` — Simulasi Slashing validator offline (`JAILED`, voting power berkurang)

## 12 Halaman Frontend

`/` Dashboard · `/explorer` Explorer · `/transfer` Transfer · `/staking` Staking · `/validators` Validators · `/governance` Governance · `/bridge` Bridge IBC · `/nft` NFT · `/deploy` Deploy dApp · `/ai-command` AI Command Center · `/docs` Docs (`genesis.json`, `app.go`) · `/settings` Settings

## Menjalankan & Deploy ke Vercel

```bash
npm install
npm run dev
```

Untuk build produksi / Vercel: `npm run build`.
