'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { sha3_512 } from 'js-sha3';

export const STORAGE_KEY = 'infinity_net_devnet_v1';
export const MAX_SUPPLY = 1_000_000_000;
export const DISCLAIMER_TEXT = 'SIMULASI DEVNET - Bukan Mainnet, Bukan PQC Asli';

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
  apr: number;
  votingPower: number;
  stakedByUser: number;
  pendingReward: number;
  status: 'BONDED' | 'SYNCING';
}

export interface TxRecord {
  id: string;
  height: number;
  type: 'TRANSFER' | 'MINT' | 'STAKE' | 'UNSTAKE' | 'CLAIM_REWARD' | 'DEPLOY_DAPP';
  from: string;
  to: string;
  amount: number;
  fee: number;
  pqcDigest: string;
  pqcVerified: boolean;
  memo: string;
  timestamp: string;
}

export interface AnomalyLog {
  id: string;
  txId: string;
  severity: 'NOMINAL' | 'WARNING' | 'ANOMALY';
  riskScore: number;
  reason: string;
  action: 'ALLOW' | 'FLAG_AND_REVIEW';
  timestamp: string;
}

export interface PerformancePoint {
  height: number;
  tps: number;
  blockTimeMs: number;
  gasUtilizationPct: number;
  timestamp: string;
}

export interface DeployedDApp {
  id: string;
  name: string;
  category: string;
  modules: string[];
  gasBudget: number;
  description: string;
  deployer: string;
  checksumSha3512: string;
  blockHeight: number;
  status: 'ACTIVE' | 'PAUSED';
  deployedAt: string;
}

export interface DevnetState {
  chainId: string;
  blockHeight: number;
  tps: number;
  blockTimeMs: number;
  circulatingSupply: number;
  activeWalletAddress: string;
  wallets: WalletAccount[];
  validators: ValidatorNode[];
  txs: TxRecord[];
  anomalyLogs: AnomalyLog[];
  performanceHistory: PerformancePoint[];
  dapps: DeployedDApp[];
}

export interface FeePrediction {
  predictedFeeInft: number;
  estimatedGas: number;
  networkLoad: number;
  confidence: number;
}

export function hashPqcSim(data: string, domainSep = 'INFINITY-NET-DEVNET-V1'): string {
  return sha3_512(`${domainSep}::${data}`);
}

export function verifyPqcSim(
  data: string,
  expectedDigest: string,
  domainSep = 'INFINITY-NET-DEVNET-V1'
): boolean {
  return hashPqcSim(data, domainSep) === expectedDigest.trim().toLowerCase();
}

export function predictFeeOracle(txSizeBytes = 250, networkLoad = 0.35): FeePrediction {
  const baseFee = 0.0025;
  const clampedLoad = Math.max(0.05, Math.min(1.0, networkLoad));
  const sizeFactor = Math.max(1.0, txSizeBytes / 200);
  const congestionMultiplier = 1.0 + clampedLoad * 1.85;
  return {
    predictedFeeInft: Number((baseFee * sizeFactor * congestionMultiplier).toFixed(6)),
    estimatedGas: Math.round(85_000 + txSizeBytes * 110 + clampedLoad * 45_000),
    networkLoad: Number(clampedLoad.toFixed(3)),
    confidence: Number((0.96 - clampedLoad * 0.08).toFixed(3)),
  };
}

export function detectAnomalyOracle(params: {
  txId: string;
  amount: number;
  txPerMinute?: number;
  feeInft?: number;
}): AnomalyLog {
  const txPerMin = params.txPerMinute ?? 3;
  const feePaid = params.feeInft ?? 0.005;
  let riskScore = 0.05;
  const reasons: string[] = [];

  if (params.amount >= 5_000_000) {
    riskScore += 0.55;
    reasons.push('Lonjakan volume transfer >= 5,000,000 INFT');
  } else if (params.amount >= 500_000) {
    riskScore += 0.25;
    reasons.push('Transfer bernilai besar >= 500,000 INFT');
  }

  if (txPerMin >= 40) {
    riskScore += 0.35;
    reasons.push('Frekuensi transaksi tinggi (>= 40 tx/menit)');
  }

  if (feePaid < 0.0005) {
    riskScore += 0.2;
    reasons.push('Fee transaksi jauh di bawah ambang oracle');
  }

  const finalScore = Number(Math.min(0.99, riskScore).toFixed(3));
  const severity: AnomalyLog['severity'] =
    finalScore >= 0.7 ? 'ANOMALY' : finalScore >= 0.5 ? 'WARNING' : 'NOMINAL';

  return {
    id: `anom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    txId: params.txId,
    severity,
    riskScore: finalScore,
    reason: reasons.length > 0 ? reasons.join(' · ') : 'Pola transaksi dalam batas normal devnet',
    action: finalScore >= 0.5 ? 'FLAG_AND_REVIEW' : 'ALLOW',
    timestamp: new Date().toISOString(),
  };
}

function createInitialState(): DevnetState {
  const seedPayload1 = 'tx-seed-1023:cosmos1kosasih_treasury_devnet:cosmos1devnet_user_alpha:12500';
  const seedPayload2 = 'dapp-seed-1024:QuantumSwap Devnet DEX';
  const now = Date.now();

  const perfPoints: PerformancePoint[] = Array.from({ length: 12 }, (_, idx) => {
    const height = 1013 + idx;
    const wave = Math.sin(idx * 0.7);
    return {
      height,
      tps: Math.round(2180 + wave * 340 + idx * 18),
      blockTimeMs: Math.round(860 - wave * 55),
      gasUtilizationPct: Math.round(48 + Math.cos(idx * 0.6) * 14),
      timestamp: new Date(now - (12 - idx) * 6000).toISOString(),
    };
  });

  return {
    chainId: 'infinity-devnet-1',
    blockHeight: 1024,
    tps: 2450,
    blockTimeMs: 850,
    circulatingSupply: 500_000_000,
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
        balance: 249_875_000,
      },
      {
        address: 'cosmos1sentinel_ops_devnet',
        label: 'Sentinel Node Ops',
        role: 'Operator Wallet',
        balance: 1_500_000,
      },
    ],
    validators: [
      {
        operatorAddress: 'cosmosvaloper1quantum_core_01',
        moniker: 'QuantumNet-Core Node 01',
        commissionRate: 5,
        apr: 14.2,
        votingPower: 45_000_000,
        stakedByUser: 15_000,
        pendingReward: 42.5,
        status: 'BONDED',
      },
      {
        operatorAddress: 'cosmosvaloper1kosasih_sentinel_02',
        moniker: 'Kosasih Sentinel Node 02',
        commissionRate: 7,
        apr: 13.4,
        votingPower: 38_500_000,
        stakedByUser: 5_000,
        pendingReward: 13.8,
        status: 'BONDED',
      },
      {
        operatorAddress: 'cosmosvaloper1cosmos_edge_03',
        moniker: 'Cosmos Edge Validator 03',
        commissionRate: 8,
        apr: 12.8,
        votingPower: 31_200_000,
        stakedByUser: 0,
        pendingReward: 0,
        status: 'BONDED',
      },
    ],
    txs: [
      {
        id: 'TX-DEV-1024',
        height: 1024,
        type: 'DEPLOY_DAPP',
        from: 'cosmos1kosasih_treasury_devnet',
        to: 'x/infinity',
        amount: 0,
        fee: 0.0085,
        pqcDigest: hashPqcSim(seedPayload2),
        pqcVerified: true,
        memo: 'Deploy QuantumSwap Devnet DEX',
        timestamp: new Date(now - 35_000).toISOString(),
      },
      {
        id: 'TX-DEV-1023',
        height: 1023,
        type: 'TRANSFER',
        from: 'cosmos1kosasih_treasury_devnet',
        to: 'cosmos1devnet_user_alpha',
        amount: 12_500,
        fee: 0.007108,
        pqcDigest: hashPqcSim(seedPayload1),
        pqcVerified: true,
        memo: 'Initial devnet allocation',
        timestamp: new Date(now - 90_000).toISOString(),
      },
    ],
    anomalyLogs: [
      {
        id: 'anom-seed-1',
        txId: 'TX-DEV-1023',
        severity: 'NOMINAL',
        riskScore: 0.05,
        reason: 'Pola transaksi dalam batas normal devnet',
        action: 'ALLOW',
        timestamp: new Date(now - 90_000).toISOString(),
      },
      {
        id: 'anom-seed-2',
        txId: 'TX-STRESS-0998',
        severity: 'ANOMALY',
        riskScore: 0.95,
        reason: 'Lonjakan volume transfer >= 5,000,000 INFT · Frekuensi transaksi tinggi (>= 40 tx/menit)',
        action: 'FLAG_AND_REVIEW',
        timestamp: new Date(now - 240_000).toISOString(),
      },
    ],
    performanceHistory: perfPoints,
    dapps: [
      {
        id: 'dapp-001',
        name: 'QuantumSwap Devnet DEX',
        category: 'DeFi / AMM',
        modules: ['x/infinity', 'x/quantum'],
        gasBudget: 450_000,
        description: 'Automated market maker devnet dengan verifikasi checksum SHA3-512.',
        deployer: 'cosmos1kosasih_treasury_devnet',
        checksumSha3512: hashPqcSim(seedPayload2),
        blockHeight: 1024,
        status: 'ACTIVE',
        deployedAt: new Date(now - 35_000).toISOString(),
      },
      {
        id: 'dapp-002',
        name: 'AI Fee Oracle Bridge',
        category: 'Oracle / Telemetry',
        modules: ['x/ai', 'x/infinity'],
        gasBudget: 280_000,
        description: 'Penaksir gas fee dinamis dan detektor anomali mempool secara real-time.',
        deployer: 'cosmos1sentinel_ops_devnet',
        checksumSha3512: hashPqcSim('dapp-seed-1020:AI Fee Oracle Bridge'),
        blockHeight: 1020,
        status: 'ACTIVE',
        deployedAt: new Date(now - 180_000).toISOString(),
      },
    ],
  };
}

interface DevnetContextValue {
  state: DevnetState;
  hydrated: boolean;
  activeWallet: WalletAccount;
  setActiveWallet: (address: string) => void;
  advanceBlock: () => void;
  mintFaucet: (amount?: number) => { ok: boolean; message: string };
  transferInft: (toAddress: string, amount: number, memo: string) => { ok: boolean; message: string; tx?: TxRecord };
  stakeInft: (validatorAddr: string, amount: number) => { ok: boolean; message: string };
  unstakeInft: (validatorAddr: string, amount: number) => { ok: boolean; message: string };
  claimAllRewards: () => { ok: boolean; message: string; claimed: number };
  runAnomalyScan: (simulateSpike?: boolean) => AnomalyLog;
  deployDApp: (input: {
    name: string;
    category: string;
    modules: string[];
    gasBudget: number;
    description: string;
  }) => { ok: boolean; message: string; dapp?: DeployedDApp };
  toggleDAppStatus: (dappId: string) => void;
  resetDevnet: () => void;
}

const DevnetContext = createContext<DevnetContextValue | null>(null);

export function DevnetProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DevnetState>(() => createInitialState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DevnetState;
        if (parsed && typeof parsed.blockHeight === 'number' && Array.isArray(parsed.wallets)) {
          setState(parsed);
        }
      }
    } catch {
      // Abaikan JSON korup dan gunakan state awal devnet
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [state, hydrated]);

  const activeWallet =
    state.wallets.find((w) => w.address === state.activeWalletAddress) ?? state.wallets[0];

  const setActiveWallet = (address: string) => {
    setState((prev) => ({ ...prev, activeWalletAddress: address }));
  };

  const advanceBlock = () => {
    setState((prev) => {
      const nextHeight = prev.blockHeight + 1;
      const nextTps = Math.max(1650, Math.min(3150, Math.round(prev.tps + (Math.random() - 0.45) * 180)));
      const nextBlockTime = Math.max(680, Math.min(1150, Math.round(850 + (Math.random() - 0.5) * 120)));
      const nowIso = new Date().toISOString();

      const updatedValidators = prev.validators.map((val) => {
        if (val.stakedByUser <= 0) return val;
        const rewardPerBlock = Number(((val.stakedByUser * (val.apr / 100)) / 52_560).toFixed(4));
        return {
          ...val,
          pendingReward: Number((val.pendingReward + Math.max(0.25, rewardPerBlock)).toFixed(4)),
        };
      });

      const nextPoint: PerformancePoint = {
        height: nextHeight,
        tps: nextTps,
        blockTimeMs: nextBlockTime,
        gasUtilizationPct: Math.round(40 + Math.random() * 42),
        timestamp: nowIso,
      };

      return {
        ...prev,
        blockHeight: nextHeight,
        tps: nextTps,
        blockTimeMs: nextBlockTime,
        validators: updatedValidators,
        performanceHistory: [...prev.performanceHistory.slice(-19), nextPoint],
      };
    });
  };

  const mintFaucet = (amount = 10_000) => {
    if (amount <= 0) return { ok: false, message: 'Jumlah mint harus > 0 INFT.' };
    if (state.circulatingSupply + amount > MAX_SUPPLY) {
      return { ok: false, message: 'Batas maksimal supply 1,000,000,000 INFT tercapai.' };
    }
    const targetAddr = activeWallet.address;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txId = `TX-MINT-${nextHeight}`;
    const digest = hashPqcSim(`${txId}:${targetAddr}:${amount}`);

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      circulatingSupply: Number((prev.circulatingSupply + amount).toFixed(4)),
      wallets: prev.wallets.map((w) =>
        w.address === targetAddr ? { ...w, balance: Number((w.balance + amount).toFixed(4)) } : w
      ),
      txs: [
        {
          id: txId,
          height: nextHeight,
          type: 'MINT',
          from: 'x/infinity:faucet',
          to: targetAddr,
          amount,
          fee: 0,
          pqcDigest: digest,
          pqcVerified: true,
          memo: 'Devnet Faucet Mint (x/infinity)',
          timestamp: nowIso,
        },
        ...prev.txs,
      ],
    }));

    return { ok: true, message: `Berhasil mint ${amount.toLocaleString()} INFT ke ${activeWallet.label}.` };
  };

  const transferInft = (toAddress: string, amount: number, memo: string) => {
    const cleanTo = toAddress.trim();
    if (!cleanTo) return { ok: false, message: 'Alamat penerima wajib diisi.' };
    if (cleanTo === activeWallet.address) {
      return { ok: false, message: 'Alamat penerima tidak boleh sama dengan pengirim.' };
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, message: 'Jumlah transfer harus lebih besar dari 0 INFT.' };
    }

    const loadRatio = Math.min(1, state.tps / 3200);
    const feeQuote = predictFeeOracle(260 + memo.length, loadRatio);
    const totalNeeded = amount + feeQuote.predictedFeeInft;

    if (activeWallet.balance < totalNeeded) {
      return {
        ok: false,
        message: `Saldo tidak cukup. Dibutuhkan ${totalNeeded.toFixed(6)} INFT (termasuk fee ${feeQuote.predictedFeeInft} INFT).`,
      };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txId = `TX-DEV-${nextHeight}`;
    const payloadStr = `${txId}:${activeWallet.address}:${cleanTo}:${amount}:${feeQuote.predictedFeeInft}:${memo}`;
    const digest = hashPqcSim(payloadStr);
    const verified = verifyPqcSim(payloadStr, digest);

    const txRecord: TxRecord = {
      id: txId,
      height: nextHeight,
      type: 'TRANSFER',
      from: activeWallet.address,
      to: cleanTo,
      amount,
      fee: feeQuote.predictedFeeInft,
      pqcDigest: digest,
      pqcVerified: verified,
      memo: memo.trim() || 'Transfer INFT Devnet',
      timestamp: nowIso,
    };

    const anomaly = detectAnomalyOracle({
      txId,
      amount,
      txPerMinute: amount >= 1_000_000 ? 42 : 4,
      feeInft: feeQuote.predictedFeeInft,
    });

    setState((prev) => {
      const recipientExists = prev.wallets.some((w) => w.address === cleanTo);
      const nextWallets = prev.wallets.map((w) => {
        if (w.address === activeWallet.address) {
          return { ...w, balance: Number((w.balance - totalNeeded).toFixed(6)) };
        }
        if (w.address === cleanTo) {
          return { ...w, balance: Number((w.balance + amount).toFixed(6)) };
        }
        return w;
      });

      if (!recipientExists) {
        nextWallets.push({
          address: cleanTo,
          label: `External (${cleanTo.slice(0, 12)}...)`,
          role: 'Custom Recipient',
          balance: Number(amount.toFixed(6)),
        });
      }

      const nextPoint: PerformancePoint = {
        height: nextHeight,
        tps: prev.tps + 14,
        blockTimeMs: prev.blockTimeMs,
        gasUtilizationPct: Math.min(95, Math.round(52 + Math.random() * 25)),
        timestamp: nowIso,
      };

      return {
        ...prev,
        blockHeight: nextHeight,
        wallets: nextWallets,
        txs: [txRecord, ...prev.txs],
        anomalyLogs: [anomaly, ...prev.anomalyLogs],
        performanceHistory: [...prev.performanceHistory.slice(-19), nextPoint],
      };
    });

    return {
      ok: true,
      message: `Transfer ${amount.toLocaleString()} INFT berhasil di blok #${nextHeight}.`,
      tx: txRecord,
    };
  };

  const stakeInft = (validatorAddr: string, amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) {
      return { ok: false, message: 'Jumlah stake harus > 0 INFT.' };
    }
    if (activeWallet.balance < amount) {
      return { ok: false, message: 'Saldo wallet aktif tidak mencukupi untuk stake.' };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txId = `TX-STAKE-${nextHeight}`;
    const digest = hashPqcSim(`${txId}:${activeWallet.address}:${validatorAddr}:${amount}`);

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address ? { ...w, balance: Number((w.balance - amount).toFixed(6)) } : w
      ),
      validators: prev.validators.map((v) =>
        v.operatorAddress === validatorAddr
          ? {
              ...v,
              stakedByUser: Number((v.stakedByUser + amount).toFixed(6)),
              votingPower: Math.round(v.votingPower + amount),
            }
          : v
      ),
      txs: [
        {
          id: txId,
          height: nextHeight,
          type: 'STAKE',
          from: activeWallet.address,
          to: validatorAddr,
          amount,
          fee: 0.004,
          pqcDigest: digest,
          pqcVerified: true,
          memo: 'Delegasi staking devnet',
          timestamp: nowIso,
        },
        ...prev.txs,
      ],
    }));

    return { ok: true, message: `Berhasil stake ${amount.toLocaleString()} INFT.` };
  };

  const unstakeInft = (validatorAddr: string, amount: number) => {
    const val = state.validators.find((v) => v.operatorAddress === validatorAddr);
    if (!val) return { ok: false, message: 'Validator tidak ditemukan.' };
    if (!Number.isFinite(amount) || amount <= 0 || amount > val.stakedByUser) {
      return { ok: false, message: 'Jumlah unstake melebihi saldo yang di-stake.' };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txId = `TX-UNSTAKE-${nextHeight}`;
    const digest = hashPqcSim(`${txId}:${validatorAddr}:${activeWallet.address}:${amount}`);

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address ? { ...w, balance: Number((w.balance + amount).toFixed(6)) } : w
      ),
      validators: prev.validators.map((v) =>
        v.operatorAddress === validatorAddr
          ? {
              ...v,
              stakedByUser: Number((v.stakedByUser - amount).toFixed(6)),
              votingPower: Math.max(1_000_000, Math.round(v.votingPower - amount)),
            }
          : v
      ),
      txs: [
        {
          id: txId,
          height: nextHeight,
          type: 'UNSTAKE',
          from: validatorAddr,
          to: activeWallet.address,
          amount,
          fee: 0.004,
          pqcDigest: digest,
          pqcVerified: true,
          memo: 'Unstake delegasi devnet',
          timestamp: nowIso,
        },
        ...prev.txs,
      ],
    }));

    return { ok: true, message: `Berhasil unstake ${amount.toLocaleString()} INFT ke wallet aktif.` };
  };

  const claimAllRewards = () => {
    const totalRewards = Number(
      state.validators.reduce((sum, v) => sum + v.pendingReward, 0).toFixed(4)
    );
    if (totalRewards <= 0) {
      return { ok: false, message: 'Belum ada reward staking untuk diklaim.', claimed: 0 };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txId = `TX-REWARD-${nextHeight}`;
    const digest = hashPqcSim(`${txId}:${activeWallet.address}:${totalRewards}`);

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      circulatingSupply: Math.min(MAX_SUPPLY, Number((prev.circulatingSupply + totalRewards).toFixed(4))),
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance + totalRewards).toFixed(4)) }
          : w
      ),
      validators: prev.validators.map((v) => ({ ...v, pendingReward: 0 })),
      txs: [
        {
          id: txId,
          height: nextHeight,
          type: 'CLAIM_REWARD',
          from: 'x/distribution:devnet',
          to: activeWallet.address,
          amount: totalRewards,
          fee: 0.002,
          pqcDigest: digest,
          pqcVerified: true,
          memo: 'Klaim reward staking simulasi',
          timestamp: nowIso,
        },
        ...prev.txs,
      ],
    }));

    return {
      ok: true,
      message: `Reward sebesar ${totalRewards.toLocaleString()} INFT diklaim ke ${activeWallet.label}.`,
      claimed: totalRewards,
    };
  };

  const runAnomalyScan = (simulateSpike = false) => {
    const txId = simulateSpike
      ? `TX-SPIKE-${state.blockHeight + 1}`
      : `TX-SCAN-${state.blockHeight}`;
    const log = detectAnomalyOracle({
      txId,
      amount: simulateSpike ? 7_500_000 : 18_500,
      txPerMinute: simulateSpike ? 58 : 6,
      feeInft: simulateSpike ? 0.0001 : 0.0065,
    });

    setState((prev) => ({
      ...prev,
      anomalyLogs: [log, ...prev.anomalyLogs],
    }));

    return log;
  };

  const deployDApp = (input: {
    name: string;
    category: string;
    modules: string[];
    gasBudget: number;
    description: string;
  }) => {
    if (!input.name.trim()) {
      return { ok: false, message: 'Nama dApp wajib diisi.' };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const id = `dapp-${String(state.dapps.length + 1).padStart(3, '0')}`;
    const checksum = hashPqcSim(`${id}:${input.name}:${nextHeight}:${input.modules.join(',')}`);

    const dapp: DeployedDApp = {
      id,
      name: input.name.trim(),
      category: input.category,
      modules: input.modules.length > 0 ? input.modules : ['x/infinity'],
      gasBudget: Math.max(50_000, input.gasBudget),
      description: input.description.trim() || 'Aplikasi terdesentralisasi simulasi di Infinity Net Devnet.',
      deployer: activeWallet.address,
      checksumSha3512: checksum,
      blockHeight: nextHeight,
      status: 'ACTIVE',
      deployedAt: nowIso,
    };

    const txId = `TX-DEPLOY-${nextHeight}`;

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      dapps: [dapp, ...prev.dapps],
      txs: [
        {
          id: txId,
          height: nextHeight,
          type: 'DEPLOY_DAPP',
          from: activeWallet.address,
          to: id,
          amount: 0,
          fee: 0.012,
          pqcDigest: checksum,
          pqcVerified: true,
          memo: `Deploy dApp: ${dapp.name}`,
          timestamp: nowIso,
        },
        ...prev.txs,
      ],
    }));

    return {
      ok: true,
      message: `dApp "${dapp.name}" berhasil dideploy di blok #${nextHeight}.`,
      dapp,
    };
  };

  const toggleDAppStatus = (dappId: string) => {
    setState((prev) => ({
      ...prev,
      dapps: prev.dapps.map((d) =>
        d.id === dappId ? { ...d, status: d.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE' } : d
      ),
    }));
  };

  const resetDevnet = () => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  };

  return (
    <DevnetContext.Provider
      value={{
        state,
        hydrated,
        activeWallet,
        setActiveWallet,
        advanceBlock,
        mintFaucet,
        transferInft,
        stakeInft,
        unstakeInft,
        claimAllRewards,
        runAnomalyScan,
        deployDApp,
        toggleDAppStatus,
        resetDevnet,
      }}
    >
      {children}
    </DevnetContext.Provider>
  );
}

export function useDevnet(): DevnetContextValue {
  const ctx = useContext(DevnetContext);
  if (!ctx) {
    throw new Error('useDevnet must be used inside DevnetProvider');
  }
  return ctx;
}
