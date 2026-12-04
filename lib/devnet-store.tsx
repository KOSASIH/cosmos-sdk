'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  type AnomalyLog,
  type AppTheme,
  type BridgeChain,
  type BridgeTransfer,
  type DeployedDApp,
  type DexToken,
  type GovProposal,
  type InfinityChainState,
  type InfinityNft,
  type LaunchpadProject,
  type NftRarity,
  type SwapRecord,
  type TxRecord,
  type WalletAccount,
  type WalletProviderName,
  MAX_SUPPLY,
  STORAGE_KEY_CHAIN,
  createInitialChainState,
  deriveCosmosAddress,
  deriveTxHash,
  detectAnomalyAi,
  hashPqcSha3512,
  predictFeeAi,
  quoteDexSwap,
} from '@/lib/infinity_engine';

export interface ToastMessage {
  id: string;
  kind: 'success' | 'error';
  message: string;
}

interface ActionResult<T = undefined> {
  ok: boolean;
  message: string;
  data?: T;
}

interface ChainContextValue {
  state: InfinityChainState;
  hydrated: boolean;
  activeWallet: WalletAccount;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  setActiveWallet: (address: string) => void;
  renameActiveWallet: (newLabel: string) => void;
  setTheme: (theme: AppTheme) => void;
  advanceBlock: (silent?: boolean) => void;
  mintFaucet: (amount?: number) => ActionResult;
  burnInfc: (amount: number) => ActionResult;
  transferInfc: (toAddress: string, amount: number, memo: string) => ActionResult<TxRecord>;
  delegateInfc: (validatorAddr: string, amount: number) => ActionResult;
  undelegateInfc: (validatorAddr: string, amount: number) => ActionResult;
  completeUnbonding: (unbondId: string) => ActionResult;
  claimAllRewards: () => ActionResult<number>;
  slashValidatorOffline: (validatorAddr: string) => ActionResult;
  unjailValidator: (validatorAddr: string) => ActionResult;
  createProposal: (title: string, description: string) => ActionResult<GovProposal>;
  voteProposal: (proposalId: number, option: 'yes' | 'no' | 'abstain' | 'veto') => ActionResult;
  bridgeInfc: (targetChain: BridgeChain, amount: number) => ActionResult<BridgeTransfer>;
  mintNft: (name: string, emoji: string, rarity: NftRarity) => ActionResult<InfinityNft>;
  transferNft: (tokenId: string, toAddress: string) => ActionResult;
  listNftForSale: (tokenId: string, priceInfc: number) => ActionResult;
  buyNft: (tokenId: string) => ActionResult;
  deployDApp: (input: {
    name: string;
    category: string;
    description: string;
    modules: string[];
  }) => ActionResult<DeployedDApp>;
  toggleDAppStatus: (dappId: string) => void;
  connectWalletProvider: (provider: WalletProviderName | null) => void;
  executeDexSwap: (
    fromToken: DexToken,
    toToken: DexToken,
    inputAmount: number,
    slippagePct: number
  ) => ActionResult<SwapRecord>;
  investLaunchpad: (projectId: string, amountInfc: number) => ActionResult<LaunchpadProject>;
  runAnomalyScan: (simulateSpike?: boolean) => AnomalyLog;
  exportStateJson: () => string;
  importStateJson: (jsonText: string) => ActionResult;
  resetChain: () => void;
}

const ChainContext = createContext<ChainContextValue | null>(null);

export function DevnetProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<InfinityChainState>(() => createInitialChainState());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (kind: 'success' | 'error', message: string) => {
      const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
      setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_CHAIN);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<InfinityChainState>;
        if (parsed && parsed.chainId === 'infinity-chain-1' && Array.isArray(parsed.validators)) {
          const fallback = createInitialChainState();
          setState({
            ...fallback,
            ...parsed,
            connectedProvider:
              parsed.connectedProvider === undefined
                ? fallback.connectedProvider
                : parsed.connectedProvider,
            wallets: (parsed.wallets ?? fallback.wallets).map((w) => ({
              ...w,
              cosmosAddress: w.cosmosAddress ?? deriveCosmosAddress(w.address),
              qncBalance: typeof w.qncBalance === 'number' ? w.qncBalance : 1_200,
              inftBalance: typeof w.inftBalance === 'number' ? w.inftBalance : 8_500,
            })),
            swapHistory: Array.isArray(parsed.swapHistory)
              ? parsed.swapHistory
              : fallback.swapHistory,
            launchpadProjects: Array.isArray(parsed.launchpadProjects)
              ? parsed.launchpadProjects
              : fallback.launchpadProjects,
          });
        }
      }
    } catch {
      // Gunakan state awal
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_CHAIN, JSON.stringify(state));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [state, hydrated]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-midnight');
    if (state.theme === 'obsidian') root.classList.add('dark');
    else if (state.theme === 'midnight') root.classList.add('dark', 'theme-midnight');
  }, [state.theme]);

  const advanceBlock = useCallback(
    (silent = true) => {
      setState((prev) => {
        const nextHeight = prev.blockHeight + 1;
        const nextTps = Math.max(
          2100,
          Math.min(3600, Math.round(prev.tps + (Math.random() - 0.48) * 140))
        );
        const finalityMs = Math.max(410, Math.min(890, Math.round(620 + (Math.random() - 0.5) * 140)));
        const nowIso = new Date().toISOString();
        const bonded = prev.validators.filter((v) => v.status === 'BONDED');
        const proposer =
          bonded[nextHeight % Math.max(1, bonded.length)]?.moniker ?? 'KOSASIH Genesis';

        const newBlock = {
          height: nextHeight,
          hash: deriveTxHash(`infc-block:${nextHeight}:${nowIso}`),
          proposer,
          txCount: Math.floor(Math.random() * 4) + 1,
          tps: nextTps,
          blockTimeMs: 3000,
          finalityMs,
          sha3512Root: hashPqcSha3512(`infc-root:${nextHeight}:${nowIso}`),
          timestamp: nowIso,
        };

        return {
          ...prev,
          blockHeight: nextHeight,
          tps: nextTps,
          finalityMs,
          blocks: [newBlock, ...prev.blocks.slice(0, 24)],
        };
      });
      if (!silent) {
        pushToast('success', 'Block baru committed di infinity-chain-1 (Finality < 1s).');
      }
    },
    [pushToast]
  );

  // Auto-block every 3 seconds
  useEffect(() => {
    if (!hydrated) return;
    const timer = setInterval(() => advanceBlock(true), 3000);
    return () => clearInterval(timer);
  }, [hydrated, advanceBlock]);

  // Live 15% APY reward accrual every 1 second
  useEffect(() => {
    if (!hydrated) return;
    const timer = setInterval(() => {
      setState((prev) => {
        const hasBondedStake = prev.validators.some(
          (v) => v.stakedByUser > 0 && v.status === 'BONDED'
        );
        if (!hasBondedStake) return prev;
        return {
          ...prev,
          validators: prev.validators.map((v) => {
            if (v.stakedByUser <= 0 || v.status !== 'BONDED') return v;
            const perSecond = (v.stakedByUser * (v.apy / 100) * 1000) / 31_536_000;
            return {
              ...v,
              pendingReward: Number((v.pendingReward + Math.max(0.0025, perSecond)).toFixed(4)),
            };
          }),
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [hydrated]);

  const activeWallet =
    state.wallets.find((w) => w.address === state.activeWalletAddress) ?? state.wallets[0];

  const setActiveWallet = (address: string) => {
    setState((prev) => ({ ...prev, activeWalletAddress: address }));
  };

  const renameActiveWallet = (newLabel: string) => {
    const trimmed = newLabel.trim();
    if (!trimmed) {
      pushToast('error', 'Nama wallet tidak boleh kosong.');
      return;
    }
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === prev.activeWalletAddress ? { ...w, label: trimmed } : w
      ),
    }));
    pushToast('success', `Nama wallet diubah menjadi "${trimmed}".`);
  };

  const setTheme = (theme: AppTheme) => {
    setState((prev) => ({ ...prev, theme }));
    pushToast('success', `Tema tampilan diubah ke ${theme}.`);
  };

  const mintFaucet = (amount = 10_000): ActionResult => {
    if (amount <= 0 || state.circulatingSupply + amount > MAX_SUPPLY) {
      const msg = 'Melebihi total supply 1,000,000,000 INFC.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`mint:${nextHeight}:${activeWallet.address}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      circulatingSupply: Number((prev.circulatingSupply + amount).toFixed(4)),
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance + amount).toFixed(4)) }
          : w
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'MINT',
          from: 'x/bank:faucet',
          to: activeWallet.address,
          amount,
          fee: 0,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: 'Faucet Mint +10,000 INFC',
        },
        ...prev.txs,
      ],
    }));
    const msg = `Mint +${amount.toLocaleString()} INFC ke ${activeWallet.label} berhasil.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const burnInfc = (amount: number): ActionResult => {
    if (!Number.isFinite(amount) || amount <= 0 || activeWallet.balance < amount) {
      const msg = 'Jumlah burn tidak valid atau saldo INFC tidak cukup.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`burn:${nextHeight}:${activeWallet.address}:${amount}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      circulatingSupply: Math.max(0, Number((prev.circulatingSupply - amount).toFixed(4))),
      burnedSupply: Number((prev.burnedSupply + amount).toFixed(4)),
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance - amount).toFixed(4)) }
          : w
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'BURN',
          from: activeWallet.address,
          to: 'x/bank:burn_sink',
          amount,
          fee: 0.002,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: 'Burn INFC Token (x/bank)',
        },
        ...prev.txs,
      ],
    }));
    const msg = `Berhasil burn ${amount.toLocaleString()} INFC.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const transferInfc = (
    toAddress: string,
    amount: number,
    memo: string
  ): ActionResult<TxRecord> => {
    const cleanTo = toAddress.trim();
    if (!cleanTo || cleanTo === activeWallet.address || !Number.isFinite(amount) || amount <= 0) {
      const msg = 'Alamat penerima atau jumlah INFC tidak valid.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const feeInfo = predictFeeAi(260 + memo.length, state.tps);
    const totalDebit = Number((amount + feeInfo.predictedFee).toFixed(6));
    if (activeWallet.balance < totalDebit) {
      const msg = `Saldo kurang. Butuh ${totalDebit.toFixed(6)} INFC (termasuk fee AI).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`tx:${nextHeight}:${activeWallet.address}:${cleanTo}:${amount}:${nowIso}`);
    const digest = hashPqcSha3512(`${txHash}:${activeWallet.address}:${cleanTo}:${amount}:${memo}`);
    const txRecord: TxRecord = {
      txHash,
      blockNumber: nextHeight,
      timestamp: nowIso,
      type: 'TRANSFER',
      from: activeWallet.address,
      to: cleanTo,
      amount,
      fee: feeInfo.predictedFee,
      sha3512Digest: digest,
      pqcVerified: true,
      memo: memo.trim() || 'Transfer INFC Layer-1',
    };
    const anomaly = detectAnomalyAi({
      txHash,
      amount,
      fee: feeInfo.predictedFee,
      txPerMinute: amount >= 1_000_000 ? 46 : 3,
    });
    const newBlock = {
      height: nextHeight,
      hash: deriveTxHash(`infc-block:${nextHeight}:${nowIso}`),
      proposer: 'KOSASIH Genesis',
      txCount: 1,
      tps: state.tps + 15,
      blockTimeMs: 3000,
      finalityMs: 580,
      sha3512Root: hashPqcSha3512(`infc-root:${nextHeight}:${txHash}`),
      timestamp: nowIso,
    };

    setState((prev) => {
      const exists = prev.wallets.some((w) => w.address === cleanTo);
      const nextWallets = prev.wallets.map((w) => {
        if (w.address === activeWallet.address) {
          return { ...w, balance: Number((w.balance - totalDebit).toFixed(6)) };
        }
        if (w.address === cleanTo) {
          return { ...w, balance: Number((w.balance + amount).toFixed(6)) };
        }
        return w;
      });
      if (!exists) {
        nextWallets.push({
          address: cleanTo,
          cosmosAddress: deriveCosmosAddress(cleanTo),
          label: `Wallet (${cleanTo.slice(0, 12)}...)`,
          role: 'Recipient',
          balance: Number(amount.toFixed(6)),
          qncBalance: 0,
          inftBalance: 0,
        });
      }
      return {
        ...prev,
        blockHeight: nextHeight,
        tps: newBlock.tps,
        wallets: nextWallets,
        blocks: [newBlock, ...prev.blocks.slice(0, 24)],
        txs: [txRecord, ...prev.txs],
        anomalyLogs: [anomaly, ...prev.anomalyLogs],
      };
    });

    const msg = `Transfer ${amount.toLocaleString()} INFC sukses di Block #${nextHeight}.`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: txRecord };
  };

  const delegateInfc = (validatorAddr: string, amount: number): ActionResult => {
    const val = state.validators.find((v) => v.operatorAddress === validatorAddr);
    if (!val || !Number.isFinite(amount) || amount <= 0 || activeWallet.balance < amount) {
      const msg = 'Validator tidak ditemukan atau saldo INFC tidak mencukupi.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`delegate:${nextHeight}:${validatorAddr}:${amount}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance - amount).toFixed(6)) }
          : w
      ),
      validators: prev.validators.map((v) =>
        v.operatorAddress === validatorAddr
          ? {
              ...v,
              stakedByUser: Number((v.stakedByUser + amount).toFixed(4)),
              votingPower: Math.round(v.votingPower + amount),
            }
          : v
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'DELEGATE',
          from: activeWallet.address,
          to: validatorAddr,
          amount,
          fee: 0.004,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Delegate ${amount} INFC ke ${val.moniker}`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Berhasil delegate ${amount.toLocaleString()} INFC ke ${val.moniker}.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const undelegateInfc = (validatorAddr: string, amount: number): ActionResult => {
    const val = state.validators.find((v) => v.operatorAddress === validatorAddr);
    if (!val || !Number.isFinite(amount) || amount <= 0 || amount > val.stakedByUser) {
      const msg = 'Jumlah undelegate melebihi stake Anda.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`undelegate:${nextHeight}:${validatorAddr}:${amount}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      validators: prev.validators.map((v) =>
        v.operatorAddress === validatorAddr
          ? {
              ...v,
              stakedByUser: Number((v.stakedByUser - amount).toFixed(4)),
              votingPower: Math.max(1_000_000, Math.round(v.votingPower - amount)),
            }
          : v
      ),
      unbondingQueue: [
        {
          id: `unbond-${Date.now()}`,
          validatorAddress: validatorAddr,
          validatorMoniker: val.moniker,
          amount,
          unbondingDays: 14,
          remainingLabel: '14 hari (simulasi unbonding)',
          createdAt: nowIso,
        },
        ...prev.unbondingQueue,
      ],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'UNDELEGATE',
          from: validatorAddr,
          to: activeWallet.address,
          amount,
          fee: 0.004,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: 'Undelegate (unbonding 14 hari simulasi)',
        },
        ...prev.txs,
      ],
    }));
    const msg = `Undelegate ${amount.toLocaleString()} INFC masuk antrean unbonding 14 hari.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const completeUnbonding = (unbondId: string): ActionResult => {
    const entry = state.unbondingQueue.find((u) => u.id === unbondId);
    if (!entry) return { ok: false, message: 'Entri unbonding tidak ditemukan.' };
    setState((prev) => ({
      ...prev,
      unbondingQueue: prev.unbondingQueue.filter((u) => u.id !== unbondId),
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance + entry.amount).toFixed(4)) }
          : w
      ),
    }));
    const msg = `Unbonding 14 hari (${entry.amount.toLocaleString()} INFC) selesai dicairkan.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const claimAllRewards = (): ActionResult<number> => {
    const total = Number(state.validators.reduce((s, v) => s + v.pendingReward, 0).toFixed(4));
    if (total <= 0) {
      const msg = 'Belum ada reward untuk diklaim.';
      pushToast('error', msg);
      return { ok: false, message: msg, data: 0 };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`claim:${nextHeight}:${activeWallet.address}:${total}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      circulatingSupply: Math.min(MAX_SUPPLY, Number((prev.circulatingSupply + total).toFixed(4))),
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance + total).toFixed(4)) }
          : w
      ),
      validators: prev.validators.map((v) => ({ ...v, pendingReward: 0 })),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'CLAIM_REWARD',
          from: 'x/staking:rewards',
          to: activeWallet.address,
          amount: total,
          fee: 0.002,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: 'Claim Staking Reward (APY 15%)',
        },
        ...prev.txs,
      ],
    }));
    const msg = `Reward ${total.toLocaleString()} INFC diklaim ke ${activeWallet.label}.`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: total };
  };

  const slashValidatorOffline = (validatorAddr: string): ActionResult => {
    const val = state.validators.find((v) => v.operatorAddress === validatorAddr);
    if (!val || val.status === 'JAILED') {
      const msg = 'Validator sudah berstatus JAILED.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const slashedAmount = Math.round(val.votingPower * 0.1);
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`slash:${nextHeight}:${validatorAddr}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      validators: prev.validators.map((v) =>
        v.operatorAddress === validatorAddr
          ? {
              ...v,
              status: 'JAILED',
              votingPower: Math.max(1_000_000, v.votingPower - slashedAmount),
              uptimePct: Number(Math.max(82.5, v.uptimePct - 4.5).toFixed(2)),
            }
          : v
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'SLASH_EVIDENCE',
          from: 'x/evidence',
          to: validatorAddr,
          amount: slashedAmount,
          fee: 0,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Slashing validator offline: ${val.moniker} (-10% VP -> JAILED)`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `x/evidence: ${val.moniker} offline → JAILED, voting power berkurang ${slashedAmount.toLocaleString()} INFC.`;
    pushToast('error', msg);
    return { ok: true, message: msg };
  };

  const unjailValidator = (validatorAddr: string): ActionResult => {
    const val = state.validators.find((v) => v.operatorAddress === validatorAddr);
    if (!val || val.status === 'BONDED') {
      return { ok: false, message: 'Validator sudah BONDED.' };
    }
    setState((prev) => ({
      ...prev,
      validators: prev.validators.map((v) =>
        v.operatorAddress === validatorAddr
          ? { ...v, status: 'BONDED', uptimePct: 99.85 }
          : v
      ),
    }));
    const msg = `${val.moniker} dipulihkan ke status BONDED.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const createProposal = (title: string, description: string): ActionResult<GovProposal> => {
    const depositCost = 1000;
    if (!title.trim() || !description.trim()) {
      const msg = 'Judul dan deskripsi proposal wajib diisi.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.balance < depositCost) {
      const msg = 'Dibutuhkan deposit 1,000 INFC untuk membuat proposal.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const propId = state.governance.reduce((m, p) => Math.max(m, p.id), 0) + 1;
    const totalVp = state.validators.reduce((s, v) => s + v.votingPower, 0);
    const quorumRequired = Math.round(totalVp * 0.4); // Quorum 40%
    const proposal: GovProposal = {
      id: propId,
      title: title.trim(),
      description: description.trim(),
      proposer: activeWallet.address,
      depositInfc: depositCost,
      yesVotes: 0,
      noVotes: 0,
      abstainVotes: 0,
      vetoVotes: 0,
      quorumRequired,
      status: 'VOTING_PERIOD',
      createdAt: nowIso,
    };
    const txHash = deriveTxHash(`gov-prop:${propId}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance - depositCost).toFixed(4)) }
          : w
      ),
      governance: [proposal, ...prev.governance],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'GOV_PROPOSAL',
          from: activeWallet.address,
          to: `x/gov:#${propId}`,
          amount: depositCost,
          fee: 0.008,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Buat Proposal #${propId} (Deposit 1,000 INFC)`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Proposal #${propId} dibuat (Deposit 1,000 INFC, Quorum 40%).`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: proposal };
  };

  const voteProposal = (
    proposalId: number,
    option: 'yes' | 'no' | 'abstain' | 'veto'
  ): ActionResult => {
    const target = state.governance.find((p) => p.id === proposalId);
    if (!target || target.status !== 'VOTING_PERIOD') {
      const msg = 'Proposal tidak ditemukan atau voting sudah selesai.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const stakedPower = state.validators.reduce((s, v) => s + v.stakedByUser, 0);
    const voteWeight = Math.max(25_000_000, Math.round(stakedPower * 1000 + activeWallet.balance));
    const nextYes = target.yesVotes + (option === 'yes' ? voteWeight : 0);
    const nextNo = target.noVotes + (option === 'no' ? voteWeight : 0);
    const nextAbstain = target.abstainVotes + (option === 'abstain' ? voteWeight : 0);
    const nextVeto = target.vetoVotes + (option === 'veto' ? voteWeight : 0);
    const total = nextYes + nextNo + nextAbstain + nextVeto;

    let finalStatus: GovProposal['status'] = 'VOTING_PERIOD';
    if (total >= target.quorumRequired) {
      if (nextVeto / total >= 0.334 || nextNo >= nextYes) finalStatus = 'REJECTED';
      else finalStatus = 'EXECUTED';
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`gov-vote:${proposalId}:${option}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      governance: prev.governance.map((p) =>
        p.id === proposalId
          ? {
              ...p,
              yesVotes: nextYes,
              noVotes: nextNo,
              abstainVotes: nextAbstain,
              vetoVotes: nextVeto,
              status: finalStatus,
            }
          : p
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'GOV_VOTE',
          from: activeWallet.address,
          to: `x/gov:#${proposalId}`,
          amount: voteWeight,
          fee: 0.003,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Vote ${option.toUpperCase()} di Proposal #${proposalId}`,
        },
        ...prev.txs,
      ],
    }));
    const msg =
      finalStatus === 'EXECUTED'
        ? `Quorum 40% tercapai! Proposal #${proposalId} lolos & dieksekusi.`
        : finalStatus === 'REJECTED'
        ? `Proposal #${proposalId} ditolak berdasarkan hasil voting.`
        : `Vote ${option.toUpperCase()} berhasil dicatat.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const bridgeInfc = (
    targetChain: BridgeChain,
    amount: number
  ): ActionResult<BridgeTransfer> => {
    const fee = 0.25;
    if (!Number.isFinite(amount) || amount <= 0 || activeWallet.balance < amount + fee) {
      const msg = 'Jumlah bridge tidak valid atau saldo INFC tidak cukup (+0.25 INFC fee).';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const packetId = `ibc-infc-${String(state.bridge.length + 1).padStart(4, '0')}`;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`ibc:${packetId}:${targetChain}:${amount}:${nowIso}`);
    const digest = hashPqcSha3512(`${packetId}:${targetChain}:${amount}`);

    const packet: BridgeTransfer = {
      packetId,
      sender: activeWallet.address,
      targetChain,
      amount,
      fee,
      estimatedSeconds: targetChain === 'Cosmos Hub' ? 6 : targetChain === 'Osmosis' ? 8 : 4,
      status: 'Pending',
      progressPct: 25,
      sha3512Digest: digest,
      timestamp: nowIso,
    };

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance - (amount + fee)).toFixed(4)) }
          : w
      ),
      bridge: [packet, ...prev.bridge],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'IBC_BRIDGE',
          from: activeWallet.address,
          to: `ibc://${targetChain}`,
          amount,
          fee,
          sha3512Digest: digest,
          pqcVerified: true,
          memo: `Bridge INFC ke ${targetChain}`,
        },
        ...prev.txs,
      ],
    }));

    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        bridge: prev.bridge.map((b) =>
          b.packetId === packetId ? { ...b, status: 'Relaying', progressPct: 68 } : b
        ),
      }));
    }, 1200);

    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        bridge: prev.bridge.map((b) =>
          b.packetId === packetId ? { ...b, status: 'Success', progressPct: 100 } : b
        ),
      }));
      pushToast('success', `Bridge IBC ${packetId} ke ${targetChain} selesai (Success).`);
    }, 2800);

    pushToast('success', `Bridge ${amount.toLocaleString()} INFC ke ${targetChain} dimulai.`);
    return { ok: true, message: `Bridge ${packetId} dimulai.`, data: packet };
  };

  const mintNft = (name: string, emoji: string, rarity: NftRarity): ActionResult<InfinityNft> => {
    const cost = 25;
    if (!name.trim() || activeWallet.balance < cost) {
      const msg = 'Nama NFT wajib diisi & membutuhkan 25 INFC.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const tokenId = `INFC-NFT-${String(state.nft.length + 1).padStart(3, '0')}`;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`nft-mint:${tokenId}:${nowIso}`);
    const nftItem: InfinityNft = {
      tokenId,
      name: name.trim(),
      emoji: emoji || '🛡️',
      rarity,
      owner: activeWallet.address,
      forSale: false,
      priceInfc: rarity === 'Mythic' ? 2000 : rarity === 'Epic' ? 1000 : rarity === 'Rare' ? 400 : 150,
      sha3512Digest: hashPqcSha3512(`${tokenId}:${name}`),
      mintedAt: nowIso,
    };
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance - cost).toFixed(4)) }
          : w
      ),
      nft: [nftItem, ...prev.nft],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'NFT_MINT',
          from: activeWallet.address,
          to: tokenId,
          amount: cost,
          fee: 0.005,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Mint NFT ${nftItem.name} (${rarity})`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `NFT ${nftItem.name} (${tokenId}) berhasil di-mint!`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: nftItem };
  };

  const transferNft = (tokenId: string, toAddress: string): ActionResult => {
    const item = state.nft.find((n) => n.tokenId === tokenId);
    if (!item || item.owner !== activeWallet.address || !toAddress.trim()) {
      const msg = 'Transfer NFT gagal. Periksa kepemilikan dan tujuan.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`nft-transfer:${tokenId}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      nft: prev.nft.map((n) =>
        n.tokenId === tokenId ? { ...n, owner: toAddress.trim(), forSale: false } : n
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'NFT_TRANSFER',
          from: activeWallet.address,
          to: toAddress.trim(),
          amount: 0,
          fee: 0.003,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Transfer NFT ${tokenId}`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `NFT ${tokenId} berhasil ditransfer.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const listNftForSale = (tokenId: string, priceInfc: number): ActionResult => {
    const item = state.nft.find((n) => n.tokenId === tokenId);
    if (!item || item.owner !== activeWallet.address || !Number.isFinite(priceInfc) || priceInfc <= 0) {
      const msg = 'Gagal memasang harga jual NFT.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    setState((prev) => ({
      ...prev,
      nft: prev.nft.map((n) => (n.tokenId === tokenId ? { ...n, forSale: true, priceInfc } : n)),
    }));
    const msg = `${item.name} dijual seharga ${priceInfc.toLocaleString()} INFC.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const buyNft = (tokenId: string): ActionResult => {
    const item = state.nft.find((n) => n.tokenId === tokenId);
    if (!item || !item.forSale || item.owner === activeWallet.address || activeWallet.balance < item.priceInfc) {
      const msg = 'Gagal membeli NFT. Periksa saldo INFC atau status jual.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`nft-buy:${tokenId}:${nowIso}`);
    const seller = item.owner;
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) => {
        if (w.address === activeWallet.address) return { ...w, balance: Number((w.balance - item.priceInfc).toFixed(4)) };
        if (w.address === seller) return { ...w, balance: Number((w.balance + item.priceInfc).toFixed(4)) };
        return w;
      }),
      nft: prev.nft.map((n) =>
        n.tokenId === tokenId ? { ...n, owner: activeWallet.address, forSale: false } : n
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'NFT_BUY',
          from: activeWallet.address,
          to: seller,
          amount: item.priceInfc,
          fee: 0.005,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Beli NFT ${item.name}`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Berhasil membeli ${item.name} seharga ${item.priceInfc.toLocaleString()} INFC!`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const deployDApp = (input: {
    name: string;
    category: string;
    description: string;
    modules: string[];
  }): ActionResult<DeployedDApp> => {
    if (!input.name.trim()) {
      const msg = 'Nama dApp wajib diisi.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const id = `dapp-infc-${String(state.dapps.length + 1).padStart(3, '0')}`;
    const checksum = hashPqcSha3512(`${id}:${input.name}:${nextHeight}`);
    const txHash = deriveTxHash(`deploy:${id}:${nowIso}`);
    const dapp: DeployedDApp = {
      id,
      name: input.name.trim(),
      category: input.category,
      description: input.description.trim() || 'dApp Layer-1 pada INFINITY CHAIN.',
      modules: input.modules.length > 0 ? input.modules : ['x/bank'],
      deployer: activeWallet.address,
      checksumSha3512: checksum,
      blockNumber: nextHeight,
      status: 'Running',
      deployedAt: nowIso,
    };
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      dapps: [dapp, ...prev.dapps],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'DEPLOY_DAPP',
          from: activeWallet.address,
          to: id,
          amount: 0,
          fee: 0.012,
          sha3512Digest: checksum,
          pqcVerified: true,
          memo: `Deploy dApp ${dapp.name} di infinity-chain-1`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `dApp "${dapp.name}" Running di Block #${nextHeight}.`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: dapp };
  };

  const toggleDAppStatus = (dappId: string) => {
    setState((prev) => ({
      ...prev,
      dapps: prev.dapps.map((d) =>
        d.id === dappId ? { ...d, status: d.status === 'Running' ? 'Paused' : 'Running' } : d
      ),
    }));
  };

  const connectWalletProvider = (provider: WalletProviderName | null) => {
    setState((prev) => ({ ...prev, connectedProvider: provider }));
    if (provider) {
      pushToast(
        'success',
        `${provider} terhubung (Simulasi): ${activeWallet.cosmosAddress ?? deriveCosmosAddress(activeWallet.address)}`
      );
    } else {
      pushToast('success', 'Koneksi wallet simulasi diputus.');
    }
  };

  const executeDexSwap = (
    fromToken: DexToken,
    toToken: DexToken,
    inputAmount: number,
    slippagePct: number
  ): ActionResult<SwapRecord> => {
    if (fromToken === toToken || !Number.isFinite(inputAmount) || inputAmount <= 0) {
      const msg = 'Pilih pasangan token yang berbeda dan masukkan jumlah valid.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const quote = quoteDexSwap(fromToken, toToken, inputAmount, slippagePct);
    const getBalance = (w: WalletAccount, token: DexToken) =>
      token === 'INFC' ? w.balance : token === 'QNC' ? w.qncBalance : w.inftBalance;

    const available = getBalance(activeWallet, fromToken);
    const infcNeeded = (fromToken === 'INFC' ? inputAmount : 0) + quote.networkFeeInfc;
    if (available < inputAmount || activeWallet.balance < infcNeeded) {
      const msg = `Saldo ${fromToken} atau fee gas INFC tidak mencukupi.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`swap:${nextHeight}:${fromToken}:${toToken}:${inputAmount}:${nowIso}`);
    const digest = hashPqcSha3512(`${txHash}:${fromToken}->${toToken}:${inputAmount}`);
    const swapRecord: SwapRecord = {
      id: `swap-${Date.now()}`,
      txHash,
      walletAddress: activeWallet.address,
      fromToken,
      toToken,
      inputAmount,
      outputAmount: quote.outputAmount,
      rate: quote.rate,
      slippagePct,
      feeInfc: quote.networkFeeInfc,
      sha3512Digest: digest,
      timestamp: nowIso,
    };

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) => {
        if (w.address !== activeWallet.address) return w;
        let nextInfc = w.balance - quote.networkFeeInfc;
        let nextQnc = w.qncBalance;
        let nextInft = w.inftBalance;
        if (fromToken === 'INFC') nextInfc -= inputAmount;
        if (fromToken === 'QNC') nextQnc -= inputAmount;
        if (fromToken === 'INFT') nextInft -= inputAmount;
        if (toToken === 'INFC') nextInfc += quote.outputAmount;
        if (toToken === 'QNC') nextQnc += quote.outputAmount;
        if (toToken === 'INFT') nextInft += quote.outputAmount;
        return {
          ...w,
          balance: Number(nextInfc.toFixed(6)),
          qncBalance: Number(nextQnc.toFixed(6)),
          inftBalance: Number(nextInft.toFixed(6)),
        };
      }),
      swapHistory: [swapRecord, ...prev.swapHistory],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'DEX_SWAP',
          from: `${inputAmount} ${fromToken}`,
          to: `${quote.outputAmount} ${toToken}`,
          amount: fromToken === 'INFC' ? inputAmount : toToken === 'INFC' ? quote.outputAmount : inputAmount,
          fee: quote.networkFeeInfc,
          sha3512Digest: digest,
          pqcVerified: true,
          memo: `DEX Swap ${inputAmount} ${fromToken} → ${quote.outputAmount} ${toToken} (Slippage ${slippagePct}%)`,
        },
        ...prev.txs,
      ],
    }));

    const msg = `Swap berhasil: ${inputAmount.toLocaleString()} ${fromToken} → ${quote.outputAmount.toLocaleString()} ${toToken}`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: swapRecord };
  };

  const investLaunchpad = (
    projectId: string,
    amountInfc: number
  ): ActionResult<LaunchpadProject> => {
    const project = state.launchpadProjects.find((p) => p.id === projectId);
    const fee = 0.004;
    if (!project) {
      const msg = 'Project Launchpad tidak ditemukan.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!Number.isFinite(amountInfc) || amountInfc < project.minInvestInfc) {
      const msg = `Minimal investasi untuk ${project.name} adalah ${project.minInvestInfc} INFC.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.balance < amountInfc + fee) {
      const msg = 'Saldo INFC tidak mencukupi untuk investasi Launchpad.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`launchpad:${projectId}:${amountInfc}:${nowIso}`);
    const digest = hashPqcSha3512(`${txHash}:${projectId}:${amountInfc}`);
    const nextRaised = Number((project.raisedInfc + amountInfc).toFixed(2));
    const nextStatus: LaunchpadProject['status'] =
      nextRaised >= project.targetInfc ? 'FUNDED' : 'LIVE';
    const updatedProject: LaunchpadProject = {
      ...project,
      raisedInfc: nextRaised,
      investedByUser: Number((project.investedByUser + amountInfc).toFixed(2)),
      status: nextStatus,
    };

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance - (amountInfc + fee)).toFixed(6)) }
          : w
      ),
      launchpadProjects: prev.launchpadProjects.map((p) =>
        p.id === projectId ? updatedProject : p
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'LAUNCHPAD_INVEST',
          from: activeWallet.address,
          to: `launchpad://${project.ticker}`,
          amount: amountInfc,
          fee,
          sha3512Digest: digest,
          pqcVerified: true,
          memo: `Invest ${amountInfc.toLocaleString()} INFC ke ${project.name} (${project.ticker})`,
        },
        ...prev.txs,
      ],
    }));

    const msg = `Investasi ${amountInfc.toLocaleString()} INFC di ${project.name} berhasil!`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: updatedProject };
  };

  const runAnomalyScan = (simulateSpike = false): AnomalyLog => {
    const txHash = deriveTxHash(`scan:${Date.now()}:${simulateSpike ? 'spike' : 'normal'}`);
    const log = detectAnomalyAi({
      txHash,
      amount: simulateSpike ? 7_500_000 : 12_400,
      fee: simulateSpike ? 0.0001 : 0.005,
      txPerMinute: simulateSpike ? 56 : 5,
    });
    setState((prev) => ({ ...prev, anomalyLogs: [log, ...prev.anomalyLogs] }));
    pushToast(
      log.severity === 'NOMINAL' ? 'success' : 'error',
      `Scan AI selesai: Skor ${log.score}/100 (${log.severity})`
    );
    return log;
  };

  const exportStateJson = () => JSON.stringify(state, null, 2);

  const importStateJson = (jsonText: string): ActionResult => {
    try {
      const parsed = JSON.parse(jsonText) as InfinityChainState;
      if (!parsed || parsed.chainId !== 'infinity-chain-1' || !Array.isArray(parsed.validators)) {
        const msg = 'Format JSON INFINITY CHAIN tidak valid.';
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
      setState(parsed);
      const msg = 'State INFINITY CHAIN berhasil diimpor.';
      pushToast('success', msg);
      return { ok: true, message: msg };
    } catch {
      const msg = 'Gagal mem-parsing file JSON.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
  };

  const resetChain = () => {
    const fresh = createInitialChainState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY_CHAIN, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast('success', 'INFINITY CHAIN direset ke state Genesis awal.');
  };

  return (
    <ChainContext.Provider
      value={{
        state,
        hydrated,
        activeWallet,
        toasts,
        dismissToast,
        setActiveWallet,
        renameActiveWallet,
        setTheme,
        advanceBlock,
        mintFaucet,
        burnInfc,
        transferInfc,
        delegateInfc,
        undelegateInfc,
        completeUnbonding,
        claimAllRewards,
        slashValidatorOffline,
        unjailValidator,
        createProposal,
        voteProposal,
        bridgeInfc,
        mintNft,
        transferNft,
        listNftForSale,
        buyNft,
        deployDApp,
        toggleDAppStatus,
        connectWalletProvider,
        executeDexSwap,
        investLaunchpad,
        runAnomalyScan,
        exportStateJson,
        importStateJson,
        resetChain,
      }}
    >
      {children}
    </ChainContext.Provider>
  );
}

export function useDevnet(): ChainContextValue {
  const ctx = useContext(ChainContext);
  if (!ctx) throw new Error('useDevnet must be used inside DevnetProvider');
  return ctx;
}
