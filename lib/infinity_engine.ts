import { sha3_512 } from 'js-sha3';

export const STORAGE_KEY_CHAIN = 'infinity_chain_l1_v1_state';
export const MAX_SUPPLY = 1_000_000_000;
export const CHAIN_ID = 'infinity-chain-1';
export const CHAIN_NAME = 'INFINITY CHAIN';
export const NATIVE_COIN = 'INFC';
export const CONSENSUS_NAME = 'CometBFT + PQC Simulation';
export const HEADER_TITLE =
  'INFINITY CHAIN by KOSASIH - Chain ID: infinity-chain-1 - Token INFC';
export const DISCLAIMER_TEXT =
  'SIMULASI DEVNET INFINITY CHAIN - Bukan Mainnet, Bukan PQC Asli';

export type AppTheme = 'obsidian' | 'midnight' | 'light';
export type DexToken = 'INFC' | 'QNC' | 'INFT';
export type WalletProviderName = 'Keplr' | 'Leap' | 'MetaMask';

export interface WalletAccount {
  address: string;
  cosmosAddress: string;
  label: string;
  role: string;
  balance: number;
  qncBalance: number;
  inftBalance: number;
}

export interface ValidatorNode {
  operatorAddress: string;
  moniker: string;
  pqcAlgorithm: string;
  commissionRate: number;
  apy: number;
  uptimePct: number;
  votingPower: number;
  stakedByUser: number;
  pendingReward: number;
  status: 'BONDED' | 'JAILED';
}

export interface UnbondingEntry {
  id: string;
  validatorAddress: string;
  validatorMoniker: string;
  amount: number;
  unbondingDays: number;
  remainingLabel: string;
  createdAt: string;
}

export interface BlockSummary {
  height: number;
  hash: string;
  proposer: string;
  txCount: number;
  tps: number;
  blockTimeMs: number;
  finalityMs: number;
  sha3512Root: string;
  timestamp: string;
}

export type TxType =
  | 'TRANSFER'
  | 'MINT'
  | 'BURN'
  | 'DELEGATE'
  | 'UNDELEGATE'
  | 'CLAIM_REWARD'
  | 'GOV_PROPOSAL'
  | 'GOV_VOTE'
  | 'IBC_BRIDGE'
  | 'NFT_MINT'
  | 'NFT_TRANSFER'
  | 'NFT_BUY'
  | 'DEPLOY_DAPP'
  | 'SLASH_EVIDENCE'
  | 'DEX_SWAP'
  | 'LAUNCHPAD_INVEST';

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
  score: number;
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
  depositInfc: number;
  yesVotes: number;
  noVotes: number;
  abstainVotes: number;
  vetoVotes: number;
  quorumRequired: number;
  status: 'VOTING_PERIOD' | 'EXECUTED' | 'REJECTED';
  createdAt: string;
}

export type BridgeChain = 'Cosmos Hub' | 'Osmosis' | 'INFINITY NET (infinity-devnet-2)';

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
  priceInfc: number;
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

export interface SwapRecord {
  id: string;
  txHash: string;
  walletAddress: string;
  fromToken: DexToken;
  toToken: DexToken;
  inputAmount: number;
  outputAmount: number;
  rate: number;
  slippagePct: number;
  feeInfc: number;
  sha3512Digest: string;
  timestamp: string;
}

export interface LaunchpadProject {
  id: string;
  name: string;
  ticker: string;
  category: string;
  description: string;
  targetInfc: number;
  raisedInfc: number;
  minInvestInfc: number;
  investedByUser: number;
  endsAt: string;
  status: 'LIVE' | 'FUNDED';
}

export interface InfinityChainState {
  chainId: string;
  chainName: string;
  nativeCoin: string;
  theme: AppTheme;
  blockHeight: number;
  tps: number;
  blockTimeMs: number;
  finalityMs: number;
  circulatingSupply: number;
  burnedSupply: number;
  activeWalletAddress: string;
  connectedProvider: WalletProviderName | null;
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
  swapHistory: SwapRecord[];
  launchpadProjects: LaunchpadProject[];
}

export function hashPqcSha3512(data: string, domain = 'INFINITY-CHAIN-1-SHA3-512'): string {
  return sha3_512(`${domain}::${data}`);
}

export function verifyPqcSha3512(
  data: string,
  expectedDigest: string,
  domain = 'INFINITY-CHAIN-1-SHA3-512'
): boolean {
  return hashPqcSha3512(data, domain) === expectedDigest.trim().toLowerCase();
}

export function deriveTxHash(seed: string): string {
  return `0x${hashPqcSha3512(seed, 'INFC-TX').slice(0, 48).toUpperCase()}`;
}

export function deriveCosmosAddress(infcAddress: string): string {
  const clean = infcAddress.replace(/^infc1/, 'cosmos1');
  if (clean.startsWith('cosmos1')) return clean;
  return `cosmos1${hashPqcSha3512(infcAddress, 'COSMOS-ALIAS').slice(0, 32)}`;
}

const TOKEN_INFC_PRICE: Record<DexToken, number> = {
  INFC: 1,
  QNC: 2.4,
  INFT: 0.8,
};

export function quoteDexSwap(
  fromToken: DexToken,
  toToken: DexToken,
  inputAmount: number,
  slippagePct = 0.5
) {
  if (fromToken === toToken || !Number.isFinite(inputAmount) || inputAmount <= 0) {
    return {
      rate: fromToken === toToken ? 1 : Number((TOKEN_INFC_PRICE[fromToken] / TOKEN_INFC_PRICE[toToken]).toFixed(6)),
      outputAmount: 0,
      minReceived: 0,
      priceImpactPct: 0,
      dexFeeToken: 0,
      networkFeeInfc: 0.0025,
    };
  }
  const baseRate = TOKEN_INFC_PRICE[fromToken] / TOKEN_INFC_PRICE[toToken];
  const priceImpactPct = Number(Math.min(4.5, Math.max(0.05, (inputAmount / 250_000) * 1.2)).toFixed(2));
  const dexFeeToken = Number((inputAmount * 0.003).toFixed(6));
  const netInput = Math.max(0, inputAmount - dexFeeToken);
  const effectiveRate = baseRate * (1 - priceImpactPct / 100);
  const outputAmount = Number((netInput * effectiveRate).toFixed(6));
  const minReceived = Number((outputAmount * (1 - slippagePct / 100)).toFixed(6));
  return {
    rate: Number(baseRate.toFixed(6)),
    outputAmount,
    minReceived,
    priceImpactPct,
    dexFeeToken,
    networkFeeInfc: 0.0025,
  };
}

export function predictFeeAi(txSizeBytes = 260, currentTps = 2850) {
  const networkLoad = Math.max(0.1, Math.min(1.0, currentTps / 4000));
  const predictedFee = Number(
    (0.002 * Math.max(1, txSizeBytes / 200) * (1 + networkLoad * 1.5)).toFixed(6)
  );
  const confidencePct = Number(((0.97 - networkLoad * 0.06) * 100).toFixed(1));
  return { predictedFee, networkLoad, confidencePct };
}

export function autoSuggestGasAi(txType: TxType, mempoolDepth = 12) {
  const baseGas: Partial<Record<TxType, number>> = {
    TRANSFER: 95_000,
    MINT: 110_000,
    BURN: 90_000,
    DELEGATE: 145_000,
    UNDELEGATE: 155_000,
    GOV_PROPOSAL: 240_000,
    IBC_BRIDGE: 215_000,
    DEPLOY_DAPP: 380_000,
  };
  const suggestedGas = Math.round((baseGas[txType] ?? 120_000) + mempoolDepth * 600);
  const recommendation =
    mempoolDepth < 25
      ? 'Gas sedang rendah, cocok untuk transfer INFC'
      : 'Antrean padat, gunakan prioritas gas standar';
  return { suggestedGas, recommendation, confidencePct: 94.5 };
}

export function predictTpsAi(blocks: BlockSummary[]) {
  if (blocks.length === 0) return { predictedTps: 2900, confidencePct: 93.0, trend: 'STABIL' as const };
  const recent = blocks.slice(0, 6);
  const avg = recent.reduce((s, b) => s + b.tps, 0) / recent.length;
  const delta = (recent[0].tps - recent[recent.length - 1].tps) / Math.max(1, recent.length);
  return {
    predictedTps: Math.round(Math.max(1500, avg + delta * 0.5)),
    confidencePct: 93.8,
    trend: delta >= 0 ? ('NAIK' as const) : ('TURUN' as const),
  };
}

export function detectAnomalyAi(input: {
  txHash: string;
  amount: number;
  fee: number;
  txPerMinute?: number;
}): AnomalyLog {
  let score = 5;
  const reasons: string[] = [];
  const rate = input.txPerMinute ?? 3;

  if (input.amount >= 5_000_000) {
    score += 60;
    reasons.push('Lonjakan volume >= 5,000,000 INFC');
  } else if (input.amount >= 500_000) {
    score += 25;
    reasons.push('Volume transfer besar >= 500,000 INFC');
  }
  if (rate >= 40) {
    score += 30;
    reasons.push('Frekuensi tinggi (>= 40 tx/menit)');
  }
  if (input.fee < 0.0005 && input.amount > 0) {
    score += 15;
    reasons.push('Fee jauh di bawah estimasi oracle');
  }

  score = Math.min(100, Math.max(0, score));
  const severity: AnomalyLog['severity'] =
    score >= 70 ? 'ANOMALY' : score >= 45 ? 'WARNING' : 'NOMINAL';

  return {
    id: `anom-${Date.now()}-${Math.floor(Math.random() * 999)}`,
    txHash: input.txHash,
    score,
    confidencePct: score >= 70 ? 94.8 : 97.1,
    severity,
    reason: reasons.length > 0 ? reasons.join(' · ') : 'Aktivitas dalam ambang normal Layer-1',
    action: score >= 45 ? 'FLAG_AND_REVIEW' : 'ALLOW',
    timestamp: new Date().toISOString(),
  };
}

export function answerAiCommand(query: string, state: InfinityChainState): string {
  const q = query.toLowerCase();
  const activeWallet =
    state.wallets.find((w) => w.address === state.activeWalletAddress) ?? state.wallets[0];
  const bonded = state.validators.filter((v) => v.status === 'BONDED').length;
  const feeInfo = predictFeeAi(260, state.tps);
  const gasInfo = autoSuggestGasAi('TRANSFER', Math.min(35, state.txs.length));
  const tpsForecast = predictTpsAi(state.blocks);
  const alerts = state.anomalyLogs.filter((a) => a.severity !== 'NOMINAL');

  if (q.includes('gas') || q.includes('fee') || q.includes('transfer')) {
    return `Fee oracle x/ai: ${feeInfo.predictedFee} INFC (confidence ${feeInfo.confidencePct}%), rekomendasi gas ${gasInfo.suggestedGas.toLocaleString()} ugas. "${gasInfo.recommendation}".`;
  }
  if (q.includes('anomali') || q.includes('pqc') || q.includes('slash') || q.includes('aman')) {
    return `Status keamanan: ${alerts.length} alert anomali terdeteksi. Modul x/quantum memverifikasi ${state.txs.length} Tx dengan SHA3-512 simulasi, dan ${bonded}/${state.validators.length} validator berstatus BONDED.`;
  }
  if (q.includes('validator') || q.includes('stake') || q.includes('apy')) {
    const totalStaked = state.validators.reduce((s, v) => s + v.stakedByUser, 0);
    return `INFINITY CHAIN memiliki ${bonded}/5 validator aktif dengan APY simulasi 15% dan unbonding 14 hari. Total delegasi Anda: ${totalStaked.toLocaleString()} INFC.`;
  }
  if (q.includes('tps') || q.includes('block') || q.includes('finality')) {
    return `Chain ${state.chainId} di Block #${state.blockHeight.toLocaleString()} | TPS ${state.tps.toLocaleString()} (prediksi ${tpsForecast.predictedTps.toLocaleString()} TPS) | Block Time 3 detik | Finality ${state.finalityMs} ms (<1s simulasi).`;
  }
  if (q.includes('saldo') || q.includes('infc') || q.includes('wallet')) {
    return `Wallet ${activeWallet.label} memiliki ${activeWallet.balance.toLocaleString()} INFC. Total Supply: 1,000,000,000 INFC (Beredar: ${state.circulatingSupply.toLocaleString()} INFC, Burned: ${state.burnedSupply.toLocaleString()} INFC).`;
  }
  return `AI Command (${state.chainId}): Block #${state.blockHeight.toLocaleString()}, TPS ${state.tps.toLocaleString()}, Validators ${bonded}/5, Fee ${feeInfo.predictedFee} INFC. Tanyakan tentang block/TPS, fee/gas, validator/staking, atau PQC/anomali.`;
}

export function createInitialChainState(): InfinityChainState {
  const now = Date.now();
  const validators: ValidatorNode[] = [
    {
      operatorAddress: 'infcvaloper1kosasih_genesis',
      moniker: 'KOSASIH Genesis',
      pqcAlgorithm: 'ML-DSA-65 (Simulasi)',
      commissionRate: 5,
      apy: 15,
      uptimePct: 99.98,
      votingPower: 52_000_000,
      stakedByUser: 15_000,
      pendingReward: 24.5,
      status: 'BONDED',
    },
    {
      operatorAddress: 'infcvaloper1sentinel_prime',
      moniker: 'Sentinel Prime',
      pqcAlgorithm: 'ML-DSA-65 (Simulasi)',
      commissionRate: 5,
      apy: 15,
      uptimePct: 99.95,
      votingPower: 44_500_000,
      stakedByUser: 5_000,
      pendingReward: 8.2,
      status: 'BONDED',
    },
    {
      operatorAddress: 'infcvaloper1quantum_guard',
      moniker: 'Quantum Guard',
      pqcAlgorithm: 'SLH-DSA (Simulasi)',
      commissionRate: 5,
      apy: 15,
      uptimePct: 99.91,
      votingPower: 39_000_000,
      stakedByUser: 0,
      pendingReward: 0,
      status: 'BONDED',
    },
    {
      operatorAddress: 'infcvaloper1infinity_node',
      moniker: 'Infinity Node',
      pqcAlgorithm: 'ML-KEM-1024 (Simulasi)',
      commissionRate: 5,
      apy: 15,
      uptimePct: 99.89,
      votingPower: 34_200_000,
      stakedByUser: 0,
      pendingReward: 0,
      status: 'BONDED',
    },
    {
      operatorAddress: 'infcvaloper1cosmos_pioneer',
      moniker: 'Cosmos Pioneer',
      pqcAlgorithm: 'ML-DSA-44 (Simulasi)',
      commissionRate: 5,
      apy: 15,
      uptimePct: 99.84,
      votingPower: 28_000_000,
      stakedByUser: 0,
      pendingReward: 0,
      status: 'BONDED',
    },
  ];

  const blocks: BlockSummary[] = Array.from({ length: 20 }, (_, i) => {
    const height = 4096 - i;
    const wave = Math.sin((20 - i) * 0.5);
    const tps = Math.round(2820 + wave * 310 + (20 - i) * 12);
    const ts = new Date(now - i * 3000).toISOString();
    return {
      height,
      hash: deriveTxHash(`infc-block:${height}`),
      proposer: validators[height % validators.length].moniker,
      txCount: i === 0 ? 3 : (i % 4) + 1,
      tps,
      blockTimeMs: 3000,
      finalityMs: Math.round(620 + Math.cos(i * 0.6) * 110),
      sha3512Root: hashPqcSha3512(`infc-root:${height}`),
      timestamp: ts,
    };
  });

  const tx1 = deriveTxHash('seed-infc-4096');
  const tx2 = deriveTxHash('seed-infc-4095');

  return {
    chainId: CHAIN_ID,
    chainName: CHAIN_NAME,
    nativeCoin: NATIVE_COIN,
    theme: 'obsidian',
    blockHeight: 4096,
    tps: blocks[0].tps,
    blockTimeMs: 3000,
    finalityMs: blocks[0].finalityMs,
    circulatingSupply: 250_625_000,
    burnedSupply: 0,
    activeWalletAddress: 'infc1devnet_user_alpha',
    connectedProvider: 'Keplr',
    wallets: [
      {
        address: 'infc1devnet_user_alpha',
        cosmosAddress: 'cosmos1devnet_user_alpha',
        label: 'Devnet User Alpha',
        role: 'Primary Simulator Wallet',
        balance: 125_000,
        qncBalance: 1_200,
        inftBalance: 8_500,
      },
      {
        address: 'infc1kosasih_treasury',
        cosmosAddress: 'cosmos1kosasih_treasury',
        label: 'KOSASIH Treasury',
        role: 'Layer-1 Genesis Reserve',
        balance: 249_000_000,
        qncBalance: 150_000,
        inftBalance: 500_000,
      },
      {
        address: 'infc1sentinel_node_ops',
        cosmosAddress: 'cosmos1sentinel_node_ops',
        label: 'Sentinel Node Ops',
        role: 'Validator Operations',
        balance: 1_500_000,
        qncBalance: 12_500,
        inftBalance: 45_000,
      },
    ],
    validators,
    unbondingQueue: [
      {
        id: 'unbond-infc-1',
        validatorAddress: 'infcvaloper1quantum_guard',
        validatorMoniker: 'Quantum Guard',
        amount: 500,
        unbondingDays: 14,
        remainingLabel: '13h 23j tersisa (simulasi 14 hari)',
        createdAt: new Date(now - 3600_000).toISOString(),
      },
    ],
    blocks,
    txs: [
      {
        txHash: tx1,
        blockNumber: 4096,
        timestamp: new Date(now - 6_000).toISOString(),
        type: 'TRANSFER',
        from: 'infc1kosasih_treasury',
        to: 'infc1devnet_user_alpha',
        amount: 10_000,
        fee: 0.0046,
        sha3512Digest: hashPqcSha3512(tx1),
        pqcVerified: true,
        memo: 'Genesis Layer-1 INFC transfer',
      },
      {
        txHash: tx2,
        blockNumber: 4095,
        timestamp: new Date(now - 18_000).toISOString(),
        type: 'DELEGATE',
        from: 'infc1devnet_user_alpha',
        to: 'infcvaloper1kosasih_genesis',
        amount: 15_000,
        fee: 0.0038,
        sha3512Digest: hashPqcSha3512(tx2),
        pqcVerified: true,
        memo: 'Delegasi Genesis Validator KOSASIH Genesis',
      },
    ],
    anomalyLogs: [
      {
        id: 'anom-l1-1',
        txHash: tx1,
        score: 7,
        confidencePct: 97.1,
        severity: 'NOMINAL',
        reason: 'Aktivitas dalam ambang normal Layer-1',
        action: 'ALLOW',
        timestamp: new Date(now - 6_000).toISOString(),
      },
      {
        id: 'anom-l1-2',
        txHash: deriveTxHash('seed-spike-l1'),
        score: 92,
        confidencePct: 94.8,
        severity: 'ANOMALY',
        reason: 'Lonjakan volume >= 5,000,000 INFC · Frekuensi tinggi (>= 40 tx/menit)',
        action: 'FLAG_AND_REVIEW',
        timestamp: new Date(now - 120_000).toISOString(),
      },
    ],
    governance: [
      {
        id: 1,
        title: 'IC-01: Aktivasi PQC Shield SHA3-512 pada Seluruh Blok Layer-1',
        description:
          'Mewajibkan setiap transaksi pada infinity-chain-1 menyertakan digest SHA3-512 simulasi untuk verifikasi PQC Shield.',
        proposer: 'infc1kosasih_treasury',
        depositInfc: 1000,
        yesVotes: 42_000_000,
        noVotes: 2_100_000,
        abstainVotes: 1_500_000,
        vetoVotes: 0,
        quorumRequired: 79_080_000,
        status: 'VOTING_PERIOD',
        createdAt: new Date(now - 180_000).toISOString(),
      },
      {
        id: 2,
        title: 'IC-02: Kanal IBC Langsung ke INFINITY NET (infinity-devnet-2)',
        description:
          'Membuka jalur relayer IBC dua arah antara Layer-1 INFINITY CHAIN dan INFINITY NET.',
        proposer: 'infc1devnet_user_alpha',
        depositInfc: 1000,
        yesVotes: 84_500_000,
        noVotes: 3_200_000,
        abstainVotes: 1_200_000,
        vetoVotes: 0,
        quorumRequired: 79_080_000,
        status: 'EXECUTED',
        createdAt: new Date(now - 380_000).toISOString(),
      },
    ],
    bridge: [
      {
        packetId: 'ibc-infc-0001',
        sender: 'infc1devnet_user_alpha',
        targetChain: 'INFINITY NET (infinity-devnet-2)',
        amount: 500,
        fee: 0.25,
        estimatedSeconds: 4,
        status: 'Success',
        progressPct: 100,
        sha3512Digest: hashPqcSha3512('ibc-infc-0001'),
        timestamp: new Date(now - 140_000).toISOString(),
      },
    ],
    nft: [
      {
        tokenId: 'INFC-NFT-001',
        name: 'Infinity Chain Genesis Seal',
        emoji: '🛡️',
        rarity: 'Mythic',
        owner: 'infc1devnet_user_alpha',
        forSale: false,
        priceInfc: 2500,
        sha3512Digest: hashPqcSha3512('INFC-NFT-001'),
        mintedAt: new Date(now - 240_000).toISOString(),
      },
      {
        tokenId: 'INFC-NFT-002',
        name: 'CometBFT Sovereign Key',
        emoji: '⚛️',
        rarity: 'Epic',
        owner: 'infc1kosasih_treasury',
        forSale: true,
        priceInfc: 1200,
        sha3512Digest: hashPqcSha3512('INFC-NFT-002'),
        mintedAt: new Date(now - 190_000).toISOString(),
      },
    ],
    dapps: [
      {
        id: 'dapp-infc-001',
        name: 'InfinityChain DEX L1',
        category: 'DeFi / AMM',
        description: 'DEX native di atas Layer-1 INFINITY CHAIN (infinity-chain-1).',
        modules: ['x/bank', 'x/quantum', 'x/ibc'],
        deployer: 'infc1sentinel_node_ops',
        checksumSha3512: hashPqcSha3512('dapp-infc-001'),
        blockNumber: 4094,
        status: 'Running',
        deployedAt: new Date(now - 90_000).toISOString(),
      },
    ],
    swapHistory: [
      {
        id: 'swap-seed-001',
        txHash: deriveTxHash('seed-swap-infc-qnc'),
        walletAddress: 'infc1devnet_user_alpha',
        fromToken: 'INFC',
        toToken: 'QNC',
        inputAmount: 1000,
        outputAmount: 414.5,
        rate: 0.416667,
        slippagePct: 0.5,
        feeInfc: 0.0025,
        sha3512Digest: hashPqcSha3512('seed-swap-infc-qnc'),
        timestamp: new Date(now - 180_000).toISOString(),
      },
    ],
    launchpadProjects: [
      {
        id: 'lp-qvf-01',
        name: 'QuantumVault Finance',
        ticker: 'QVF',
        category: 'DeFi & PQC Yield',
        description:
          'Protokol vault likuiditas dengan proteksi tanda tangan PQC dan auto-compounding staking INFC.',
        targetInfc: 500_000,
        raisedInfc: 342_500,
        minInvestInfc: 100,
        investedByUser: 2_500,
        endsAt: new Date(now + 2 * 86_400_000 + 14_400_000).toISOString(),
        status: 'LIVE',
      },
      {
        id: 'lp-hma-02',
        name: 'HyperMesh AI Oracle',
        ticker: 'HMA',
        category: 'AI & Compute',
        description:
          'Jaringan inferensi oracle terdesentralisasi untuk prediksi gas dinamis dan deteksi anomali mempool.',
        targetInfc: 350_000,
        raisedInfc: 218_000,
        minInvestInfc: 50,
        investedByUser: 0,
        endsAt: new Date(now + 5 * 86_400_000 + 7_200_000).toISOString(),
        status: 'LIVE',
      },
      {
        id: 'lp-cbz-03',
        name: 'CosmoBridge Zero',
        ticker: 'CBZ',
        category: 'Cross-Chain IBC',
        description:
          'Relayer IBC berlatensi rendah antar INFINITY CHAIN, Cosmos Hub, Osmosis, dan INFINITY NET.',
        targetInfc: 400_000,
        raisedInfc: 164_000,
        minInvestInfc: 100,
        investedByUser: 0,
        endsAt: new Date(now + 8 * 86_400_000 + 21_600_000).toISOString(),
        status: 'LIVE',
      },
    ],
  };
}
