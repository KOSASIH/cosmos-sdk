import { sha3_512 } from 'js-sha3';

export const STORAGE_KEY_V2 = 'infinity_net_v2_ultimate_state';
export const MAX_SUPPLY = 1_000_000_000;
export const CHAIN_ID = 'infinity-devnet-2';
export const HEADER_TITLE =
  'INFINITY NET v2.0 ULTIMATE by KOSASIH - Powered by Cosmos SDK + QuantumNet-Core + AI + PQC Simulation';
export const DISCLAIMER_TEXT =
  'SIMULASI DEVNET - Bukan Mainnet, Bukan PQC Asli, Bukan Nasihat Keuangan';

export type AppTheme = 'obsidian' | 'midnight' | 'light';

export interface WalletAccount {
  address: string;
  label: string;
  role: string;
  balance: number;
}

export interface ValidatorNode {
  operatorAddress: string;
  moniker: string;
  commissionRate: number;
  apy: number;
  votingPower: number;
  stakedByUser: number;
  pendingReward: number;
  status: 'BONDED';
}

export interface UnbondingEntry {
  id: string;
  validatorAddress: string;
  validatorMoniker: string;
  amount: number;
  unbondingDays: number;
  remainingLabel: string;
  unlockAtMs: number;
  createdAt: string;
}

export interface BlockSummary {
  height: number;
  hash: string;
  proposer: string;
  txCount: number;
  tps: number;
  blockTimeMs: number;
  gasUtilizationPct: number;
  sha3512Root: string;
  timestamp: string;
}

export type TxType =
  | 'TRANSFER'
  | 'MINT'
  | 'BURN'
  | 'STAKE'
  | 'UNSTAKE'
  | 'CLAIM_REWARD'
  | 'GOV_PROPOSAL'
  | 'GOV_VOTE'
  | 'IBC_BRIDGE'
  | 'NFT_MINT'
  | 'NFT_TRANSFER'
  | 'NFT_BUY'
  | 'DEPLOY_DAPP';

export interface TxRecord {
  txHash: string;
  blockNumber: number;
  timestamp: string;
  type: TxType;
  from: string;
  to: string;
  amount: number;
  fee: number;
  sha3512Digest: string;
  pqcVerified: boolean;
  memo: string;
}

export interface AnomalyLog {
  id: string;
  txHash: string;
  score: number; // 0 - 100
  confidencePct: number;
  severity: 'NOMINAL' | 'WARNING' | 'ANOMALY';
  reason: string;
  action: 'ALLOW' | 'FLAG_AND_REVIEW';
  timestamp: string;
}

export interface GovProposal {
  id: number;
  title: string;
  description: string;
  proposer: string;
  yesVotes: number;
  noVotes: number;
  abstainVotes: number;
  quorumRequired: number;
  status: 'VOTING_PERIOD' | 'EXECUTED' | 'REJECTED';
  createdAt: string;
}

export type BridgeChain = 'QuantumNet' | 'Cosmos Hub' | 'Osmosis';

export interface BridgeTransfer {
  packetId: string;
  sender: string;
  targetChain: BridgeChain;
  amount: number;
  fee: number;
  estimatedSeconds: number;
  status: 'Pending' | 'Relaying' | 'Success';
  progressPct: number;
  sha3512Digest: string;
  timestamp: string;
}

export type NftRarity = 'Common' | 'Rare' | 'Epic' | 'Mythic';

export interface InfinityNft {
  tokenId: string;
  name: string;
  emoji: string;
  rarity: NftRarity;
  owner: string;
  forSale: boolean;
  priceInft: number;
  sha3512Digest: string;
  mintedAt: string;
}

export interface DeployedDApp {
  id: string;
  name: string;
  category: string;
  description: string;
  modules: string[];
  deployer: string;
  checksumSha3512: string;
  blockNumber: number;
  status: 'Running' | 'Paused';
  deployedAt: string;
}

export interface InfinityNetProjectState {
  chainId: string;
  theme: AppTheme;
  blockHeight: number;
  tps: number;
  blockTimeMs: number;
  circulatingSupply: number;
  burnedSupply: number;
  activeWalletAddress: string;
  wallets: WalletAccount[];
  validators: ValidatorNode[];
  unbondingQueue: UnbondingEntry[];
  blocks: BlockSummary[];
  txs: TxRecord[];
  anomalyLogs: AnomalyLog[];
  governance: GovProposal[];
  bridge: BridgeTransfer[];
  nft: InfinityNft[];
  dapps: DeployedDApp[];
}

// ---------------------------------------------------------------------------
// Modul x/quantum: Simulasi SHA3-512 (Bukan PQC Asli)
// ---------------------------------------------------------------------------
export function hashPqcSha3512(data: string, domain = 'INFINITY-NET-V2-SHA3-512'): string {
  return sha3_512(`${domain}::${data}`);
}

export function verifyPqcSha3512(
  data: string,
  expectedDigest: string,
  domain = 'INFINITY-NET-V2-SHA3-512'
): boolean {
  return hashPqcSha3512(data, domain) === expectedDigest.trim().toLowerCase();
}

export function deriveTxHash(seed: string): string {
  return `0x${hashPqcSha3512(seed, 'TX-HASH').slice(0, 48).toUpperCase()}`;
}

// ---------------------------------------------------------------------------
// Modul x/ai: Oracle Fee, Gas Suggestion, TPS Forecast & Anomaly Score 0-100
// ---------------------------------------------------------------------------
export function predictFeeAi(txSizeBytes = 260, currentTps = 2640) {
  const networkLoad = Math.max(0.1, Math.min(1.0, currentTps / 3500));
  const predictedFee = Number(
    (0.0025 * Math.max(1, txSizeBytes / 200) * (1 + networkLoad * 1.6)).toFixed(6)
  );
  const confidencePct = Number(((0.97 - networkLoad * 0.08) * 100).toFixed(1));
  return { predictedFee, networkLoad, confidencePct };
}

export function autoSuggestGasAi(txType: TxType, mempoolDepth = 12) {
  const baseGas: Record<TxType, number> = {
    TRANSFER: 95_000,
    MINT: 110_000,
    BURN: 90_000,
    STAKE: 145_000,
    UNSTAKE: 155_000,
    CLAIM_REWARD: 120_000,
    GOV_PROPOSAL: 240_000,
    GOV_VOTE: 115_000,
    IBC_BRIDGE: 215_000,
    NFT_MINT: 165_000,
    NFT_TRANSFER: 135_000,
    NFT_BUY: 175_000,
    DEPLOY_DAPP: 380_000,
  };
  const suggestedGas = Math.round((baseGas[txType] ?? 120_000) + mempoolDepth * 650);
  const recommendation =
    mempoolDepth < 25
      ? 'Gas sedang rendah, cocok untuk transfer'
      : 'Antrean padat, gunakan prioritas gas standar';
  return { suggestedGas, recommendation, confidencePct: 94.2 };
}

export function predictTpsAi(blocks: BlockSummary[]) {
  if (blocks.length === 0) return { predictedTps: 2650, confidencePct: 92.0, trend: 'STABIL' as const };
  const recent = blocks.slice(0, 6);
  const avg = recent.reduce((sum, b) => sum + b.tps, 0) / recent.length;
  const latest = recent[0].tps;
  const oldest = recent[recent.length - 1].tps;
  const delta = (latest - oldest) / Math.max(1, recent.length);
  return {
    predictedTps: Math.round(Math.max(1200, avg + delta * 0.5)),
    confidencePct: 93.4,
    trend: delta >= 0 ? ('NAIK' as const) : ('TURUN' as const),
  };
}

export function detectAnomalyAi(input: {
  txHash: string;
  amount: number;
  fee: number;
  txPerMinute?: number;
}): AnomalyLog {
  let score = 6;
  const reasons: string[] = [];
  const rate = input.txPerMinute ?? 3;

  if (input.amount >= 5_000_000) {
    score += 58;
    reasons.push('Lonjakan volume >= 5,000,000 INFT');
  } else if (input.amount >= 500_000) {
    score += 28;
    reasons.push('Volume transaksi besar >= 500,000 INFT');
  }

  if (rate >= 40) {
    score += 30;
    reasons.push('Frekuensi tinggi (>= 40 tx/menit)');
  }

  if (input.fee < 0.0005 && input.amount > 0) {
    score += 18;
    reasons.push('Fee jauh di bawah rekomendasi oracle');
  }

  score = Math.min(100, Math.max(0, score));
  const severity: AnomalyLog['severity'] =
    score >= 70 ? 'ANOMALY' : score >= 45 ? 'WARNING' : 'NOMINAL';

  return {
    id: `anom-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    txHash: input.txHash,
    score,
    confidencePct: score >= 70 ? 94.5 : 96.8,
    severity,
    reason: reasons.length > 0 ? reasons.join(' · ') : 'Aktivitas dalam ambang normal devnet',
    action: score >= 45 ? 'FLAG_AND_REVIEW' : 'ALLOW',
    timestamp: new Date().toISOString(),
  };
}

export function answerAiCommand(query: string, state: InfinityNetProjectState): string {
  const q = query.toLowerCase();
  const activeWallet =
    state.wallets.find((w) => w.address === state.activeWalletAddress) ?? state.wallets[0];
  const totalStaked = state.validators.reduce((s, v) => s + v.stakedByUser, 0);
  const feeInfo = predictFeeAi(260, state.tps);
  const gasInfo = autoSuggestGasAi('TRANSFER', Math.min(35, state.txs.length));
  const tpsForecast = predictTpsAi(state.blocks);
  const latestAnomalies = state.anomalyLogs.filter((a) => a.severity !== 'NOMINAL');

  if (q.includes('gas') || q.includes('fee') || q.includes('biaya') || q.includes('transfer')) {
    return `Estimasi fee x/ai saat ini ${feeInfo.predictedFee} INFT (confidence ${feeInfo.confidencePct}%), rekomendasi gas ${gasInfo.suggestedGas.toLocaleString()} ugas. Status: "${gasInfo.recommendation}".`;
  }
  if (q.includes('anomali') || q.includes('anomaly') || q.includes('aman') || q.includes('pqc') || q.includes('security')) {
    return `Terpantau ${latestAnomalies.length} peringatan anomali dari ${state.anomalyLogs.length} inspeksi mempool. Modul x/quantum memverifikasi seluruh ${state.txs.length} transaksi dengan SHA3-512 simulasi (PQC Shield aktif — bukan PQC asli).`;
  }
  if (q.includes('stake') || q.includes('staking') || q.includes('validator') || q.includes('apy')) {
    return `Terdapat ${state.validators.length}/5 validator aktif (BONDED) dengan APY simulasi 12.5% dan unbonding 7 hari. Total stake Anda saat ini ${totalStaked.toLocaleString()} INFT.`;
  }
  if (q.includes('tps') || q.includes('performa') || q.includes('block') || q.includes('tinggi')) {
    return `Chain ${state.chainId} berada di Block #${state.blockHeight.toLocaleString()} dengan TPS live ${state.tps.toLocaleString()} (prediksi berikutnya ${tpsForecast.predictedTps.toLocaleString()} TPS, tren ${tpsForecast.trend}, confidence ${tpsForecast.confidencePct}%).`;
  }
  if (q.includes('saldo') || q.includes('balance') || q.includes('wallet')) {
    return `Wallet aktif ${activeWallet.label} (${activeWallet.address}) memiliki saldo ${activeWallet.balance.toLocaleString()} INFT. Total supply beredar ${state.circulatingSupply.toLocaleString()} dari cap 1,000,000,000 INFT.`;
  }
  if (q.includes('bridge') || q.includes('ibc') || q.includes('nft') || q.includes('gov')) {
    return `Ringkasan ekosistem: ${state.governance.length} proposal governance, ${state.bridge.length} paket IBC bridge, ${state.nft.length} NFT tercetak, dan ${state.dapps.length} dApp berstatus Running.`;
  }

  return `AI Command Center (${state.chainId}): Block #${state.blockHeight.toLocaleString()}, TPS ${state.tps.toLocaleString()}, Fee x/ai ${feeInfo.predictedFee} INFT (${gasInfo.recommendation}), ${latestAnomalies.length} alert anomali. Tanyakan tentang fee/gas, TPS, staking, saldo, atau keamanan.`;
}

// ---------------------------------------------------------------------------
// Initial State Generator (Wallets & 5 Validators as specified)
// ---------------------------------------------------------------------------
export function createInitialV2State(): InfinityNetProjectState {
  const now = Date.now();
  const initialBlocks: BlockSummary[] = Array.from({ length: 20 }, (_, i) => {
    const height = 2048 - i;
    const wave = Math.sin((20 - i) * 0.55);
    const tps = Math.round(2480 + wave * 320 + (20 - i) * 14);
    const blockTimeMs = Math.round(780 - wave * 65);
    const ts = new Date(now - i * 3000).toISOString();
    return {
      height,
      hash: deriveTxHash(`block:${height}`),
      proposer: i % 2 === 0 ? 'KOSASIH Genesis' : 'Sentinel Prime',
      txCount: i === 0 ? 3 : (i % 4) + 1,
      tps,
      blockTimeMs,
      gasUtilizationPct: Math.round(42 + Math.cos(i * 0.6) * 18),
      sha3512Root: hashPqcSha3512(`block-root:${height}`),
      timestamp: ts,
    };
  });

  const tx1Hash = deriveTxHash('seed-tx-2048-transfer');
  const tx2Hash = deriveTxHash('seed-tx-2047-stake');
  const tx3Hash = deriveTxHash('seed-tx-2046-deploy');

  return {
    chainId: CHAIN_ID,
    theme: 'obsidian',
    blockHeight: 2048,
    tps: initialBlocks[0].tps,
    blockTimeMs: initialBlocks[0].blockTimeMs,
    circulatingSupply: 250_625_000,
    burnedSupply: 0,
    activeWalletAddress: 'cosmos1devnet_user_alpha',
    wallets: [
      {
        address: 'cosmos1devnet_user_alpha',
        label: 'Devnet User Alpha',
        role: 'Primary Simulator Wallet',
        balance: 125_000,
      },
      {
        address: 'cosmos1kosasih_treasury_devnet',
        label: 'KOSASIH Treasury',
        role: 'Genesis Reserve',
        balance: 249_000_000,
      },
      {
        address: 'cosmos1sentinel_ops_devnet',
        label: 'Sentinel Node Ops',
        role: 'Validator Operations',
        balance: 1_500_000,
      },
    ],
    validators: [
      {
        operatorAddress: 'cosmosvaloper1kosasih_genesis',
        moniker: 'KOSASIH Genesis',
        commissionRate: 5,
        apy: 12.5,
        votingPower: 52_000_000,
        stakedByUser: 12_000,
        pendingReward: 18.45,
        status: 'BONDED',
      },
      {
        operatorAddress: 'cosmosvaloper1sentinel_prime',
        moniker: 'Sentinel Prime',
        commissionRate: 6,
        apy: 12.5,
        votingPower: 44_500_000,
        stakedByUser: 8_000,
        pendingReward: 11.2,
        status: 'BONDED',
      },
      {
        operatorAddress: 'cosmosvaloper1quantum_guard',
        moniker: 'Quantum Guard',
        commissionRate: 5,
        apy: 12.5,
        votingPower: 39_000_000,
        stakedByUser: 0,
        pendingReward: 0,
        status: 'BONDED',
      },
      {
        operatorAddress: 'cosmosvaloper1infinity_node',
        moniker: 'Infinity Node',
        commissionRate: 7,
        apy: 12.5,
        votingPower: 34_200_000,
        stakedByUser: 0,
        pendingReward: 0,
        status: 'BONDED',
      },
      {
        operatorAddress: 'cosmosvaloper1cosmos_pioneer',
        moniker: 'Cosmos Pioneer',
        commissionRate: 8,
        apy: 12.5,
        votingPower: 28_800_000,
        stakedByUser: 0,
        pendingReward: 0,
        status: 'BONDED',
      },
    ],
    unbondingQueue: [
      {
        id: 'unbond-seed-1',
        validatorAddress: 'cosmosvaloper1quantum_guard',
        validatorMoniker: 'Quantum Guard',
        amount: 1_000,
        unbondingDays: 7,
        remainingLabel: '6h 23j tersisa (simulasi)',
        unlockAtMs: now + 6 * 86_400_000,
        createdAt: new Date(now - 3_600_000).toISOString(),
      },
    ],
    blocks: initialBlocks,
    txs: [
      {
        txHash: tx1Hash,
        blockNumber: 2048,
        timestamp: new Date(now - 6_000).toISOString(),
        type: 'TRANSFER',
        from: 'cosmos1kosasih_treasury_devnet',
        to: 'cosmos1devnet_user_alpha',
        amount: 5_000,
        fee: 0.0057,
        sha3512Digest: hashPqcSha3512(tx1Hash),
        pqcVerified: true,
        memo: 'Alokasi devnet Infinity Net v2.0',
      },
      {
        txHash: tx2Hash,
        blockNumber: 2047,
        timestamp: new Date(now - 18_000).toISOString(),
        type: 'STAKE',
        from: 'cosmos1devnet_user_alpha',
        to: 'cosmosvaloper1kosasih_genesis',
        amount: 12_000,
        fee: 0.0042,
        sha3512Digest: hashPqcSha3512(tx2Hash),
        pqcVerified: true,
        memo: 'Delegasi ke KOSASIH Genesis',
      },
      {
        txHash: tx3Hash,
        blockNumber: 2046,
        timestamp: new Date(now - 40_000).toISOString(),
        type: 'DEPLOY_DAPP',
        from: 'cosmos1sentinel_ops_devnet',
        to: 'dapp-001',
        amount: 0,
        fee: 0.011,
        sha3512Digest: hashPqcSha3512(tx3Hash),
        pqcVerified: true,
        memo: 'Deploy QuantumNet Swap Ultimate',
      },
    ],
    anomalyLogs: [
      {
        id: 'anom-init-1',
        txHash: tx1Hash,
        score: 8,
        confidencePct: 96.8,
        severity: 'NOMINAL',
        reason: 'Aktivitas dalam ambang normal devnet',
        action: 'ALLOW',
        timestamp: new Date(now - 6_000).toISOString(),
      },
      {
        id: 'anom-init-2',
        txHash: deriveTxHash('seed-stress-spike'),
        score: 94,
        confidencePct: 94.5,
        severity: 'ANOMALY',
        reason: 'Lonjakan volume >= 5,000,000 INFT · Frekuensi tinggi (>= 40 tx/menit)',
        action: 'FLAG_AND_REVIEW',
        timestamp: new Date(now - 120_000).toISOString(),
      },
    ],
    governance: [
      {
        id: 1,
        title: 'IP-01: Optimasi Auto-Fee Dinamis x/ai v2.0',
        description:
          'Mengaktifkan penyesuaian gas fee otomatis berdasarkan beban TPS real-time di devnet.',
        proposer: 'cosmos1kosasih_treasury_devnet',
        yesVotes: 18_500,
        noVotes: 1_200,
        abstainVotes: 800,
        quorumRequired: 15_000,
        status: 'EXECUTED',
        createdAt: new Date(now - 300_000).toISOString(),
      },
      {
        id: 2,
        title: 'IP-02: Penambahan Jalur Bridge IBC Osmosis Pool',
        description:
          'Membuka kanal relayer simulasi INFT ke Osmosis devnet dengan biaya transfer 0.25 INFT.',
        proposer: 'cosmos1devnet_user_alpha',
        yesVotes: 7_400,
        noVotes: 950,
        abstainVotes: 450,
        quorumRequired: 12_000,
        status: 'VOTING_PERIOD',
        createdAt: new Date(now - 90_000).toISOString(),
      },
    ],
    bridge: [
      {
        packetId: 'ibc-0001',
        sender: 'cosmos1devnet_user_alpha',
        targetChain: 'Cosmos Hub',
        amount: 250,
        fee: 0.25,
        estimatedSeconds: 6,
        status: 'Success',
        progressPct: 100,
        sha3512Digest: hashPqcSha3512('ibc-0001:Cosmos Hub:250'),
        timestamp: new Date(now - 140_000).toISOString(),
      },
    ],
    nft: [
      {
        tokenId: 'INFT-NFT-001',
        name: 'QuantumNet Genesis Core',
        emoji: '🛡️',
        rarity: 'Mythic',
        owner: 'cosmos1devnet_user_alpha',
        forSale: false,
        priceInft: 2_500,
        sha3512Digest: hashPqcSha3512('INFT-NFT-001:QuantumNet Genesis Core'),
        mintedAt: new Date(now - 240_000).toISOString(),
      },
      {
        tokenId: 'INFT-NFT-002',
        name: 'KOSASIH Sovereign Node',
        emoji: '⚛️',
        rarity: 'Epic',
        owner: 'cosmos1kosasih_treasury_devnet',
        forSale: true,
        priceInft: 1_250,
        sha3512Digest: hashPqcSha3512('INFT-NFT-002:KOSASIH Sovereign Node'),
        mintedAt: new Date(now - 190_000).toISOString(),
      },
      {
        tokenId: 'INFT-NFT-003',
        name: 'AI Sentinel Pulse',
        emoji: '🛰️',
        rarity: 'Rare',
        owner: 'cosmos1sentinel_ops_devnet',
        forSale: true,
        priceInft: 450,
        sha3512Digest: hashPqcSha3512('INFT-NFT-003:AI Sentinel Pulse'),
        mintedAt: new Date(now - 150_000).toISOString(),
      },
    ],
    dapps: [
      {
        id: 'dapp-001',
        name: 'QuantumNet Swap Ultimate',
        category: 'DeFi / AMM',
        description: 'Automated market maker devnet dengan perlindungan digest SHA3-512.',
        modules: ['x/infinity', 'x/quantum'],
        deployer: 'cosmos1sentinel_ops_devnet',
        checksumSha3512: hashPqcSha3512('dapp-001:QuantumNet Swap Ultimate'),
        blockNumber: 2046,
        status: 'Running',
        deployedAt: new Date(now - 40_000).toISOString(),
      },
      {
        id: 'dapp-002',
        name: 'Infinity AI Oracle Hub',
        category: 'AI & Telemetry',
        description: 'Agregator prediksi fee dinamis dan detektor anomali mempool x/ai.',
        modules: ['x/ai', 'x/infinity'],
        deployer: 'cosmos1kosasih_treasury_devnet',
        checksumSha3512: hashPqcSha3512('dapp-002:Infinity AI Oracle Hub'),
        blockNumber: 2042,
        status: 'Running',
        deployedAt: new Date(now - 200_000).toISOString(),
      },
    ],
  };
}
