'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  type AnomalyLog,
  type AppTheme,
  type BridgeChain,
  type BridgeTransfer,
  type DeployedDApp,
  type GovProposal,
  type InfinityNetProjectState,
  type InfinityNft,
  type NftRarity,
  type TxRecord,
  type WalletAccount,
  MAX_SUPPLY,
  STORAGE_KEY_V2,
  createInitialV2State,
  deriveTxHash,
  detectAnomalyAi,
  hashPqcSha3512,
  predictFeeAi,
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

interface DevnetContextValue {
  state: InfinityNetProjectState;
  hydrated: boolean;
  activeWallet: WalletAccount;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (kind: 'success' | 'error', message: string) => void;
  setActiveWallet: (address: string) => void;
  renameActiveWallet: (newLabel: string) => void;
  setTheme: (theme: AppTheme) => void;
  advanceBlock: (silent?: boolean) => void;
  mintFaucet: (amount?: number) => ActionResult;
  burnInft: (amount: number) => ActionResult;
  transferInft: (toAddress: string, amount: number, memo: string) => ActionResult<TxRecord>;
  stakeInft: (validatorAddr: string, amount: number) => ActionResult;
  unstakeInft: (validatorAddr: string, amount: number) => ActionResult;
  completeUnbonding: (unbondId: string) => ActionResult;
  claimAllRewards: () => ActionResult<number>;
  createProposal: (title: string, description: string) => ActionResult<GovProposal>;
  voteProposal: (proposalId: number, option: 'yes' | 'no' | 'abstain') => ActionResult;
  bridgeInft: (targetChain: BridgeChain, amount: number) => ActionResult<BridgeTransfer>;
  mintNft: (name: string, emoji: string, rarity: NftRarity) => ActionResult<InfinityNft>;
  transferNft: (tokenId: string, toAddress: string) => ActionResult;
  listNftForSale: (tokenId: string, priceInft: number) => ActionResult;
  buyNft: (tokenId: string) => ActionResult;
  deployDApp: (input: {
    name: string;
    category: string;
    description: string;
    modules: string[];
  }) => ActionResult<DeployedDApp>;
  toggleDAppStatus: (dappId: string) => void;
  runAnomalyScan: (simulateSpike?: boolean) => AnomalyLog;
  exportStateJson: () => string;
  importStateJson: (jsonText: string) => ActionResult;
  resetDevnet: () => void;
}

const DevnetContext = createContext<DevnetContextValue | null>(null);

export function DevnetProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<InfinityNetProjectState>(() => createInitialV2State());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (kind: 'success' | 'error', message: string) => {
      const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
      setTimeout(() => {
        dismissToast(id);
      }, 4000);
    },
    [dismissToast]
  );

  // Hydrate from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_V2);
      if (raw) {
        const parsed = JSON.parse(raw) as InfinityNetProjectState;
        if (parsed && typeof parsed.blockHeight === 'number' && Array.isArray(parsed.wallets)) {
          setState(parsed);
        }
      }
    } catch {
      // Fallback ke initial state
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
    } catch {
      // Abaikan jika kuota penuh
    }
  }, [state, hydrated]);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-midnight');
    if (state.theme === 'obsidian') {
      root.classList.add('dark');
    } else if (state.theme === 'midnight') {
      root.classList.add('dark', 'theme-midnight');
    }
  }, [state.theme]);

  const advanceBlock = useCallback(
    (silent = true) => {
      setState((prev) => {
        const nextHeight = prev.blockHeight + 1;
        const nextTps = Math.max(
          1850,
          Math.min(3400, Math.round(prev.tps + (Math.random() - 0.48) * 140))
        );
        const nextBlockTime = Math.max(
          640,
          Math.min(1080, Math.round(780 + (Math.random() - 0.5) * 90))
        );
        const nowIso = new Date().toISOString();
        const proposer =
          prev.validators[nextHeight % prev.validators.length]?.moniker ?? 'KOSASIH Genesis';

        const newBlock = {
          height: nextHeight,
          hash: deriveTxHash(`block:${nextHeight}:${nowIso}`),
          proposer,
          txCount: Math.floor(Math.random() * 4) + 1,
          tps: nextTps,
          blockTimeMs: nextBlockTime,
          gasUtilizationPct: Math.round(38 + Math.random() * 44),
          sha3512Root: hashPqcSha3512(`block-root:${nextHeight}:${nowIso}`),
          timestamp: nowIso,
        };

        return {
          ...prev,
          blockHeight: nextHeight,
          tps: nextTps,
          blockTimeMs: nextBlockTime,
          blocks: [newBlock, ...prev.blocks.slice(0, 24)],
        };
      });
      if (!silent) {
        pushToast('success', 'Blok baru berhasil diproduksi pada devnet.');
      }
    },
    [pushToast]
  );

  // Live auto-increment block every 3 seconds
  useEffect(() => {
    if (!hydrated) return;
    const blockTimer = setInterval(() => {
      advanceBlock(true);
    }, 3000);
    return () => clearInterval(blockTimer);
  }, [hydrated, advanceBlock]);

  // Live staking reward accrual every 1 second (12.5% APY accelerated for devnet visibility)
  useEffect(() => {
    if (!hydrated) return;
    const rewardTimer = setInterval(() => {
      setState((prev) => {
        const hasStake = prev.validators.some((v) => v.stakedByUser > 0);
        if (!hasStake) return prev;
        return {
          ...prev,
          validators: prev.validators.map((v) => {
            if (v.stakedByUser <= 0) return v;
            // Devnet simulation multiplier (1000x real-time APY so users observe live ticking)
            const perSecond = (v.stakedByUser * (v.apy / 100) * 1000) / 31_536_000;
            return {
              ...v,
              pendingReward: Number((v.pendingReward + Math.max(0.002, perSecond)).toFixed(4)),
            };
          }),
        };
      });
    }, 1000);
    return () => clearInterval(rewardTimer);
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
    pushToast('success', `Tema antarmuka diubah ke ${theme}.`);
  };

  const mintFaucet = (amount = 10_000): ActionResult => {
    if (amount <= 0) {
      pushToast('error', 'Jumlah mint harus > 0 INFT.');
      return { ok: false, message: 'Jumlah mint harus > 0 INFT.' };
    }
    if (state.circulatingSupply + amount > MAX_SUPPLY) {
      const msg = 'Melebihi total supply cap 1,000,000,000 INFT.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`mint:${nextHeight}:${activeWallet.address}:${amount}:${nowIso}`);
    const digest = hashPqcSha3512(`${txHash}:${activeWallet.address}:${amount}`);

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
          from: 'x/infinity:faucet',
          to: activeWallet.address,
          amount,
          fee: 0,
          sha3512Digest: digest,
          pqcVerified: true,
          memo: 'Faucet Mint x/infinity',
        },
        ...prev.txs,
      ],
    }));

    const msg = `Berhasil mint ${amount.toLocaleString()} INFT ke ${activeWallet.label}.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const burnInft = (amount: number): ActionResult => {
    if (!Number.isFinite(amount) || amount <= 0) {
      const msg = 'Jumlah burn harus lebih besar dari 0 INFT.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.balance < amount) {
      const msg = 'Saldo wallet tidak mencukupi untuk burn.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`burn:${nextHeight}:${activeWallet.address}:${amount}:${nowIso}`);
    const digest = hashPqcSha3512(`${txHash}:BURN:${amount}`);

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
          to: 'x/infinity:burn_sink',
          amount,
          fee: 0.002,
          sha3512Digest: digest,
          pqcVerified: true,
          memo: 'Burn INFT x/infinity',
        },
        ...prev.txs,
      ],
    }));

    const msg = `Berhasil burn ${amount.toLocaleString()} INFT secara permanen (simulasi).`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const transferInft = (
    toAddress: string,
    amount: number,
    memo: string
  ): ActionResult<TxRecord> => {
    const cleanTo = toAddress.trim();
    if (!cleanTo) {
      const msg = 'Alamat penerima wajib diisi.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (cleanTo === activeWallet.address) {
      const msg = 'Alamat penerima tidak boleh sama dengan pengirim.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      const msg = 'Jumlah transfer harus > 0 INFT.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const feeInfo = predictFeeAi(260 + memo.length, state.tps);
    const totalDebit = Number((amount + feeInfo.predictedFee).toFixed(6));

    if (activeWallet.balance < totalDebit) {
      const msg = `Saldo tidak mencukupi. Dibutuhkan ${totalDebit.toFixed(6)} INFT (termasuk fee ${feeInfo.predictedFee} INFT).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(
      `tx:${nextHeight}:${activeWallet.address}:${cleanTo}:${amount}:${nowIso}`
    );
    const digest = hashPqcSha3512(
      `${txHash}:${activeWallet.address}:${cleanTo}:${amount}:${feeInfo.predictedFee}:${memo}`
    );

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
      memo: memo.trim() || 'Transfer INFT Devnet',
    };

    const anomaly = detectAnomalyAi({
      txHash,
      amount,
      fee: feeInfo.predictedFee,
      txPerMinute: amount >= 1_000_000 ? 45 : 4,
    });

    const newBlock = {
      height: nextHeight,
      hash: deriveTxHash(`block:${nextHeight}:${nowIso}`),
      proposer: 'KOSASIH Genesis',
      txCount: 1,
      tps: state.tps + 18,
      blockTimeMs: state.blockTimeMs,
      gasUtilizationPct: Math.min(95, 54),
      sha3512Root: hashPqcSha3512(`block-root:${nextHeight}:${txHash}`),
      timestamp: nowIso,
    };

    setState((prev) => {
      const exists = prev.wallets.some((w) => w.address === cleanTo);
      const updatedWallets = prev.wallets.map((w) => {
        if (w.address === activeWallet.address) {
          return { ...w, balance: Number((w.balance - totalDebit).toFixed(6)) };
        }
        if (w.address === cleanTo) {
          return { ...w, balance: Number((w.balance + amount).toFixed(6)) };
        }
        return w;
      });
      if (!exists) {
        updatedWallets.push({
          address: cleanTo,
          label: `Wallet (${cleanTo.slice(0, 12)}...)`,
          role: 'Custom Recipient',
          balance: Number(amount.toFixed(6)),
        });
      }
      return {
        ...prev,
        blockHeight: nextHeight,
        tps: newBlock.tps,
        wallets: updatedWallets,
        blocks: [newBlock, ...prev.blocks.slice(0, 24)],
        txs: [txRecord, ...prev.txs],
        anomalyLogs: [anomaly, ...prev.anomalyLogs],
      };
    });

    const msg = `Transfer ${amount.toLocaleString()} INFT berhasil dicatat di Block #${nextHeight}.`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: txRecord };
  };

  const stakeInft = (validatorAddr: string, amount: number): ActionResult => {
    if (!Number.isFinite(amount) || amount <= 0) {
      const msg = 'Jumlah stake harus > 0 INFT.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.balance < amount) {
      const msg = 'Saldo wallet aktif tidak cukup untuk stake.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`stake:${nextHeight}:${validatorAddr}:${amount}:${nowIso}`);
    const digest = hashPqcSha3512(`${txHash}:${activeWallet.address}:${validatorAddr}`);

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
          type: 'STAKE',
          from: activeWallet.address,
          to: validatorAddr,
          amount,
          fee: 0.004,
          sha3512Digest: digest,
          pqcVerified: true,
          memo: 'Delegasi staking x/staking (APY 12.5%)',
        },
        ...prev.txs,
      ],
    }));

    const msg = `Berhasil stake ${amount.toLocaleString()} INFT.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const unstakeInft = (validatorAddr: string, amount: number): ActionResult => {
    const val = state.validators.find((v) => v.operatorAddress === validatorAddr);
    if (!val || !Number.isFinite(amount) || amount <= 0 || amount > val.stakedByUser) {
      const msg = 'Jumlah unstake melebihi saldo yang sedang di-stake.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`unstake:${nextHeight}:${validatorAddr}:${amount}:${nowIso}`);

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
          unbondingDays: 7,
          remainingLabel: '7 hari (simulasi unbonding)',
          unlockAtMs: Date.now() + 7 * 86_400_000,
          createdAt: nowIso,
        },
        ...prev.unbondingQueue,
      ],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'UNSTAKE',
          from: validatorAddr,
          to: activeWallet.address,
          amount,
          fee: 0.004,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: 'Permintaan unbonding 7 hari (simulasi)',
        },
        ...prev.txs,
      ],
    }));

    const msg = `Unstake ${amount.toLocaleString()} INFT masuk antrean unbonding 7 hari simulasi.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const completeUnbonding = (unbondId: string): ActionResult => {
    const entry = state.unbondingQueue.find((u) => u.id === unbondId);
    if (!entry) {
      return { ok: false, message: 'Entri unbonding tidak ditemukan.' };
    }
    setState((prev) => ({
      ...prev,
      unbondingQueue: prev.unbondingQueue.filter((u) => u.id !== unbondId),
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance + entry.amount).toFixed(4)) }
          : w
      ),
    }));
    const msg = `Unbonding ${entry.amount.toLocaleString()} INFT selesai dicairkan ke wallet aktif.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const claimAllRewards = (): ActionResult<number> => {
    const total = Number(state.validators.reduce((s, v) => s + v.pendingReward, 0).toFixed(4));
    if (total <= 0) {
      const msg = 'Belum ada reward staking untuk diklaim.';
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
          memo: 'Claim reward staking APY 12.5%',
        },
        ...prev.txs,
      ],
    }));

    const msg = `Reward ${total.toLocaleString()} INFT berhasil diklaim.`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: total };
  };

  const createProposal = (title: string, description: string): ActionResult<GovProposal> => {
    if (!title.trim() || !description.trim()) {
      const msg = 'Judul dan deskripsi proposal wajib diisi.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const propId =
      state.governance.reduce((maxId, p) => Math.max(maxId, p.id), 0) + 1;

    const proposal: GovProposal = {
      id: propId,
      title: title.trim(),
      description: description.trim(),
      proposer: activeWallet.address,
      yesVotes: 0,
      noVotes: 0,
      abstainVotes: 0,
      quorumRequired: 12_000,
      status: 'VOTING_PERIOD',
      createdAt: nowIso,
    };

    const txHash = deriveTxHash(`gov-prop:${propId}:${nowIso}`);

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      governance: [proposal, ...prev.governance],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'GOV_PROPOSAL',
          from: activeWallet.address,
          to: `x/governance:#${propId}`,
          amount: 0,
          fee: 0.008,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Proposal #${propId}: ${proposal.title}`,
        },
        ...prev.txs,
      ],
    }));

    const msg = `Proposal #${propId} berhasil diajukan.`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: proposal };
  };

  const voteProposal = (proposalId: number, option: 'yes' | 'no' | 'abstain'): ActionResult => {
    const target = state.governance.find((p) => p.id === proposalId);
    if (!target) {
      return { ok: false, message: 'Proposal tidak ditemukan.' };
    }
    if (target.status !== 'VOTING_PERIOD') {
      const msg = `Proposal #${proposalId} sudah berstatus ${target.status}.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const stakedPower = state.validators.reduce((s, v) => s + v.stakedByUser, 0);
    const voteWeight = Math.max(2_500, Math.round(stakedPower + activeWallet.balance * 0.02));
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`gov-vote:${proposalId}:${option}:${nowIso}`);

    const nextYes = target.yesVotes + (option === 'yes' ? voteWeight : 0);
    const nextNo = target.noVotes + (option === 'no' ? voteWeight : 0);
    const nextAbstain = target.abstainVotes + (option === 'abstain' ? voteWeight : 0);
    const totalAfterVote = nextYes + nextNo + nextAbstain;
    const finalStatus: GovProposal['status'] =
      totalAfterVote >= target.quorumRequired
        ? nextYes > nextNo
          ? 'EXECUTED'
          : 'REJECTED'
        : 'VOTING_PERIOD';

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      governance: prev.governance.map((p) => {
        if (p.id !== proposalId) return p;
        return {
          ...p,
          yesVotes: nextYes,
          noVotes: nextNo,
          abstainVotes: nextAbstain,
          status: finalStatus,
        };
      }),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'GOV_VOTE',
          from: activeWallet.address,
          to: `x/governance:#${proposalId}`,
          amount: voteWeight,
          fee: 0.003,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Vote ${option.toUpperCase()} (${voteWeight.toLocaleString()} power)`,
        },
        ...prev.txs,
      ],
    }));

    const msg =
      finalStatus === 'EXECUTED'
        ? `Vote ${option.toUpperCase()} tercatat! Quorum tercapai & Proposal #${proposalId} dieksekusi otomatis.`
        : `Vote ${option.toUpperCase()} (${voteWeight.toLocaleString()} suara) tercatat untuk Proposal #${proposalId}.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const bridgeInft = (
    targetChain: BridgeChain,
    amount: number
  ): ActionResult<BridgeTransfer> => {
    if (!Number.isFinite(amount) || amount <= 0) {
      const msg = 'Jumlah bridge harus > 0 INFT.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const fee = 0.25;
    if (activeWallet.balance < amount + fee) {
      const msg = 'Saldo wallet tidak mencukupi untuk bridge IBC + fee 0.25 INFT.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const packetId = `ibc-${String(state.bridge.length + 1).padStart(4, '0')}`;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`ibc:${packetId}:${targetChain}:${amount}:${nowIso}`);
    const digest = hashPqcSha3512(`${packetId}:${activeWallet.address}:${targetChain}:${amount}`);

    const packet: BridgeTransfer = {
      packetId,
      sender: activeWallet.address,
      targetChain,
      amount,
      fee,
      estimatedSeconds: targetChain === 'QuantumNet' ? 4 : targetChain === 'Cosmos Hub' ? 6 : 8,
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
          memo: `Bridge IBC ke ${targetChain} (${packetId})`,
        },
        ...prev.txs,
      ],
    }));

    // Simulasi relayer progress Pending -> Relaying -> Success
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
      pushToast('success', `Paket IBC ${packetId} ke ${targetChain} berstatus Success!`);
    }, 2800);

    pushToast('success', `Bridge ${amount.toLocaleString()} INFT ke ${targetChain} dimulai (${packetId}).`);
    return { ok: true, message: `Bridge ${packetId} dimulai.`, data: packet };
  };

  const mintNft = (
    name: string,
    emoji: string,
    rarity: NftRarity
  ): ActionResult<InfinityNft> => {
    if (!name.trim()) {
      const msg = 'Nama NFT wajib diisi.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const mintCost = 25;
    if (activeWallet.balance < mintCost) {
      const msg = 'Saldo tidak cukup (biaya mint NFT simulasi 25 INFT).';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const tokenId = `INFT-NFT-${String(state.nft.length + 1).padStart(3, '0')}`;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`nft-mint:${tokenId}:${name}:${nowIso}`);
    const digest = hashPqcSha3512(`${tokenId}:${name}:${rarity}:${activeWallet.address}`);

    const nftItem: InfinityNft = {
      tokenId,
      name: name.trim(),
      emoji: emoji || '💠',
      rarity,
      owner: activeWallet.address,
      forSale: false,
      priceInft: rarity === 'Mythic' ? 2000 : rarity === 'Epic' ? 1000 : rarity === 'Rare' ? 400 : 150,
      sha3512Digest: digest,
      mintedAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance - mintCost).toFixed(4)) }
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
          amount: mintCost,
          fee: 0.005,
          sha3512Digest: digest,
          pqcVerified: true,
          memo: `Mint NFT ${nftItem.name} (${rarity})`,
        },
        ...prev.txs,
      ],
    }));

    const msg = `NFT ${nftItem.name} (${tokenId}) berhasil dicetak!`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: nftItem };
  };

  const transferNft = (tokenId: string, toAddress: string): ActionResult => {
    const cleanTo = toAddress.trim();
    const item = state.nft.find((n) => n.tokenId === tokenId);
    if (!item || item.owner !== activeWallet.address) {
      const msg = 'Anda bukan pemilik NFT ini.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!cleanTo || cleanTo === activeWallet.address) {
      const msg = 'Alamat tujuan tidak valid.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`nft-transfer:${tokenId}:${cleanTo}:${nowIso}`);

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      nft: prev.nft.map((n) =>
        n.tokenId === tokenId ? { ...n, owner: cleanTo, forSale: false } : n
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'NFT_TRANSFER',
          from: activeWallet.address,
          to: cleanTo,
          amount: 0,
          fee: 0.003,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Transfer NFT ${tokenId}`,
        },
        ...prev.txs,
      ],
    }));

    const msg = `NFT ${tokenId} ditransfer ke ${cleanTo.slice(0, 18)}...`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const listNftForSale = (tokenId: string, priceInft: number): ActionResult => {
    const item = state.nft.find((n) => n.tokenId === tokenId);
    if (!item || item.owner !== activeWallet.address) {
      const msg = 'Hanya pemilik yang dapat menjual NFT ini.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!Number.isFinite(priceInft) || priceInft <= 0) {
      const msg = 'Harga jual harus > 0 INFT.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    setState((prev) => ({
      ...prev,
      nft: prev.nft.map((n) =>
        n.tokenId === tokenId ? { ...n, forSale: true, priceInft } : n
      ),
    }));
    const msg = `NFT ${item.name} dipasang di Marketplace seharga ${priceInft.toLocaleString()} INFT.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const buyNft = (tokenId: string): ActionResult => {
    const item = state.nft.find((n) => n.tokenId === tokenId);
    if (!item || !item.forSale) {
      return { ok: false, message: 'NFT tidak tersedia untuk dibeli.' };
    }
    if (item.owner === activeWallet.address) {
      const msg = 'Anda sudah memiliki NFT ini.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.balance < item.priceInft) {
      const msg = `Saldo INFT tidak cukup (${activeWallet.balance.toLocaleString()} < ${item.priceInft.toLocaleString()} INFT).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`nft-buy:${tokenId}:${activeWallet.address}:${nowIso}`);
    const seller = item.owner;

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) => {
        if (w.address === activeWallet.address) {
          return { ...w, balance: Number((w.balance - item.priceInft).toFixed(4)) };
        }
        if (w.address === seller) {
          return { ...w, balance: Number((w.balance + item.priceInft).toFixed(4)) };
        }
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
          amount: item.priceInft,
          fee: 0.005,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Beli NFT ${item.name} (${tokenId})`,
        },
        ...prev.txs,
      ],
    }));

    const msg = `Berhasil membeli ${item.name} seharga ${item.priceInft.toLocaleString()} INFT!`;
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
    const id = `dapp-${String(state.dapps.length + 1).padStart(3, '0')}`;
    const checksum = hashPqcSha3512(`${id}:${input.name}:${nextHeight}:${input.modules.join(',')}`);
    const txHash = deriveTxHash(`deploy:${id}:${nowIso}`);

    const dapp: DeployedDApp = {
      id,
      name: input.name.trim(),
      category: input.category,
      description: input.description.trim() || 'Smart contract / dApp simulasi pada Infinity Net v2.0.',
      modules: input.modules.length > 0 ? input.modules : ['x/infinity'],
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
          memo: `Deploy dApp: ${dapp.name}`,
        },
        ...prev.txs,
      ],
    }));

    const msg = `dApp "${dapp.name}" berstatus Running di Block #${nextHeight}.`;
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

  const runAnomalyScan = (simulateSpike = false): AnomalyLog => {
    const txHash = deriveTxHash(`scan:${Date.now()}:${simulateSpike ? 'spike' : 'normal'}`);
    const log = detectAnomalyAi({
      txHash,
      amount: simulateSpike ? 7_500_000 : 12_400,
      fee: simulateSpike ? 0.0001 : 0.0055,
      txPerMinute: simulateSpike ? 56 : 5,
    });
    setState((prev) => ({
      ...prev,
      anomalyLogs: [log, ...prev.anomalyLogs],
    }));
    pushToast(
      log.severity === 'NOMINAL' ? 'success' : 'error',
      `AI Scan selesai: Skor Anomali ${log.score}/100 (${log.severity})`
    );
    return log;
  };

  const exportStateJson = (): string => JSON.stringify(state, null, 2);

  const importStateJson = (jsonText: string): ActionResult => {
    try {
      const parsed = JSON.parse(jsonText) as InfinityNetProjectState;
      if (!parsed || typeof parsed.blockHeight !== 'number' || !Array.isArray(parsed.wallets)) {
        const msg = 'Format JSON state Infinity Net tidak valid.';
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
      setState(parsed);
      const msg = 'State Infinity Net berhasil diimpor ke localStorage.';
      pushToast('success', msg);
      return { ok: true, message: msg };
    } catch {
      const msg = 'Gagal mem-parsing JSON. Periksa format file.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
  };

  const resetDevnet = () => {
    const fresh = createInitialV2State();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast('success', 'Devnet direset ke kondisi awal INFINITY NET v2.0.');
  };

  return (
    <DevnetContext.Provider
      value={{
        state,
        hydrated,
        activeWallet,
        toasts,
        dismissToast,
        pushToast,
        setActiveWallet,
        renameActiveWallet,
        setTheme,
        advanceBlock,
        mintFaucet,
        burnInft,
        transferInft,
        stakeInft,
        unstakeInft,
        completeUnbonding,
        claimAllRewards,
        createProposal,
        voteProposal,
        bridgeInft,
        mintNft,
        transferNft,
        listNftForSale,
        buyNft,
        deployDApp,
        toggleDAppStatus,
        runAnomalyScan,
        exportStateJson,
        importStateJson,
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
    throw new Error('useDevnet must be used within DevnetProvider');
  }
  return ctx;
}
