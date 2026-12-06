'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  type AnomalyLog,
  type AppLanguage,
  type AppTheme,
  type BridgeChain,
  type BridgeTransfer,
  type BurnRecord,
  type DeployedDApp,
  type DexToken,
  type GovProposal,
  type InfinityChainState,
  type InfinityNft,
  type LaunchpadProject,
  type MetaverseLand,
  type NftRarity,
  type SocialPost,
  type SwapRecord,
  type TradingBotState,
  type TradingBotTrade,
  type TxRecord,
  type ValidatorApplication,
  type WalletAccount,
  type WalletProviderName,
  MAX_SUPPLY,
  STORAGE_KEY_CHAIN,
  createDefaultAiBot,
  createDefaultGovernance,
  createDefaultLaunchpadProjects,
  createDefaultMetaverseGrid,
  createDefaultSocialPosts,
  createInitialCandles,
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
  setLanguage: (language: AppLanguage) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  profilePhoto: string | null;
  updateProfilePhoto: (photoDataUrl: string | null, silentToast?: boolean) => ActionResult;
  updateKosasihProfile: (name: string, bio: string, photoDataUrl?: string | null) => ActionResult;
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
  executeBridge: (fromEndpoint: string, toEndpoint: string, amount: number) => ActionResult<BridgeTransfer>;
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
  completeLaunchpadProject: (projectId: string) => ActionResult;
  claimLaunchpadTokens: (projectId: string) => ActionResult;
  mineGameClick: () => ActionResult;
  claimGameReward: () => ActionResult<number>;
  refillGameEnergy: () => void;
  createSocialPost: (content: string) => ActionResult<SocialPost>;
  toggleLikePost: (postId: string) => void;
  addCommentPost: (postId: string, text: string) => ActionResult;
  toggleFollowValidator: (validatorAddr: string) => void;
  runAnomalyScan: (simulateSpike?: boolean, count?: number) => AnomalyLog[];
  toggleBotRunning: () => void;
  updateBotConfig: (buyBelowUsd: number, sellAboveUsd: number, tradeSizeInfc: number) => void;
  executeBotAction: (forcedPriceUsd?: number) => ActionResult<TradingBotTrade>;
  claimMetaverseLand: (landId: string) => ActionResult<MetaverseLand>;
  joinAsValidator: (
    name: string,
    wallet: string,
    stakeAmount: number
  ) => ActionResult<ValidatorApplication>;
  exportStateJson: () => string;
  importStateJson: (jsonText: string) => ActionResult;
  resetChain: () => void;
}

const ChainContext = createContext<ChainContextValue | null>(null);

const BRIDGE_META: Record<string, { fee: number; eta: number }> = {
  'USDT (Tether)': { fee: 0.8, eta: 6 },
  'ETH (Ethereum)': { fee: 1.5, eta: 12 },
  Ethereum: { fee: 1.5, eta: 12 },
  Solana: { fee: 0.45, eta: 5 },
  Bitcoin: { fee: 2.2, eta: 18 },
  'BNB Chain': { fee: 0.35, eta: 6 },
  'Cosmos Hub': { fee: 0.25, eta: 6 },
  Osmosis: { fee: 0.25, eta: 8 },
  'INFINITY NET (infinity-devnet-2)': { fee: 0.15, eta: 4 },
};

const PROFILE_PHOTO_KEY = 'infc_profile_photo';

export function DevnetProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<InfinityChainState>(() => createInitialChainState());
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notificationsEnabledRef = React.useRef(state.notificationsEnabled);
  useEffect(() => {
    notificationsEnabledRef.current = state.notificationsEnabled;
  }, [state.notificationsEnabled]);

  const pushToast = useCallback(
    (kind: 'success' | 'error', message: string) => {
      if (!notificationsEnabledRef.current && kind === 'success') return;
      const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      setToasts((prev) => [...prev.slice(-3), { id, kind, message }]);
      setTimeout(() => dismissToast(id), 4000);
    },
    [dismissToast]
  );

  useEffect(() => {
    try {
      const savedPhoto = window.localStorage.getItem(PROFILE_PHOTO_KEY);
      if (savedPhoto && savedPhoto.startsWith('data:image/')) {
        setProfilePhoto(savedPhoto);
      }
      const raw = window.localStorage.getItem(STORAGE_KEY_CHAIN);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<InfinityChainState>;
        if (parsed && parsed.chainId === 'infinity-chain-1' && Array.isArray(parsed.validators)) {
          const fallback = createInitialChainState();
          const nowMs = Date.now();
          const hasV2Launchpad =
            Array.isArray(parsed.launchpadProjects) &&
            parsed.launchpadProjects.some((p) => p.id === 'lp-quantumai-01');
          const hasV2Gov =
            Array.isArray(parsed.governance) &&
            parsed.governance.some((g) => g.title.includes('Naikkan APY Staking jadi 20%'));
          const hasV3Gov =
            Array.isArray(parsed.governance) && parsed.governance.some((g) => g.id === 3);
          const defaultGov = createDefaultGovernance(nowMs);
          const prop3 = defaultGov.find((g) => g.id === 3);

          const mergedGov = !hasV2Gov
            ? [
                ...defaultGov,
                ...(parsed.governance ?? []).filter((g) => g.id > 3),
              ]
            : !hasV3Gov && prop3
            ? [...parsed.governance!, prop3]
            : parsed.governance!;

          setState({
            ...fallback,
            ...parsed,
            connectedProvider:
              parsed.connectedProvider === undefined
                ? fallback.connectedProvider
                : parsed.connectedProvider,
            wallets: (parsed.wallets ?? fallback.wallets).map((w) => {
              const { piBalance: _removedPi, ...rest } = w as WalletAccount & { piBalance?: number };
              void _removedPi;
              return {
                ...rest,
                cosmosAddress: w.cosmosAddress ?? deriveCosmosAddress(w.address),
                inftBalance: typeof w.inftBalance === 'number' ? w.inftBalance : 8_500,
                atomBalance: typeof w.atomBalance === 'number' ? w.atomBalance : 420,
                osmoBalance: typeof w.osmoBalance === 'number' ? w.osmoBalance : 1_850,
                usdtBalance: typeof w.usdtBalance === 'number' ? w.usdtBalance : 10_000,
                ethBalance: typeof w.ethBalance === 'number' ? w.ethBalance : 5.5,
                solBalance: typeof w.solBalance === 'number' ? w.solBalance : 14.5,
                btcBalance: typeof w.btcBalance === 'number' ? w.btcBalance : 0.125,
              };
            }),
            bridge: Array.isArray(parsed.bridge)
              ? parsed.bridge.filter(
                  (b) =>
                    !String(b.targetChain ?? '').includes('Pi') &&
                    !String(b.fromChain ?? '').includes('Pi') &&
                    String(b.asset ?? '') !== 'Pi'
                )
              : fallback.bridge,
            governance: mergedGov,
            launchpadProjects: hasV2Launchpad
              ? parsed.launchpadProjects!
              : createDefaultLaunchpadProjects(nowMs),
            swapHistory: Array.isArray(parsed.swapHistory)
              ? parsed.swapHistory
              : fallback.swapHistory,
            dexVolume24hInfc:
              typeof parsed.dexVolume24hInfc === 'number'
                ? parsed.dexVolume24hInfc
                : fallback.dexVolume24hInfc,
            dexCandles:
              Array.isArray(parsed.dexCandles) && parsed.dexCandles.length > 0
                ? parsed.dexCandles
                : createInitialCandles(nowMs),
            nftSalesCount:
              typeof parsed.nftSalesCount === 'number' ? parsed.nftSalesCount : fallback.nftSalesCount,
            nftVolumeInfc:
              typeof parsed.nftVolumeInfc === 'number' ? parsed.nftVolumeInfc : fallback.nftVolumeInfc,
            activeUsersCount:
              typeof parsed.activeUsersCount === 'number'
                ? parsed.activeUsersCount
                : fallback.activeUsersCount,
            game: parsed.game ?? fallback.game,
            socialPosts:
              Array.isArray(parsed.socialPosts) && parsed.socialPosts.length > 0
                ? parsed.socialPosts
                : createDefaultSocialPosts(nowMs),
            followedValidators: Array.isArray(parsed.followedValidators)
              ? parsed.followedValidators
              : fallback.followedValidators,
            aiBot: parsed.aiBot ?? createDefaultAiBot(nowMs),
            metaverseLands:
              Array.isArray(parsed.metaverseLands) && parsed.metaverseLands.length === 25
                ? parsed.metaverseLands
                : createDefaultMetaverseGrid(nowMs),
            burnHistory: Array.isArray(parsed.burnHistory) ? parsed.burnHistory : [],
            language: parsed.language === 'en' ? 'en' : 'id',
            notificationsEnabled:
              typeof parsed.notificationsEnabled === 'boolean'
                ? parsed.notificationsEnabled
                : true,
            kosasihProfile: parsed.kosasihProfile
              ? { ...fallback.kosasihProfile, ...parsed.kosasihProfile }
              : fallback.kosasihProfile,
            mainnetGenesisTargetMs:
              typeof parsed.mainnetGenesisTargetMs === 'number' &&
              parsed.mainnetGenesisTargetMs > 0
                ? parsed.mainnetGenesisTargetMs
                : fallback.mainnetGenesisTargetMs,
            validatorApplications: Array.isArray(parsed.validatorApplications)
              ? parsed.validatorApplications
              : [],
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

        // Update 3-second candlestick price tick oscillating smoothly around $1.320 - $1.375
        const lastCandle = prev.dexCandles[prev.dexCandles.length - 1] ?? {
          timeLabel: '00:00:00',
          open: 1.345,
          high: 1.351,
          low: 1.338,
          close: 1.342,
        };
        const open = lastCandle.close;
        const pull = (1.345 - open) * 0.18;
        const step = pull + (Math.random() - 0.5) * 0.022;
        const close = Number(Math.max(1.318, Math.min(1.378, open + step)).toFixed(4));
        const high = Number((Math.max(open, close) + Math.random() * 0.008).toFixed(4));
        const low = Number((Math.min(open, close) - Math.random() * 0.007).toFixed(4));
        const nextCandle = {
          timeLabel: new Date().toLocaleTimeString('id-ID', { hour12: false }),
          open,
          high,
          low,
          close,
        };

        // Check AI Trading Bot auto-trigger if running
        let nextAiBot: TradingBotState = prev.aiBot;
        let extraTxs: TxRecord[] = [];
        if (prev.aiBot?.running) {
          const bot = prev.aiBot;
          const size = bot.tradeSizeInfc;
          if (close <= bot.buyBelowUsd && bot.usdtReserve >= size * close) {
            const totalUsd = Number((size * close).toFixed(2));
            const nextHoldings = Number((bot.botInfcHoldings + size).toFixed(2));
            const nextAvg =
              nextHoldings > 0
                ? Number(((bot.botInfcHoldings * bot.avgEntryUsd + totalUsd) / nextHoldings).toFixed(4))
                : close;
            const txHash = deriveTxHash(`aibot-buy:${nextHeight}:${close}:${nowIso}`);
            const trade: TradingBotTrade = {
              id: `bot-${Date.now()}-${Math.floor(Math.random() * 999)}`,
              txHash,
              side: 'AUTO_BUY',
              priceUsd: close,
              amountInfc: size,
              totalUsd,
              pnlUsd: 0,
              reason: `Harga turun <= $${bot.buyBelowUsd.toFixed(3)} ($${close.toFixed(3)})`,
              timestamp: nowIso,
            };
            nextAiBot = {
              ...bot,
              usdtReserve: Number((bot.usdtReserve - totalUsd).toFixed(2)),
              botInfcHoldings: nextHoldings,
              avgEntryUsd: nextAvg,
              history: [trade, ...bot.history].slice(0, 40),
            };
            extraTxs = [
              {
                txHash,
                blockNumber: nextHeight,
                timestamp: nowIso,
                type: 'AI_BOT_BUY',
                from: 'x/ai:trading_bot',
                to: prev.activeWalletAddress,
                amount: size,
                fee: 0.0025,
                sha3512Digest: hashPqcSha3512(txHash),
                pqcVerified: true,
                memo: `AI Bot Auto-Buy ${size} INFC @ $${close.toFixed(3)}`,
              },
            ];
          } else if (close >= bot.sellAboveUsd && bot.botInfcHoldings >= size) {
            const totalUsd = Number((size * close).toFixed(2));
            const pnlUsd = Number(((close - bot.avgEntryUsd) * size).toFixed(2));
            const txHash = deriveTxHash(`aibot-sell:${nextHeight}:${close}:${nowIso}`);
            const trade: TradingBotTrade = {
              id: `bot-${Date.now()}-${Math.floor(Math.random() * 999)}`,
              txHash,
              side: 'AUTO_SELL',
              priceUsd: close,
              amountInfc: size,
              totalUsd,
              pnlUsd,
              reason: `Harga naik >= $${bot.sellAboveUsd.toFixed(3)} ($${close.toFixed(3)})`,
              timestamp: nowIso,
            };
            nextAiBot = {
              ...bot,
              usdtReserve: Number((bot.usdtReserve + totalUsd).toFixed(2)),
              botInfcHoldings: Number((bot.botInfcHoldings - size).toFixed(2)),
              realizedPnlUsd: Number((bot.realizedPnlUsd + pnlUsd).toFixed(2)),
              history: [trade, ...bot.history].slice(0, 40),
            };
            extraTxs = [
              {
                txHash,
                blockNumber: nextHeight,
                timestamp: nowIso,
                type: 'AI_BOT_SELL',
                from: prev.activeWalletAddress,
                to: 'x/ai:trading_bot',
                amount: size,
                fee: 0.0025,
                sha3512Digest: hashPqcSha3512(txHash),
                pqcVerified: true,
                memo: `AI Bot Auto-Sell ${size} INFC @ $${close.toFixed(3)} (PnL $${pnlUsd.toFixed(2)})`,
              },
            ];
          }
        }

        return {
          ...prev,
          blockHeight: nextHeight,
          tps: nextTps,
          finalityMs,
          activeUsersCount: prev.activeUsersCount + (Math.random() > 0.65 ? 1 : 0),
          blocks: [newBlock, ...prev.blocks.slice(0, 24)],
          dexCandles: [...prev.dexCandles.slice(-17), nextCandle],
          aiBot: nextAiBot,
          txs: extraTxs.length > 0 ? [...extraTxs, ...prev.txs] : prev.txs,
        };
      });
      if (!silent) {
        pushToast('success', 'Block baru committed di infinity-chain-1 (Finality < 1s).');
      }
    },
    [pushToast]
  );

  // Auto-block & candlestick update every 3 seconds
  useEffect(() => {
    if (!hydrated) return;
    const timer = setInterval(() => advanceBlock(true), 3000);
    return () => clearInterval(timer);
  }, [hydrated, advanceBlock]);

  // Live 15% APY reward accrual every 1 second + energy regen every 2 ticks
  useEffect(() => {
    if (!hydrated) return;
    let tick = 0;
    const timer = setInterval(() => {
      tick += 1;
      setState((prev) => {
        const hasBondedStake = prev.validators.some(
          (v) => v.stakedByUser > 0 && v.status === 'BONDED'
        );
        const shouldRegenEnergy = tick % 2 === 0 && prev.game.energy < prev.game.maxEnergy;
        if (!hasBondedStake && !shouldRegenEnergy) return prev;
        return {
          ...prev,
          validators: hasBondedStake
            ? prev.validators.map((v) => {
                if (v.stakedByUser <= 0 || v.status !== 'BONDED') return v;
                const perSecond = (v.stakedByUser * (v.apy / 100) * 1000) / 31_536_000;
                return {
                  ...v,
                  pendingReward: Number((v.pendingReward + Math.max(0.0025, perSecond)).toFixed(4)),
                };
              })
            : prev.validators,
          game: shouldRegenEnergy
            ? { ...prev.game, energy: Math.min(prev.game.maxEnergy, prev.game.energy + 2) }
            : prev.game,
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

  const setLanguage = (language: AppLanguage) => {
    setState((prev) => ({ ...prev, language }));
    pushToast('success', language === 'id' ? 'Bahasa diubah ke Indonesia (ID).' : 'Language switched to English (EN).');
  };

  const setNotificationsEnabled = (enabled: boolean) => {
    notificationsEnabledRef.current = enabled;
    setState((prev) => ({ ...prev, notificationsEnabled: enabled }));
    const id = `toast-${Date.now()}`;
    setToasts((prev) => [
      ...prev.slice(-3),
      {
        id,
        kind: 'success',
        message: enabled ? 'Notifikasi toast diaktifkan.' : 'Notifikasi toast dinonaktifkan.',
      },
    ]);
    setTimeout(() => dismissToast(id), 3500);
  };

  const updateProfilePhoto = (photoDataUrl: string | null, silentToast = false): ActionResult => {
    try {
      if (photoDataUrl) {
        window.localStorage.setItem(PROFILE_PHOTO_KEY, photoDataUrl);
      } else {
        window.localStorage.removeItem(PROFILE_PHOTO_KEY);
      }
      setProfilePhoto(photoDataUrl);
      const msg = 'Foto Profil Berhasil Diupdate!';
      if (!silentToast) pushToast('success', msg);
      return { ok: true, message: msg };
    } catch {
      const msg = 'Gagal menyimpan foto ke localStorage (ukuran file terlalu besar).';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
  };

  const updateKosasihProfile = (
    name: string,
    bio: string,
    photoDataUrl?: string | null
  ): ActionResult => {
    const cleanName = name.trim();
    const cleanBio = bio.trim();
    if (!cleanName) {
      const msg = 'Nama profil tidak boleh kosong.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (photoDataUrl !== undefined) {
      const photoRes = updateProfilePhoto(photoDataUrl, true);
      if (!photoRes.ok) return photoRes;
    }
    setState((prev) => ({
      ...prev,
      kosasihProfile: {
        ...prev.kosasihProfile,
        name: cleanName,
        bio: cleanBio || prev.kosasihProfile.bio,
      },
    }));
    const msg = 'Foto Profil Berhasil Diupdate!';
    pushToast('success', msg);
    return { ok: true, message: msg };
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
    setState((prev) => {
      const nextBurned = Number((prev.burnedSupply + amount).toFixed(4));
      const burnEntry: BurnRecord = {
        id: `burn-${Date.now()}`,
        source: 'MANUAL',
        amountInfc: amount,
        totalBurnedAfter: nextBurned,
        txHash,
        memo: `Manual Burn ${amount.toLocaleString()} INFC`,
        timestamp: nowIso,
      };
      return {
        ...prev,
        blockHeight: nextHeight,
        circulatingSupply: Math.max(0, Number((prev.circulatingSupply - amount).toFixed(4))),
        burnedSupply: nextBurned,
        burnHistory: [...prev.burnHistory, burnEntry].slice(-40),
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
            memo: `Burn ${amount.toLocaleString()} INFC Token (x/bank)`,
          },
          ...prev.txs,
        ],
      };
    });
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
    const autoBurnInfc = 0.01;
    const totalDebit = Number((amount + feeInfo.predictedFee + autoBurnInfc).toFixed(6));
    if (activeWallet.balance < totalDebit) {
      const msg = `Saldo kurang. Butuh ${totalDebit.toFixed(6)} INFC (termasuk fee AI + 0.01 INFC Auto-Burn).`;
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
      memo: `${memo.trim() || 'Transfer INFC Layer-1'} (Auto-Burn 0.01 INFC)`,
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
          inftBalance: 0,
          atomBalance: 0,
          osmoBalance: 0,
          usdtBalance: 0,
          ethBalance: 0,
          solBalance: 0,
          btcBalance: 0,
        });
      }
      const nextBurned = Number((prev.burnedSupply + autoBurnInfc).toFixed(4));
      const burnEntry: BurnRecord = {
        id: `burn-tx-${Date.now()}`,
        source: 'TRANSFER',
        amountInfc: autoBurnInfc,
        totalBurnedAfter: nextBurned,
        txHash,
        memo: 'Auto-Burn Transfer (0.01 INFC)',
        timestamp: nowIso,
      };
      return {
        ...prev,
        blockHeight: nextHeight,
        tps: newBlock.tps,
        circulatingSupply: Math.max(0, Number((prev.circulatingSupply - autoBurnInfc).toFixed(4))),
        burnedSupply: nextBurned,
        burnHistory: [...prev.burnHistory, burnEntry].slice(-40),
        wallets: nextWallets,
        blocks: [newBlock, ...prev.blocks.slice(0, 24)],
        txs: [txRecord, ...prev.txs],
        anomalyLogs: [anomaly, ...prev.anomalyLogs],
      };
    });

    const msg = `Transfer ${amount.toLocaleString()} INFC sukses di Block #${nextHeight} (Auto-Burn 0.01 INFC).`;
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
          memo: `Delegate ${amount.toLocaleString()} INFC ke ${val.moniker}`,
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
    const quorumRequired = Math.round(totalVp * 0.4);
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
      status: 'VOTING',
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
    const isVotingOpen = target && (target.status === 'VOTING' || target.status === 'VOTING_PERIOD');
    if (!target || !isVotingOpen) {
      const msg = 'Proposal tidak ditemukan atau voting sudah selesai.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const stakedPower = state.validators.reduce((s, v) => s + v.stakedByUser, 0);
    const voteWeight = Math.max(
      1_250_000,
      Math.min(12_000_000, Math.round(stakedPower * 120 + activeWallet.balance * 0.02))
    );
    const nextYes = target.yesVotes + (option === 'yes' ? voteWeight : 0);
    const nextNo = target.noVotes + (option === 'no' ? voteWeight : 0);
    const nextAbstain = target.abstainVotes + (option === 'abstain' ? voteWeight : 0);
    const nextVeto = target.vetoVotes + (option === 'veto' ? voteWeight : 0);
    const total = nextYes + nextNo + nextAbstain + nextVeto;

    let finalStatus: GovProposal['status'] = target.status;
    if (total >= target.quorumRequired && nextVeto / total >= 0.334) {
      finalStatus = 'REJECTED';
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
      finalStatus === 'PASSED'
        ? `Quorum 40% tercapai! Proposal #${proposalId} PASSED.`
        : finalStatus === 'REJECTED'
        ? `Proposal #${proposalId} ditolak berdasarkan hasil voting.`
        : `Vote ${option.toUpperCase()} berhasil dicatat.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const executeBridge = (
    fromEndpoint: string,
    toEndpoint: string,
    amount: number
  ): ActionResult<BridgeTransfer> => {
    if (!fromEndpoint || !toEndpoint || fromEndpoint === toEndpoint) {
      const msg = 'Pilih jaringan asal dan tujuan yang berbeda.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      const msg = 'Masukkan jumlah bridge yang valid.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const externalName = fromEndpoint === 'INFC' ? toEndpoint : fromEndpoint;
    const meta = BRIDGE_META[externalName] ?? { fee: 0.5, eta: 5 };
    const fee = meta.fee;

    // Validate & compute asset changes
    if (fromEndpoint === 'INFC') {
      if (activeWallet.balance < amount + fee) {
        const msg = `Saldo INFC kurang (+${fee} INFC fee).`;
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
    } else if (fromEndpoint === 'USDT (Tether)') {
      if (activeWallet.usdtBalance < amount || activeWallet.balance < fee) {
        const msg = `Saldo USDT atau fee ${fee} INFC kurang.`;
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
    } else if (fromEndpoint === 'ETH (Ethereum)') {
      if (activeWallet.ethBalance < amount || activeWallet.balance < fee) {
        const msg = `Saldo ETH atau fee ${fee} INFC kurang.`;
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
    } else if (fromEndpoint === 'Solana') {
      if (activeWallet.solBalance < amount || activeWallet.balance < fee) {
        const msg = `Saldo SOL atau fee ${fee} INFC kurang.`;
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
    } else if (fromEndpoint === 'Bitcoin') {
      if (activeWallet.btcBalance < amount || activeWallet.balance < fee) {
        const msg = `Saldo BTC atau fee ${fee} INFC kurang.`;
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
    }

    const packetId = `bridge-infc-${String(state.bridge.length + 1).padStart(4, '0')}`;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`bridge:${packetId}:${fromEndpoint}:${toEndpoint}:${amount}:${nowIso}`);
    const digest = hashPqcSha3512(`${packetId}:${fromEndpoint}:${toEndpoint}:${amount}`);

    const convertedReceived =
      fromEndpoint === 'INFC'
        ? toEndpoint === 'USDT (Tether)'
          ? Number((amount * 1.342).toFixed(2))
          : toEndpoint === 'ETH (Ethereum)'
          ? Number((amount * 0.00045).toFixed(6))
          : toEndpoint === 'Solana'
          ? Number((amount * 0.0085).toFixed(4))
          : toEndpoint === 'Bitcoin'
          ? Number((amount * 0.000014).toFixed(6))
          : amount
        : fromEndpoint === 'USDT (Tether)'
        ? Number((amount / 1.342).toFixed(4))
        : fromEndpoint === 'ETH (Ethereum)'
        ? Number((amount / 0.00045).toFixed(4))
        : fromEndpoint === 'Solana'
        ? Number((amount / 0.0085).toFixed(4))
        : fromEndpoint === 'Bitcoin'
        ? Number((amount / 0.000014).toFixed(4))
        : amount;

    const packet: BridgeTransfer = {
      packetId,
      txHash,
      sender: activeWallet.address,
      fromChain: fromEndpoint === 'INFC' ? 'INFINITY CHAIN' : fromEndpoint,
      targetChain: toEndpoint === 'INFC' ? 'INFINITY CHAIN' : toEndpoint,
      asset: fromEndpoint === 'INFC' ? 'INFC' : fromEndpoint,
      amount,
      fee,
      estimatedSeconds: meta.eta,
      status: 'Pending',
      progressPct: 25,
      sha3512Digest: digest,
      timestamp: nowIso,
    };

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) => {
        if (w.address !== activeWallet.address) return w;
        let balance = w.balance - fee;
        let usdtBalance = w.usdtBalance;
        let ethBalance = w.ethBalance;
        let solBalance = w.solBalance;
        let btcBalance = w.btcBalance;

        if (fromEndpoint === 'INFC') {
          balance -= amount;
          if (toEndpoint === 'USDT (Tether)') usdtBalance += convertedReceived;
          if (toEndpoint === 'ETH (Ethereum)') ethBalance += convertedReceived;
          if (toEndpoint === 'Solana') solBalance += convertedReceived;
          if (toEndpoint === 'Bitcoin') btcBalance += convertedReceived;
        } else {
          if (fromEndpoint === 'USDT (Tether)') usdtBalance -= amount;
          if (fromEndpoint === 'ETH (Ethereum)') ethBalance -= amount;
          if (fromEndpoint === 'Solana') solBalance -= amount;
          if (fromEndpoint === 'Bitcoin') btcBalance -= amount;
          if (toEndpoint === 'INFC') balance += convertedReceived;
        }

        return {
          ...w,
          balance: Number(Math.max(0, balance).toFixed(6)),
          usdtBalance: Number(Math.max(0, usdtBalance).toFixed(2)),
          ethBalance: Number(Math.max(0, ethBalance).toFixed(6)),
          solBalance: Number(Math.max(0, solBalance).toFixed(4)),
          btcBalance: Number(Math.max(0, btcBalance).toFixed(6)),
        };
      }),
      bridge: [packet, ...prev.bridge],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'IBC_BRIDGE',
          from: `${activeWallet.address} (${fromEndpoint})`,
          to: `bridge://${toEndpoint}`,
          amount,
          fee,
          sha3512Digest: digest,
          pqcVerified: true,
          memo: `Bridged ${amount.toLocaleString()} ${fromEndpoint} to ${toEndpoint}`,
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
    }, 1000);

    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        bridge: prev.bridge.map((b) =>
          b.packetId === packetId ? { ...b, status: 'Success', progressPct: 100 } : b
        ),
      }));
      pushToast('success', `Bridge ${packetId} (${fromEndpoint} → ${toEndpoint}) Success.`);
    }, 2400);

    const msg = `Bridged ${amount.toLocaleString()} ${fromEndpoint} to ${toEndpoint} - Tx Hash: ${txHash}`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: packet };
  };

  const bridgeInfc = (
    targetChain: BridgeChain,
    amount: number
  ): ActionResult<BridgeTransfer> => executeBridge('INFC', targetChain, amount);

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
      priceInfc:
        rarity === 'Legendary' || rarity === 'Mythic'
          ? 2000
          : rarity === 'Epic'
          ? 1000
          : rarity === 'Rare'
          ? 400
          : 150,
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
    const nftBurn = Number((item.priceInfc * 0.005).toFixed(4));
    const sellerProceeds = Number((item.priceInfc - nftBurn).toFixed(4));

    setState((prev) => {
      const nextBurned = Number((prev.burnedSupply + nftBurn).toFixed(4));
      const burnEntry: BurnRecord = {
        id: `burn-nft-${Date.now()}`,
        source: 'NFT_SALE',
        amountInfc: nftBurn,
        totalBurnedAfter: nextBurned,
        txHash,
        memo: `Auto-Burn NFT Sale 0.5% (${item.tokenId})`,
        timestamp: nowIso,
      };
      return {
        ...prev,
        blockHeight: nextHeight,
        circulatingSupply: Math.max(0, Number((prev.circulatingSupply - nftBurn).toFixed(4))),
        burnedSupply: nextBurned,
        burnHistory: [...prev.burnHistory, burnEntry].slice(-40),
        nftSalesCount: prev.nftSalesCount + 1,
        nftVolumeInfc: Number((prev.nftVolumeInfc + item.priceInfc).toFixed(2)),
        wallets: prev.wallets.map((w) => {
          if (w.address === activeWallet.address)
            return { ...w, balance: Number((w.balance - item.priceInfc).toFixed(4)) };
          if (w.address === seller)
            return { ...w, balance: Number((w.balance + sellerProceeds).toFixed(4)) };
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
            memo: `Beli NFT ${item.name} (${item.priceInfc} INFC · Auto-Burn ${nftBurn} INFC)`,
          },
          ...prev.txs,
        ],
      };
    });
    const msg = `Berhasil membeli ${item.name} seharga ${item.priceInfc.toLocaleString()} INFC (Auto-Burn ${nftBurn} INFC)!`;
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
    const treasuryAddr = 'infc1kosasih_treasury';
    const treasuryWallet = state.wallets.find((w) => w.address === treasuryAddr) ?? activeWallet;
    setState((prev) => ({
      ...prev,
      connectedProvider: provider,
      activeWalletAddress: provider ? treasuryWallet.address : prev.activeWalletAddress,
    }));
    if (provider) {
      pushToast(
        'success',
        `${provider} terhubung (Simulasi): ${treasuryWallet.cosmosAddress ?? deriveCosmosAddress(treasuryWallet.address)} · ${treasuryWallet.balance.toLocaleString()} INFC`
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
    const latestPrice = state.dexCandles[state.dexCandles.length - 1]?.close ?? 1.42;
    const quote = quoteDexSwap(fromToken, toToken, inputAmount, slippagePct, state.tps, latestPrice);
    const getBalance = (w: WalletAccount, token: DexToken) =>
      token === 'INFC'
        ? w.balance
        : token === 'INFT'
        ? w.inftBalance
        : token === 'ATOM'
        ? w.atomBalance
        : w.osmoBalance;

    const available = getBalance(activeWallet, fromToken);
    const infcNeeded = (fromToken === 'INFC' ? inputAmount : 0) + quote.aiFeeInfc;
    if (available < inputAmount || activeWallet.balance < infcNeeded) {
      const msg = `Saldo ${fromToken} atau fee AI INFC tidak mencukupi.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`swap:${nextHeight}:${fromToken}:${toToken}:${inputAmount}:${nowIso}`);
    const digest = hashPqcSha3512(`${txHash}:${fromToken}->${toToken}:${inputAmount}`);
    const infcVolumeAdd =
      fromToken === 'INFC'
        ? inputAmount
        : toToken === 'INFC'
        ? quote.outputAmount
        : inputAmount * quote.rate;

    const swapBurnInfc = Number(Math.max(0.001, infcVolumeAdd * 0.001).toFixed(4));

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
      feeInfc: quote.aiFeeInfc,
      priceImpactPct: quote.priceImpactPct,
      sha3512Digest: digest,
      timestamp: nowIso,
    };

    setState((prev) => {
      const nextBurned = Number((prev.burnedSupply + swapBurnInfc).toFixed(4));
      const burnEntry: BurnRecord = {
        id: `burn-swap-${Date.now()}`,
        source: 'DEX_SWAP',
        amountInfc: swapBurnInfc,
        totalBurnedAfter: nextBurned,
        txHash,
        memo: `Auto-Burn DEX Swap 0.1% (${fromToken} → ${toToken})`,
        timestamp: nowIso,
      };
      return {
        ...prev,
        blockHeight: nextHeight,
        circulatingSupply: Math.max(0, Number((prev.circulatingSupply - swapBurnInfc).toFixed(4))),
        burnedSupply: nextBurned,
        burnHistory: [...prev.burnHistory, burnEntry].slice(-40),
        dexVolume24hInfc: Number((prev.dexVolume24hInfc + infcVolumeAdd).toFixed(2)),
        wallets: prev.wallets.map((w) => {
          if (w.address !== activeWallet.address) return w;
          let nextInfc = w.balance - quote.aiFeeInfc;
          let nextInft = w.inftBalance;
          let nextAtom = w.atomBalance;
          let nextOsmo = w.osmoBalance;
          if (fromToken === 'INFC') nextInfc -= inputAmount;
          if (fromToken === 'INFT') nextInft -= inputAmount;
          if (fromToken === 'ATOM') nextAtom -= inputAmount;
          if (fromToken === 'OSMO') nextOsmo -= inputAmount;

          if (toToken === 'INFC') nextInfc += quote.outputAmount;
          if (toToken === 'INFT') nextInft += quote.outputAmount;
          if (toToken === 'ATOM') nextAtom += quote.outputAmount;
          if (toToken === 'OSMO') nextOsmo += quote.outputAmount;

          return {
            ...w,
            balance: Number(nextInfc.toFixed(6)),
            inftBalance: Number(nextInft.toFixed(6)),
            atomBalance: Number(nextAtom.toFixed(6)),
            osmoBalance: Number(nextOsmo.toFixed(6)),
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
            amount: Number(infcVolumeAdd.toFixed(4)),
            fee: quote.aiFeeInfc,
            sha3512Digest: digest,
            pqcVerified: true,
            memo: `DEX Swap ${inputAmount} ${fromToken} → ${quote.outputAmount} ${toToken} (Auto-Burn ${swapBurnInfc} INFC)`,
          },
          ...prev.txs,
        ],
      };
    });

    const msg = `Swap berhasil: ${inputAmount.toLocaleString()} ${fromToken} → ${quote.outputAmount.toLocaleString()} ${toToken} (Auto-Burn ${swapBurnInfc} INFC)`;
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
      nextRaised >= project.targetInfc ? 'COMPLETED' : project.status;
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

  const completeLaunchpadProject = (projectId: string): ActionResult => {
    const project = state.launchpadProjects.find((p) => p.id === projectId);
    if (!project) return { ok: false, message: 'Project tidak ditemukan.' };
    setState((prev) => ({
      ...prev,
      launchpadProjects: prev.launchpadProjects.map((p) =>
        p.id === projectId ? { ...p, status: 'COMPLETED', endsAt: new Date().toISOString() } : p
      ),
    }));
    const msg = `${project.name} selesai (COMPLETED) — Claim Token kini terbuka!`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const claimLaunchpadTokens = (projectId: string): ActionResult => {
    const project = state.launchpadProjects.find((p) => p.id === projectId);
    if (!project || project.investedByUser <= 0) {
      const msg = 'Anda belum berinvestasi pada project ini.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (project.status !== 'COMPLETED' && new Date(project.endsAt).getTime() > Date.now()) {
      const msg = 'Sale masih LIVE. Tunggu selesai atau klik "Simulasi Sale Selesai" untuk klaim.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (project.claimedByUser) {
      const msg = `Token $${project.ticker} sudah diklaim sebelumnya.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const tokenReward = Number((project.investedByUser * 2.5).toFixed(2));
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`lp-claim:${projectId}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      launchpadProjects: prev.launchpadProjects.map((p) =>
        p.id === projectId ? { ...p, claimedByUser: true } : p
      ),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'LAUNCHPAD_CLAIM',
          from: `launchpad://${project.ticker}`,
          to: activeWallet.address,
          amount: project.investedByUser,
          fee: 0.002,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Claim ${tokenReward.toLocaleString()} $${project.ticker} Launchpad`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Berhasil klaim ${tokenReward.toLocaleString()} $${project.ticker}!`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const mineGameClick = (): ActionResult => {
    if (state.game.energy <= 0) {
      const msg = 'Energy habis! Tunggu regenerasi otomatis atau klik Isi Ulang Energy.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextTotal = state.game.clicksTotal + 1;
    const nextCycle = state.game.clicksTowardsReward + 1;
    const unlockedBatch = nextCycle >= 10;
    const nextPending = unlockedBatch
      ? Number((state.game.pendingRewardInfc + 10).toFixed(2))
      : state.game.pendingRewardInfc;
    const nextLevel = Math.floor(nextTotal / 25) + 1;

    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance + 1).toFixed(4)) }
          : w
      ),
      game: {
        ...prev.game,
        clicksTotal: nextTotal,
        clicksTowardsReward: unlockedBatch ? 0 : nextCycle,
        pendingRewardInfc: nextPending,
        totalClaimedInfc: Number((prev.game.totalClaimedInfc + 1).toFixed(2)),
        energy: Math.max(0, prev.game.energy - 1),
        level: nextLevel,
      },
    }));

    if (unlockedBatch) {
      pushToast('success', '+1 INFC masuk saldo + bonus +10 INFC siap diklaim!');
    }
    return {
      ok: true,
      message: unlockedBatch ? '+1 INFC earned & +10 INFC bonus unlocked!' : '+1 INFC earned!',
    };
  };

  const claimGameReward = (): ActionResult<number> => {
    const reward = state.game.pendingRewardInfc;
    if (reward <= 0) {
      const msg = 'Kumpulkan minimal 10 klik untuk membuka reward 10 INFC.';
      pushToast('error', msg);
      return { ok: false, message: msg, data: 0 };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`game-claim:${nextHeight}:${reward}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance + reward).toFixed(4)) }
          : w
      ),
      game: {
        ...prev.game,
        pendingRewardInfc: 0,
        totalClaimedInfc: Number((prev.game.totalClaimedInfc + reward).toFixed(2)),
      },
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'GAME_REWARD',
          from: 'x/game:mining_pool',
          to: activeWallet.address,
          amount: reward,
          fee: 0,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Klaim Reward Infinity Game (+${reward} INFC)`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Berhasil klaim ${reward.toLocaleString()} INFC dari Infinity Game!`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: reward };
  };

  const refillGameEnergy = () => {
    setState((prev) => ({
      ...prev,
      game: { ...prev.game, energy: prev.game.maxEnergy },
    }));
    pushToast('success', 'Energy mining pulih 100/100!');
  };

  const createSocialPost = (content: string): ActionResult<SocialPost> => {
    const clean = content.trim();
    if (!clean) {
      const msg = 'Isi status tidak boleh kosong.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nowIso = new Date().toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveTxHash(`social:${nextHeight}:${activeWallet.address}:${nowIso}`);
    const post: SocialPost = {
      id: `post-${Date.now()}`,
      authorName: activeWallet.label,
      authorAddress: activeWallet.address,
      isValidator: false,
      content: clean,
      likes: 0,
      likedByUser: false,
      comments: [],
      timestamp: nowIso,
    };
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      socialPosts: [post, ...prev.socialPosts],
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'SOCIAL_POST',
          from: activeWallet.address,
          to: 'x/social:feed',
          amount: 0,
          fee: 0.001,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Post Social: "${clean.slice(0, 36)}..."`,
        },
        ...prev.txs,
      ],
    }));
    const msg = 'Status berhasil dipublikasikan ke Feed Social!';
    pushToast('success', msg);
    return { ok: true, message: msg, data: post };
  };

  const toggleLikePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      socialPosts: prev.socialPosts.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.likedByUser;
        return {
          ...p,
          likedByUser: nextLiked,
          likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)),
        };
      }),
    }));
  };

  const addCommentPost = (postId: string, text: string): ActionResult => {
    const clean = text.trim();
    if (!clean) {
      const msg = 'Komentar tidak boleh kosong.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    setState((prev) => ({
      ...prev,
      socialPosts: prev.socialPosts.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: [
                ...p.comments,
                {
                  id: `cmt-${Date.now()}`,
                  author: activeWallet.label,
                  text: clean,
                  timestamp: new Date().toISOString(),
                },
              ],
            }
          : p
      ),
    }));
    const msg = 'Komentar ditambahkan.';
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const toggleFollowValidator = (validatorAddr: string) => {
    const val = state.validators.find((v) => v.operatorAddress === validatorAddr);
    const already = state.followedValidators.includes(validatorAddr);
    setState((prev) => ({
      ...prev,
      followedValidators: already
        ? prev.followedValidators.filter((a) => a !== validatorAddr)
        : [...prev.followedValidators, validatorAddr],
    }));
    if (val) {
      pushToast(
        'success',
        already ? `Berhenti mengikuti ${val.moniker}.` : `Mengikuti validator ${val.moniker}!`
      );
    }
  };

  const runAnomalyScan = (simulateSpike = false, count = 1): AnomalyLog[] => {
    const presets = simulateSpike
      ? [
          { amount: 7_500_000, fee: 0.0001, txPerMinute: 56 },
          { amount: 1_200_000, fee: 0.002, txPerMinute: 28 },
          { amount: 5_200_000, fee: 0.0002, txPerMinute: 45 },
          { amount: 680_000, fee: 0.004, txPerMinute: 22 },
          { amount: 25_000, fee: 0.005, txPerMinute: 6 },
        ]
      : [
          { amount: 12_400, fee: 0.005, txPerMinute: 5 },
          { amount: 640_000, fee: 0.0042, txPerMinute: 24 },
          { amount: 3_800, fee: 0.0048, txPerMinute: 4 },
          { amount: 5_800_000, fee: 0.0003, txPerMinute: 44 },
          { amount: 85_000, fee: 0.0045, txPerMinute: 8 },
        ];

    const generated: AnomalyLog[] = Array.from({ length: count }, (_, idx) => {
      const p = presets[idx % presets.length];
      const txHash = deriveTxHash(`scan:${Date.now()}:${idx}:${simulateSpike}`);
      return detectAnomalyAi({
        txHash,
        amount: p.amount,
        fee: p.fee,
        txPerMinute: p.txPerMinute,
      });
    });

    setState((prev) => ({ ...prev, anomalyLogs: [...generated, ...prev.anomalyLogs] }));
    const top = generated[0];
    pushToast(
      generated.some((l) => l.severity === 'ANOMALY') ? 'error' : 'success',
      count > 1
        ? `Scan Network selesai: ${count} log anomali dianalisis (Skor puncak ${Math.max(...generated.map((g) => g.score))}/100).`
        : `Scan AI selesai: Skor ${top.score}/100 (${top.severity})`
    );
    return generated;
  };

  const toggleBotRunning = () => {
    const nextRunning = !state.aiBot.running;
    setState((prev) => ({
      ...prev,
      aiBot: { ...prev.aiBot, running: nextRunning },
    }));
    pushToast(
      'success',
      nextRunning
        ? 'AI Trading Bot diaktifkan (Auto-Buy & Auto-Sell LIVE).'
        : 'AI Trading Bot dihentikan sementara.'
    );
  };

  const updateBotConfig = (buyBelowUsd: number, sellAboveUsd: number, tradeSizeInfc: number) => {
    if (
      !Number.isFinite(buyBelowUsd) ||
      !Number.isFinite(sellAboveUsd) ||
      !Number.isFinite(tradeSizeInfc) ||
      buyBelowUsd <= 0 ||
      sellAboveUsd <= buyBelowUsd ||
      tradeSizeInfc <= 0
    ) {
      pushToast('error', 'Parameter bot tidak valid (Sell harus > Buy).');
      return;
    }
    setState((prev) => ({
      ...prev,
      aiBot: {
        ...prev.aiBot,
        buyBelowUsd: Number(buyBelowUsd.toFixed(4)),
        sellAboveUsd: Number(sellAboveUsd.toFixed(4)),
        tradeSizeInfc: Math.round(tradeSizeInfc),
      },
    }));
    pushToast(
      'success',
      `Strategi Bot disimpan: Buy <= $${buyBelowUsd.toFixed(3)} · Sell >= $${sellAboveUsd.toFixed(3)}`
    );
  };

  const executeBotAction = (forcedPriceUsd?: number): ActionResult<TradingBotTrade> => {
    const currentSpot = state.dexCandles[state.dexCandles.length - 1]?.close ?? 1.342;
    const price = Number((forcedPriceUsd ?? currentSpot).toFixed(4));
    const bot = state.aiBot;
    const size = bot.tradeSizeInfc;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();

    const syntheticCandle =
      forcedPriceUsd !== undefined
        ? {
            timeLabel: new Date().toLocaleTimeString('id-ID', { hour12: false }),
            open: currentSpot,
            high: Number((Math.max(currentSpot, price) + 0.004).toFixed(4)),
            low: Number((Math.min(currentSpot, price) - 0.004).toFixed(4)),
            close: price,
          }
        : null;

    if (price <= bot.buyBelowUsd) {
      const totalUsd = Number((size * price).toFixed(2));
      if (bot.usdtReserve < totalUsd) {
        const msg = 'Saldo USDT reserve bot tidak mencukupi untuk Auto-Buy.';
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
      const nextHoldings = Number((bot.botInfcHoldings + size).toFixed(2));
      const nextAvg =
        nextHoldings > 0
          ? Number(((bot.botInfcHoldings * bot.avgEntryUsd + totalUsd) / nextHoldings).toFixed(4))
          : price;
      const txHash = deriveTxHash(`aibot-manual-buy:${nextHeight}:${price}:${nowIso}`);
      const trade: TradingBotTrade = {
        id: `bot-${Date.now()}`,
        txHash,
        side: 'AUTO_BUY',
        priceUsd: price,
        amountInfc: size,
        totalUsd,
        pnlUsd: 0,
        reason: `Harga turun <= $${bot.buyBelowUsd.toFixed(3)} ($${price.toFixed(3)})`,
        timestamp: nowIso,
      };
      setState((prev) => ({
        ...prev,
        blockHeight: nextHeight,
        dexCandles: syntheticCandle
          ? [...prev.dexCandles.slice(-17), syntheticCandle]
          : prev.dexCandles,
        aiBot: {
          ...prev.aiBot,
          usdtReserve: Number((prev.aiBot.usdtReserve - totalUsd).toFixed(2)),
          botInfcHoldings: nextHoldings,
          avgEntryUsd: nextAvg,
          history: [trade, ...prev.aiBot.history].slice(0, 40),
        },
        txs: [
          {
            txHash,
            blockNumber: nextHeight,
            timestamp: nowIso,
            type: 'AI_BOT_BUY',
            from: 'x/ai:trading_bot',
            to: prev.activeWalletAddress,
            amount: size,
            fee: 0.0025,
            sha3512Digest: hashPqcSha3512(txHash),
            pqcVerified: true,
            memo: `AI Bot Auto-Buy ${size} INFC @ $${price.toFixed(3)}`,
          },
          ...prev.txs,
        ],
      }));
      const msg = `AI Bot Auto-Buy ${size.toLocaleString()} INFC @ $${price.toFixed(3)} ($${totalUsd.toFixed(2)})`;
      pushToast('success', msg);
      return { ok: true, message: msg, data: trade };
    }

    if (price >= bot.sellAboveUsd) {
      if (bot.botInfcHoldings < size) {
        const msg = 'Holdings INFC bot kurang untuk Auto-Sell.';
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
      const totalUsd = Number((size * price).toFixed(2));
      const pnlUsd = Number(((price - bot.avgEntryUsd) * size).toFixed(2));
      const txHash = deriveTxHash(`aibot-manual-sell:${nextHeight}:${price}:${nowIso}`);
      const trade: TradingBotTrade = {
        id: `bot-${Date.now()}`,
        txHash,
        side: 'AUTO_SELL',
        priceUsd: price,
        amountInfc: size,
        totalUsd,
        pnlUsd,
        reason: `Harga naik >= $${bot.sellAboveUsd.toFixed(3)} ($${price.toFixed(3)})`,
        timestamp: nowIso,
      };
      setState((prev) => ({
        ...prev,
        blockHeight: nextHeight,
        dexCandles: syntheticCandle
          ? [...prev.dexCandles.slice(-17), syntheticCandle]
          : prev.dexCandles,
        aiBot: {
          ...prev.aiBot,
          usdtReserve: Number((prev.aiBot.usdtReserve + totalUsd).toFixed(2)),
          botInfcHoldings: Number((prev.aiBot.botInfcHoldings - size).toFixed(2)),
          realizedPnlUsd: Number((prev.aiBot.realizedPnlUsd + pnlUsd).toFixed(2)),
          history: [trade, ...prev.aiBot.history].slice(0, 40),
        },
        txs: [
          {
            txHash,
            blockNumber: nextHeight,
            timestamp: nowIso,
            type: 'AI_BOT_SELL',
            from: prev.activeWalletAddress,
            to: 'x/ai:trading_bot',
            amount: size,
            fee: 0.0025,
            sha3512Digest: hashPqcSha3512(txHash),
            pqcVerified: true,
            memo: `AI Bot Auto-Sell ${size} INFC @ $${price.toFixed(3)} (PnL $${pnlUsd.toFixed(2)})`,
          },
          ...prev.txs,
        ],
      }));
      const msg = `AI Bot Auto-Sell ${size.toLocaleString()} INFC @ $${price.toFixed(3)} (PnL +$${pnlUsd.toFixed(2)})`;
      pushToast('success', msg);
      return { ok: true, message: msg, data: trade };
    }

    const msg = `Harga $${price.toFixed(3)} di zona netral ($${bot.buyBelowUsd.toFixed(3)} – $${bot.sellAboveUsd.toFixed(3)}).`;
    pushToast('error', msg);
    return { ok: false, message: msg };
  };

  const claimMetaverseLand = (landId: string): ActionResult<MetaverseLand> => {
    const land = state.metaverseLands.find((l) => l.id === landId);
    if (!land) {
      const msg = 'Plot tanah tidak ditemukan.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (land.ownerAddress !== null) {
      const msg = `Plot ${land.coord} sudah dimiliki oleh ${land.ownerLabel}.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.balance < land.priceInfc) {
      const msg = `Saldo INFC kurang. Dibutuhkan ${land.priceInfc.toLocaleString()} INFC untuk klaim ${land.coord}.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveTxHash(`metaverse:${land.coord}:${activeWallet.address}:${nowIso}`);
    const claimedLand: MetaverseLand = {
      ...land,
      ownerAddress: activeWallet.address,
      ownerLabel: activeWallet.label,
      claimedAt: nowIso,
    };

    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, balance: Number((w.balance - land.priceInfc).toFixed(4)) }
          : w
      ),
      metaverseLands: prev.metaverseLands.map((l) => (l.id === landId ? claimedLand : l)),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'METAVERSE_CLAIM',
          from: activeWallet.address,
          to: `metaverse://${land.coord}`,
          amount: land.priceInfc,
          fee: 0.004,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `Klaim Land ${land.coord} (${land.district}) seharga ${land.priceInfc} INFC`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Berhasil klaim Land ${land.coord} (${land.district}) seharga ${land.priceInfc.toLocaleString()} INFC!`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: claimedLand };
  };

  const joinAsValidator = (
    name: string,
    wallet: string,
    stakeAmount: number
  ): ActionResult<ValidatorApplication> => {
    const cleanName = name.trim();
    const cleanWallet = wallet.trim();
    if (!cleanName || cleanName.length < 2) {
      const msg = 'Nama validator minimal 2 karakter.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!cleanWallet || (!cleanWallet.startsWith('infc1') && !cleanWallet.startsWith('cosmos1'))) {
      const msg = 'Wallet harus berawalan infc1... atau cosmos1...';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!Number.isFinite(stakeAmount) || stakeAmount < 1000) {
      const msg = 'Minimal Stake Amount untuk Genesis Validator adalah 1,000 INFC.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const appEntry: ValidatorApplication = {
      id: `val-app-${Date.now()}`,
      name: cleanName,
      wallet: cleanWallet,
      stakeAmount: Math.round(stakeAmount),
      status: stakeAmount >= 100_000 ? 'GENESIS_READY' : 'QUEUED',
      submittedAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      validatorApplications: [appEntry, ...(prev.validatorApplications ?? [])],
    }));

    const msg = `Pendaftaran Validator "${cleanName}" (${stakeAmount.toLocaleString()} INFC) berhasil disimpan!`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: appEntry };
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
        setLanguage,
        setNotificationsEnabled,
        profilePhoto,
        updateProfilePhoto,
        updateKosasihProfile,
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
        executeBridge,
        mintNft,
        transferNft,
        listNftForSale,
        buyNft,
        deployDApp,
        toggleDAppStatus,
        connectWalletProvider,
        executeDexSwap,
        investLaunchpad,
        completeLaunchpadProject,
        claimLaunchpadTokens,
        mineGameClick,
        claimGameReward,
        refillGameEnergy,
        createSocialPost,
        toggleLikePost,
        addCommentPost,
        toggleFollowValidator,
        runAnomalyScan,
        toggleBotRunning,
        updateBotConfig,
        executeBotAction,
        claimMetaverseLand,
        joinAsValidator,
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
