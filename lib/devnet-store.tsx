'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  type AdminLogEntry,
  type AnomalyLog,
  type AppLanguage,
  type AppTheme,
  type BlockSummary,
  type BridgeChain,
  type BridgeTransfer,
  type BurnRecord,
  type ChainAnnouncement,
  type ChainFeeConfig,
  type ChainLoanPosition,
  type ChainStakePosition,
  type ChainVaultPosition,
  type DeployedDApp,
  type DexToken,
  type GovProposal,
  type InfinityChainState,
  type InfinityNft,
  type LaunchpadProject,
  type MetaverseLand,
  type NftRarity,
  type SecurityLogEntry,
  type SocialPost,
  type SwapRecord,
  type TradingBotState,
  type TradingBotTrade,
  type TxRecord,
  type ValidatorApplication,
  type WalletAccount,
  type WalletProviderName,
  FOUNDER_ADDRESS,
  FOUNDER_USERNAME,
  LEGACY_STORAGE_KEY_CHAIN,
  MAX_SUPPLY,
  STORAGE_KEY_CHAIN,
  computeBlockHash,
  computeMerkleRoot,
  createDefaultAiBot,
  createDefaultGovernance,
  createDefaultLaunchpadProjects,
  createDefaultMetaverseGrid,
  createDefaultSocialPosts,
  createInitialCandles,
  createInitialChainState,
  deriveCosmosAddress,
  deriveInfinityTxHash,
  deriveTxHash,
  detectAnomalyAi,
  hashPqcSha3512,
  predictFeeAi,
  quoteDexSwap,
  relinkBlocksContinuity,
  roundInfc,
} from '@/lib/infinity_engine';
import {
  decryptSeedPhrase,
  deriveWalletKeysFromSeed,
  encryptSeedPhrase,
  generateRandomSaltHex,
  generateSeedPhrase12,
  hashPin,
  isValidInfinityAddress,
  signChainTransaction,
  validateSeedPhrase12,
  verifyPinHash,
} from '@/lib/infinity_crypto';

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
  sessionUnlocked: boolean;
  unlockSessionWithPin: (pin: string) => ActionResult;
  lockSessionNow: () => void;
  touchSessionActivity: () => void;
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
  createWalletWithSeed: (label: string, pin: string) => ActionResult<{ wallet: WalletAccount; seedPhrase: string }>;
  importWalletFromSeed: (seedPhrase: string, label: string, newPin: string) => ActionResult<WalletAccount>;
  setupWalletPin: (pin: string, existingSeedPhrase?: string) => ActionResult;
  changeWalletPin: (oldPin: string, newPin: string) => ActionResult;
  revealSeedPhraseWithPin: (pin: string) => ActionResult<string>;
  toggleBiometric: (enabled: boolean) => void;
  addWhitelistAddress: (address: string, label: string, pin: string) => ActionResult;
  removeWhitelistAddress: (address: string) => ActionResult;
  updateDailyWithdrawLimit: (newLimit: number, pin: string) => ActionResult;
  panicFreezeAccount: () => ActionResult;
  unfreezeAccount: (pin: string, password: string, email: string) => ActionResult;
  executeSecuredTransfer: (input: {
    toAddress: string;
    amount: number;
    memo: string;
    channel: 'WORLD' | 'CHAIN' | 'WITHDRAW';
    pin: string;
    confirmedCheck: boolean;
    useBiometric?: boolean;
  }) => ActionResult<TxRecord>;
  processDelayedTx: (txHash: string, bypassWaitSim?: boolean) => ActionResult;
  bridgeWorldChain: (
    direction: 'WORLD_TO_CHAIN' | 'CHAIN_TO_WORLD',
    amount: number,
    pin?: string
  ) => ActionResult<TxRecord>;
  stakeChain: (planDays: 7 | 30 | 90, amount: number, pin?: string) => ActionResult<ChainStakePosition>;
  cancelStakeChain: (stakeId: string, pin?: string) => ActionResult;
  lockVaultChain: (amount: number, pin?: string) => ActionResult<ChainVaultPosition>;
  forceOpenVault: (vaultId: string, pin?: string) => ActionResult;
  borrowChainLoan: (
    collateralInfc: number,
    tenorDays: 7 | 30,
    pin?: string
  ) => ActionResult<ChainLoanPosition>;
  repayChainLoan: (loanId: string, pin?: string) => ActionResult;
  defaultSeizeLoan: (loanId: string) => ActionResult;
  applyAsTrustedValidator: (moniker: string) => ActionResult;
  removeTrustedValidator: (operatorAddress: string) => ActionResult;
  distributeValidatorRewards: () => ActionResult;
  checkOfflineValidators7Days: () => ActionResult;
  adminMintInfc: (toAddress: string, amount: number, reason: string) => ActionResult;
  adminBurnInfc: (amount: number, reason: string) => ActionResult;
  adminAirdropInfc: (target: 'ALL' | string, amountEach: number, reason: string) => ActionResult;
  adminUpdateFees: (fees: ChainFeeConfig) => ActionResult;
  adminToggleBanWallet: (targetAddress: string, banned: boolean, reason: string) => ActionResult;
  adminPostAnnouncement: (title: string, body: string) => ActionResult;
  advanceBlock: (silent?: boolean) => void;
  mintFaucet: (amount?: number) => ActionResult;
  burnInfc: (amount: number, reason?: string) => ActionResult;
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

function applyWalletInfcDelta(
  w: WalletAccount,
  delta: number,
  bucket: 'CHAIN' | 'WORLD' = 'CHAIN'
): WalletAccount {
  const cleanDelta = roundInfc(delta);
  let nextWorld = roundInfc(w.balanceWorld ?? 0);
  let nextChain = roundInfc(w.balanceChain ?? w.balance);
  if (cleanDelta >= 0) {
    if (bucket === 'WORLD') nextWorld = roundInfc(nextWorld + cleanDelta);
    else nextChain = roundInfc(nextChain + cleanDelta);
  } else {
    const debit = roundInfc(-cleanDelta);
    if (bucket === 'WORLD') {
      const dWorld = Math.min(nextWorld, debit);
      const dChain = Math.min(nextChain, roundInfc(debit - dWorld));
      nextWorld = roundInfc(nextWorld - dWorld);
      nextChain = roundInfc(nextChain - dChain);
    } else {
      const dChain = Math.min(nextChain, debit);
      const dWorld = Math.min(nextWorld, roundInfc(debit - dChain));
      nextChain = roundInfc(nextChain - dChain);
      nextWorld = roundInfc(nextWorld - dWorld);
    }
  }
  return {
    ...w,
    balanceWorld: nextWorld,
    balanceChain: nextChain,
    balance: roundInfc(nextWorld + nextChain),
  };
}

export function DevnetProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<InfinityChainState>(() => createInitialChainState());
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [sessionUnlocked, setSessionUnlocked] = useState(true);
  const lastActivityRef = React.useRef<number>(Date.now());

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
      // Consolidate localStorage: read V3 key first, or migrate seamlessly from legacy key
      const rawV3 = window.localStorage.getItem(STORAGE_KEY_CHAIN);
      const rawLegacy = !rawV3 ? window.localStorage.getItem(LEGACY_STORAGE_KEY_CHAIN) : null;
      const raw = rawV3 || rawLegacy;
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

          const migratedWallets: WalletAccount[] = (parsed.wallets ?? fallback.wallets).map((w) => {
            const { piBalance: _removedPi, ...rest } = w as WalletAccount & { piBalance?: number };
            void _removedPi;
            const totalBal = roundInfc(typeof w.balance === 'number' ? w.balance : 0);
            const hasSplit =
              typeof w.balanceWorld === 'number' && typeof w.balanceChain === 'number';
            const balanceWorld = hasSplit
              ? roundInfc(w.balanceWorld)
              : roundInfc(totalBal * 0.6);
            const balanceChain = hasSplit
              ? roundInfc(w.balanceChain)
              : roundInfc(totalBal - balanceWorld);
            return {
              ...rest,
              cosmosAddress: w.cosmosAddress ?? deriveCosmosAddress(w.address),
              balanceWorld,
              balanceChain,
              balance: roundInfc(balanceWorld + balanceChain),
              nonce: typeof w.nonce === 'number' ? w.nonce : 0,
              whitelist: Array.isArray(w.whitelist) ? w.whitelist : [],
              dailyWithdrawnInfc:
                typeof w.dailyWithdrawnInfc === 'number' ? w.dailyWithdrawnInfc : 0,
              dailyLimitDate: w.dailyLimitDate ?? new Date(nowMs).toISOString().slice(0, 10),
              dailyWithdrawLimitInfc:
                typeof w.dailyWithdrawLimitInfc === 'number'
                  ? w.dailyWithdrawLimitInfc
                  : w.address === FOUNDER_ADDRESS
                  ? 5_000_000
                  : 500,
              isFrozen: Boolean(w.isFrozen),
              isBanned: Boolean(w.isBanned),
              isFounder: Boolean(w.isFounder || w.address === FOUNDER_ADDRESS),
              ratingScore: typeof w.ratingScore === 'number' ? w.ratingScore : 4.9,
              inftBalance: typeof w.inftBalance === 'number' ? w.inftBalance : 8_500,
              atomBalance: typeof w.atomBalance === 'number' ? w.atomBalance : 420,
              osmoBalance: typeof w.osmoBalance === 'number' ? w.osmoBalance : 1_850,
              usdtBalance: typeof w.usdtBalance === 'number' ? w.usdtBalance : 10_000,
              ethBalance: typeof w.ethBalance === 'number' ? w.ethBalance : 5.5,
              solBalance: typeof w.solBalance === 'number' ? w.solBalance : 14.5,
              btcBalance: typeof w.btcBalance === 'number' ? w.btcBalance : 0.125,
            };
          });

          const normalizedTxs: TxRecord[] = (parsed.txs ?? fallback.txs).map((tx) => ({
            ...tx,
            status: tx.status ?? 'Confirmed',
            confirmations: tx.confirmations ?? 6,
          }));

          const relinkedBlocks = relinkBlocksContinuity(
            Array.isArray(parsed.blocks) && parsed.blocks.length > 0
              ? parsed.blocks
              : fallback.blocks,
            normalizedTxs
          );

          const migratedValidators = (parsed.validators ?? fallback.validators).map((v, idx) => ({
            ...v,
            ownerAddress:
              v.ownerAddress ??
              (idx === 0
                ? FOUNDER_ADDRESS
                : idx === 1
                ? 'infc1sentinel_node_ops'
                : undefined),
            isFounder: Boolean(v.isFounder || idx === 0),
            blocksValidated: v.blocksValidated ?? 800 - idx * 40,
            lastActiveAt: v.lastActiveAt ?? new Date(nowMs).toISOString(),
            offlineDays: v.offlineDays ?? 0,
          }));

          setState({
            ...fallback,
            ...parsed,
            connectedProvider:
              parsed.connectedProvider === undefined
                ? fallback.connectedProvider
                : parsed.connectedProvider,
            wallets: migratedWallets,
            validators: migratedValidators,
            blocks: relinkedBlocks,
            txs: normalizedTxs,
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
            chainStakes: Array.isArray(parsed.chainStakes) ? parsed.chainStakes : [],
            chainVaults:
              Array.isArray(parsed.chainVaults) && parsed.chainVaults.length > 0
                ? parsed.chainVaults
                : fallback.chainVaults,
            chainLoans: Array.isArray(parsed.chainLoans) ? parsed.chainLoans : [],
            securityLogs:
              Array.isArray(parsed.securityLogs) && parsed.securityLogs.length > 0
                ? parsed.securityLogs
                : fallback.securityLogs,
            adminLogs:
              Array.isArray(parsed.adminLogs) && parsed.adminLogs.length > 0
                ? parsed.adminLogs
                : fallback.adminLogs,
            validatorRewardLogs: Array.isArray(parsed.validatorRewardLogs)
              ? parsed.validatorRewardLogs
              : [],
            announcements:
              Array.isArray(parsed.announcements) && parsed.announcements.length > 0
                ? parsed.announcements
                : fallback.announcements,
            feeConfig: parsed.feeConfig ?? fallback.feeConfig,
            tokenomics: parsed.tokenomics ?? fallback.tokenomics,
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

        const prevBlock = prev.blocks[0];
        const previousHash = prevBlock ? prevBlock.hash : 'GENESIS-00000000000000000000000000000000';
        const txHashesForBlock = [deriveInfinityTxHash('TRX', `tick:${nextHeight}:${nowIso}`)];
        const merkleRoot = computeMerkleRoot(txHashesForBlock);
        const hash = computeBlockHash({
          height: nextHeight,
          previousHash,
          merkleRoot,
          proposer,
          txCount: Math.floor(Math.random() * 4) + 1,
          totalFee: 0,
          timestamp: nowIso,
        });

        const newBlock: BlockSummary = {
          height: nextHeight,
          previousHash,
          hash,
          merkleRoot,
          proposer,
          txCount: Math.floor(Math.random() * 4) + 1,
          totalFee: 0,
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

  // Auto-Lock session after 15 minutes of inactivity
  useEffect(() => {
    if (!hydrated) return;
    const bump = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener('pointerdown', bump);
    window.addEventListener('keydown', bump);
    const timer = setInterval(() => {
      const inactiveMs = Date.now() - lastActivityRef.current;
      const hasPin = Boolean(
        state.wallets.find((w) => w.address === state.activeWalletAddress)?.pinHash
      );
      if (hasPin && sessionUnlocked && inactiveMs >= 15 * 60 * 1000) {
        setSessionUnlocked(false);
        setState((prev) => ({
          ...prev,
          securityLogs: [
            {
              id: `sec-${Date.now()}`,
              category: 'SESSION_LOCK' as const,
              walletAddress: prev.activeWalletAddress,
              detail: 'Sesi Wallet dikunci otomatis setelah 15 menit tidak ada aktivitas.',
              severity: 'INFO' as const,
              timestamp: new Date().toISOString(),
            },
            ...(prev.securityLogs ?? []),
          ].slice(0, 120),
        }));
      }
    }, 30_000);
    return () => {
      window.removeEventListener('pointerdown', bump);
      window.removeEventListener('keydown', bump);
      clearInterval(timer);
    };
  }, [hydrated, sessionUnlocked, state.activeWalletAddress, state.wallets]);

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
    const cleanAmount = roundInfc(amount);
    if (cleanAmount <= 0 || cleanAmount > state.tokenomics.unissuedPoolInfc) {
      const msg = 'Total Supply akan melebihi 1 Miliar.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveInfinityTxHash('MINT', `${nextHeight}:${activeWallet.address}:${nowIso}`);
    setState((prev) => {
      const prevHash = prev.blocks[0]?.hash ?? 'GENESIS-00000000000000000000000000000000';
      const merkleRoot = computeMerkleRoot([txHash]);
      const blockHash = computeBlockHash({
        height: nextHeight,
        previousHash: prevHash,
        merkleRoot,
        proposer: 'KOSASIH Genesis',
        txCount: 1,
        totalFee: 0,
        timestamp: nowIso,
      });
      return {
        ...prev,
        blockHeight: nextHeight,
        circulatingSupply: roundInfc(prev.circulatingSupply + cleanAmount),
        tokenomics: {
          ...prev.tokenomics,
          unissuedPoolInfc: roundInfc(prev.tokenomics.unissuedPoolInfc - cleanAmount),
        },
        wallets: prev.wallets.map((w) => {
          if (w.address !== activeWallet.address) return w;
          const nextChain = roundInfc(w.balanceChain + cleanAmount);
          return {
            ...w,
            balanceChain: nextChain,
            balance: roundInfc(w.balanceWorld + nextChain),
          };
        }),
        blocks: [
          {
            height: nextHeight,
            previousHash: prevHash,
            hash: blockHash,
            merkleRoot,
            proposer: 'KOSASIH Genesis',
            txCount: 1,
            totalFee: 0,
            tps: prev.tps,
            blockTimeMs: 3000,
            finalityMs: 560,
            sha3512Root: hashPqcSha3512(`${nextHeight}:${merkleRoot}`),
            timestamp: nowIso,
          },
          ...prev.blocks.slice(0, 49),
        ],
        txs: [
          {
            txHash,
            blockNumber: nextHeight,
            timestamp: nowIso,
            type: 'MINT',
            from: 'x/bank:faucet',
            to: activeWallet.address,
            amount: cleanAmount,
            fee: 0,
            status: 'Confirmed',
            confirmations: 6,
            sha3512Digest: hashPqcSha3512(txHash),
            pqcVerified: true,
            memo: 'Faucet Mint +10,000 INFC',
          },
          ...prev.txs,
        ],
      };
    });
    const msg = `Mint +${cleanAmount.toLocaleString('id-ID')} INFC ke ${activeWallet.label} berhasil.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const burnInfc = (amount: number, reason = 'Manual Burn Token INFC'): ActionResult => {
    const cleanAmount = roundInfc(amount);
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0 || roundInfc(activeWallet.balance) < cleanAmount) {
      const msg = 'Jumlah burn tidak valid atau saldo INFC tidak cukup.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveInfinityTxHash('BURN', `${nextHeight}:${activeWallet.address}:${cleanAmount}:${nowIso}`);
    setState((prev) => {
      const nextBurned = roundInfc(prev.burnedSupply + cleanAmount);
      const burnEntry: BurnRecord = {
        id: `burn-${Date.now()}`,
        source: 'MANUAL',
        amountInfc: cleanAmount,
        totalBurnedAfter: nextBurned,
        txHash,
        memo: `${reason.trim() || 'Manual Burn'} (${cleanAmount.toLocaleString('id-ID')} INFC)`,
        timestamp: nowIso,
      };
      const prevHash = prev.blocks[0]?.hash ?? 'GENESIS-00000000000000000000000000000000';
      const merkleRoot = computeMerkleRoot([txHash]);
      const blockHash = computeBlockHash({
        height: nextHeight,
        previousHash: prevHash,
        merkleRoot,
        proposer: 'KOSASIH Genesis',
        txCount: 1,
        totalFee: 0,
        timestamp: nowIso,
      });
      return {
        ...prev,
        blockHeight: nextHeight,
        circulatingSupply: Math.max(0, roundInfc(prev.circulatingSupply - cleanAmount)),
        burnedSupply: nextBurned,
        burnHistory: [...prev.burnHistory, burnEntry].slice(-40),
        wallets: prev.wallets.map((w) => {
          if (w.address !== activeWallet.address) return w;
          const deductChain = Math.min(w.balanceChain, cleanAmount);
          const deductWorld = roundInfc(cleanAmount - deductChain);
          const nextChain = roundInfc(w.balanceChain - deductChain);
          const nextWorld = roundInfc(w.balanceWorld - deductWorld);
          return {
            ...w,
            balanceChain: nextChain,
            balanceWorld: nextWorld,
            balance: roundInfc(nextChain + nextWorld),
          };
        }),
        blocks: [
          {
            height: nextHeight,
            previousHash: prevHash,
            hash: blockHash,
            merkleRoot,
            proposer: 'KOSASIH Genesis',
            txCount: 1,
            totalFee: 0,
            tps: prev.tps,
            blockTimeMs: 3000,
            finalityMs: 560,
            sha3512Root: hashPqcSha3512(`${nextHeight}:${merkleRoot}`),
            timestamp: nowIso,
          },
          ...prev.blocks.slice(0, 49),
        ],
        txs: [
          {
            txHash,
            blockNumber: nextHeight,
            timestamp: nowIso,
            type: 'BURN',
            from: activeWallet.address,
            to: 'x/bank:burn_sink',
            amount: cleanAmount,
            fee: 0,
            status: 'Confirmed',
            confirmations: 6,
            sha3512Digest: hashPqcSha3512(txHash),
            pqcVerified: true,
            memo: `[BURN] ${reason.trim() || 'Burn Token INFC'}`,
          },
          ...prev.txs,
        ],
      };
    });
    const msg = `Berhasil burn ${cleanAmount.toLocaleString('id-ID')} INFC.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const transferInfc = (
    toAddress: string,
    amount: number,
    memo: string
  ): ActionResult<TxRecord> => {
    const cleanTo = toAddress.trim();
    const addrCheck = isValidInfinityAddress(cleanTo, { allowLegacyGenesis: true });
    if (!addrCheck.valid) {
      const msg = addrCheck.reason || 'Alamat INFC tidak valid';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const cleanAmount = roundInfc(amount);
    if (cleanTo === activeWallet.address || !Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      const msg = 'Dilarang mengirim ke alamat sendiri atau jumlah tidak valid.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.isFrozen) {
      const msg = 'Akun sedang dibekukan (Panic Freeze). Buka kunci dulu di Wallet Backup.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const fee = roundInfc(Math.max(0.01, cleanAmount * (state.feeConfig.chainTransferPct / 100)));
    const totalDebit = roundInfc(cleanAmount + fee);
    if (roundInfc(activeWallet.balance) < totalDebit) {
      const msg = `Saldo kurang. Butuh ${totalDebit.toFixed(2)} INFC (termasuk fee ${fee.toFixed(2)} INFC).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    // Check Founder 2-Year Lock (150M locked)
    if (
      activeWallet.isFounder &&
      Date.now() < new Date(state.tokenomics.founderUnlockAtIso).getTime() &&
      roundInfc(activeWallet.balance - totalDebit) < 0
    ) {
      const msg = 'Dana Founder 150 Juta INFC terkunci 2 tahun dan tidak dapat dipindah.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextNonce = (activeWallet.nonce ?? 0) + 1;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveInfinityTxHash('TRX', `${nextHeight}:${activeWallet.address}:${cleanTo}:${cleanAmount}:${nextNonce}:${nowIso}`);
    const signature = signChainTransaction({
      from: activeWallet.address,
      to: cleanTo,
      amount: cleanAmount,
      nonce: nextNonce,
      type: 'CHAIN',
      signerTag: activeWallet.signerTag || hashPqcSha3512(activeWallet.address, 'SIGNER-LEGACY'),
    });
    const digest = hashPqcSha3512(`${txHash}:${activeWallet.address}:${cleanTo}:${cleanAmount}:${memo}`);
    const txRecord: TxRecord = {
      txHash,
      blockNumber: nextHeight,
      timestamp: nowIso,
      type: 'CHAIN',
      from: activeWallet.address,
      to: cleanTo,
      amount: cleanAmount,
      fee,
      nonce: nextNonce,
      status: 'Confirmed',
      confirmations: 6,
      signature,
      sha3512Digest: digest,
      pqcVerified: true,
      memo: memo.trim() || 'Transfer INFC Chain',
    };
    const anomaly = detectAnomalyAi({
      txHash,
      amount: cleanAmount,
      fee,
      txPerMinute: cleanAmount >= 1_000_000 ? 46 : 3,
    });

    setState((prev) => {
      const prevHash = prev.blocks[0]?.hash ?? 'GENESIS-00000000000000000000000000000000';
      const merkleRoot = computeMerkleRoot([txHash]);
      const newBlock: BlockSummary = {
        height: nextHeight,
        previousHash: prevHash,
        hash: computeBlockHash({
          height: nextHeight,
          previousHash: prevHash,
          merkleRoot,
          proposer: 'KOSASIH Genesis',
          txCount: 1,
          totalFee: fee,
          timestamp: nowIso,
        }),
        merkleRoot,
        proposer: 'KOSASIH Genesis',
        txCount: 1,
        totalFee: fee,
        tps: prev.tps + 15,
        blockTimeMs: 3000,
        finalityMs: 580,
        sha3512Root: hashPqcSha3512(`infc-root:${nextHeight}:${txHash}`),
        timestamp: nowIso,
      };
      const exists = prev.wallets.some((w) => w.address === cleanTo);
      const nextWallets = prev.wallets.map((w) => {
        if (w.address === activeWallet.address) {
          const deductChain = Math.min(w.balanceChain, totalDebit);
          const deductWorld = roundInfc(totalDebit - deductChain);
          const nextChain = roundInfc(w.balanceChain - deductChain);
          const nextWorld = roundInfc(w.balanceWorld - deductWorld);
          return {
            ...w,
            nonce: nextNonce,
            balanceChain: nextChain,
            balanceWorld: nextWorld,
            balance: roundInfc(nextChain + nextWorld),
          };
        }
        if (w.address === cleanTo) {
          const nextChain = roundInfc(w.balanceChain + cleanAmount);
          return {
            ...w,
            balanceChain: nextChain,
            balance: roundInfc(w.balanceWorld + nextChain),
          };
        }
        return w;
      });
      if (!exists) {
        nextWallets.push({
          address: cleanTo,
          cosmosAddress: deriveCosmosAddress(cleanTo),
          label: `Wallet (${cleanTo.slice(0, 12)}...)`,
          role: 'Recipient',
          balance: cleanAmount,
          balanceWorld: 0,
          balanceChain: cleanAmount,
          nonce: 0,
          whitelist: [],
          dailyWithdrawnInfc: 0,
          dailyWithdrawLimitInfc: 500,
          isFrozen: false,
          isBanned: false,
          isFounder: false,
          inftBalance: 0,
          atomBalance: 0,
          osmoBalance: 0,
          usdtBalance: 0,
          ethBalance: 0,
          solBalance: 0,
          btcBalance: 0,
        });
      }
      const halfFee = roundInfc(fee * 0.5);
      const kasHalf = roundInfc(fee - halfFee);
      return {
        ...prev,
        blockHeight: nextHeight,
        tps: newBlock.tps,
        tokenomics: {
          ...prev.tokenomics,
          validatorFeePoolInfc: roundInfc(prev.tokenomics.validatorFeePoolInfc + halfFee),
          kasChainCollectedFeeInfc: roundInfc(prev.tokenomics.kasChainCollectedFeeInfc + kasHalf),
          totalFeeCollectedInfc: roundInfc(prev.tokenomics.totalFeeCollectedInfc + fee),
        },
        wallets: nextWallets,
        blocks: [newBlock, ...prev.blocks.slice(0, 49)],
        txs: [txRecord, ...prev.txs],
        anomalyLogs: [anomaly, ...prev.anomalyLogs],
      };
    });

    const msg = `Transfer ${cleanAmount.toLocaleString('id-ID')} INFC sukses di Block #${nextHeight} (Fee ${fee.toFixed(2)} INFC → 50% Kas / 50% Validator).`;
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, -amount, 'CHAIN') : w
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, entry.amount, 'CHAIN') : w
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, total, 'CHAIN') : w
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, -depositCost, 'CHAIN') : w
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
        let infcDelta = -fee;
        let usdtBalance = w.usdtBalance;
        let ethBalance = w.ethBalance;
        let solBalance = w.solBalance;
        let btcBalance = w.btcBalance;

        if (fromEndpoint === 'INFC') {
          infcDelta -= amount;
          if (toEndpoint === 'USDT (Tether)') usdtBalance += convertedReceived;
          if (toEndpoint === 'ETH (Ethereum)') ethBalance += convertedReceived;
          if (toEndpoint === 'Solana') solBalance += convertedReceived;
          if (toEndpoint === 'Bitcoin') btcBalance += convertedReceived;
        } else {
          if (fromEndpoint === 'USDT (Tether)') usdtBalance -= amount;
          if (fromEndpoint === 'ETH (Ethereum)') ethBalance -= amount;
          if (fromEndpoint === 'Solana') solBalance -= amount;
          if (fromEndpoint === 'Bitcoin') btcBalance -= amount;
          if (toEndpoint === 'INFC') infcDelta += convertedReceived;
        }

        const updatedInfc = applyWalletInfcDelta(w, infcDelta, 'CHAIN');
        return {
          ...updatedInfc,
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, -cost, 'CHAIN') : w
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
            return applyWalletInfcDelta(w, -item.priceInfc, 'CHAIN');
          if (w.address === seller)
            return applyWalletInfcDelta(w, sellerProceeds, 'CHAIN');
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
          let infcDelta = -quote.aiFeeInfc;
          let nextInft = w.inftBalance;
          let nextAtom = w.atomBalance;
          let nextOsmo = w.osmoBalance;
          if (fromToken === 'INFC') infcDelta -= inputAmount;
          if (fromToken === 'INFT') nextInft -= inputAmount;
          if (fromToken === 'ATOM') nextAtom -= inputAmount;
          if (fromToken === 'OSMO') nextOsmo -= inputAmount;

          if (toToken === 'INFC') infcDelta += quote.outputAmount;
          if (toToken === 'INFT') nextInft += quote.outputAmount;
          if (toToken === 'ATOM') nextAtom += quote.outputAmount;
          if (toToken === 'OSMO') nextOsmo += quote.outputAmount;

          const updatedInfc = applyWalletInfcDelta(w, infcDelta, 'CHAIN');
          return {
            ...updatedInfc,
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, -(amountInfc + fee), 'CHAIN') : w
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, 1, 'WORLD') : w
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, reward, 'WORLD') : w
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
        w.address === activeWallet.address ? applyWalletInfcDelta(w, -land.priceInfc, 'CHAIN') : w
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

  // --- v3.0.0 SECURITY, WALLET SEED, BRIDGE WORLD<->CHAIN, STAKING/VAULT/LOAN, VALIDATOR & ADMIN ---

  const appendSecLog = (
    prev: InfinityChainState,
    category: SecurityLogEntry['category'],
    walletAddress: string,
    detail: string,
    severity: SecurityLogEntry['severity'] = 'INFO'
  ): SecurityLogEntry[] => [
    {
      id: `sec-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      category,
      walletAddress,
      detail,
      severity,
      timestamp: new Date().toISOString(),
    },
    ...(prev.securityLogs ?? []),
  ].slice(0, 200);

  const verifyPinOrRecordFailure = (
    wallet: WalletAccount,
    pin: string
  ): { ok: boolean; error?: string } => {
    const nowMs = Date.now();
    if (wallet.pinLockedUntilMs && wallet.pinLockedUntilMs > nowMs) {
      const mins = Math.ceil((wallet.pinLockedUntilMs - nowMs) / 60_000);
      return { ok: false, error: `Wallet terkunci karena salah PIN (${mins} menit tersisa).` };
    }
    if (!wallet.pinHash || !wallet.pinSalt) {
      // Wallet belum atur PIN: izinkan transaksi hanya jika pin === ''? Lebih aman wajib atur PIN atau izinkan 6-digit setup
      return { ok: false, error: 'PIN Transaksi belum diatur. Atur PIN 6-digit di /wallet/backup.' };
    }
    if (verifyPinHash(pin, wallet.pinSalt, wallet.pinHash)) {
      if ((wallet.failedPinCount ?? 0) > 0) {
        setState((prev) => ({
          ...prev,
          wallets: prev.wallets.map((w) =>
            w.address === wallet.address ? { ...w, failedPinCount: 0, pinLockedUntilMs: undefined } : w
          ),
        }));
      }
      return { ok: true };
    }

    const nextFails = (wallet.failedPinCount ?? 0) + 1;
    let lockMs: number | undefined;
    let lockNote = '';
    if (nextFails >= 5) {
      lockMs = nowMs + 60 * 60 * 1000; // 1 jam
      lockNote = 'Salah PIN 5x — Akun dikunci 1 jam.';
    } else if (nextFails >= 3) {
      lockMs = nowMs + 15 * 60 * 1000; // 15 menit
      lockNote = 'Salah PIN 3x — Akun dikunci 15 menit.';
    }

    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === wallet.address
          ? { ...w, failedPinCount: nextFails, pinLockedUntilMs: lockMs ?? w.pinLockedUntilMs }
          : w
      ),
      securityLogs: appendSecLog(
        prev,
        lockMs ? 'PIN_LOCK' : 'PIN_FAIL',
        wallet.address,
        lockNote || `PIN transaksi salah (percobaan ke-${nextFails}).`,
        lockMs ? 'CRITICAL' : 'WARNING'
      ),
    }));
    return { ok: false, error: lockNote || `PIN salah (${nextFails}/3 sebelum kunci 15 menit).` };
  };

  const touchSessionActivity = () => {
    lastActivityRef.current = Date.now();
  };

  const lockSessionNow = () => {
    setSessionUnlocked(false);
    setState((prev) => ({
      ...prev,
      securityLogs: appendSecLog(
        prev,
        'SESSION_LOCK',
        activeWallet.address,
        'Sesi wallet dikunci secara manual oleh pengguna.',
        'INFO'
      ),
    }));
    pushToast('success', 'Sesi Wallet dikunci. Masukkan PIN untuk membuka.');
  };

  const unlockSessionWithPin = (pin: string): ActionResult => {
    const check = verifyPinOrRecordFailure(activeWallet, pin);
    if (!check.ok) {
      pushToast('error', check.error || 'PIN salah.');
      return { ok: false, message: check.error || 'PIN salah.' };
    }
    lastActivityRef.current = Date.now();
    setSessionUnlocked(true);
    pushToast('success', 'Sesi Wallet berhasil dibuka.');
    return { ok: true, message: 'Sesi terbuka.' };
  };

  const createWalletWithSeed = (
    label: string,
    pin: string
  ): ActionResult<{ wallet: WalletAccount; seedPhrase: string }> => {
    const cleanLabel = label.trim() || 'Wallet Baru';
    if (!/^\d{6}$/.test(pin)) {
      const msg = 'PIN transaksi wajib tepat 6 digit angka.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const seedPhrase = generateSeedPhrase12();
    const keys = deriveWalletKeysFromSeed(seedPhrase);
    const pinSalt = generateRandomSaltHex(16);
    const pinH = hashPin(pin, pinSalt);
    const encryptedSeed = encryptSeedPhrase(seedPhrase, pin, pinSalt);
    const nowIso = new Date().toISOString();

    const newWallet: WalletAccount = {
      address: keys.address,
      cosmosAddress: deriveCosmosAddress(keys.address),
      label: cleanLabel,
      role: 'User Wallet (infc1... 43-char)',
      balance: 0,
      balanceWorld: 0,
      balanceChain: 0,
      nonce: 0,
      pinHash: pinH,
      pinSalt,
      encryptedSeed,
      publicKeyHex: keys.publicKeyHex,
      signerTag: keys.signingKeyDigest,
      biometricEnabled: false,
      whitelist: [],
      dailyWithdrawnInfc: 0,
      dailyLimitDate: nowIso.slice(0, 10),
      dailyWithdrawLimitInfc: 500,
      isFrozen: false,
      isBanned: false,
      isFounder: false,
      ratingScore: 5.0,
      inftBalance: 0,
      atomBalance: 0,
      osmoBalance: 0,
      usdtBalance: 0,
      ethBalance: 0,
      solBalance: 0,
      btcBalance: 0,
    };

    setState((prev) => ({
      ...prev,
      activeWalletAddress: newWallet.address,
      wallets: [newWallet, ...prev.wallets],
      securityLogs: appendSecLog(
        prev,
        'LOGIN',
        newWallet.address,
        `Wallet baru "${cleanLabel}" dibuat dengan Seed Phrase 12 kata terenkripsi.`,
        'INFO'
      ),
    }));
    lastActivityRef.current = Date.now();
    setSessionUnlocked(true);
    const msg = `Wallet "${cleanLabel}" (${keys.address.slice(0, 14)}...) berhasil dibuat!`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: { wallet: newWallet, seedPhrase } };
  };

  const importWalletFromSeed = (
    seedPhrase: string,
    label: string,
    newPin: string
  ): ActionResult<WalletAccount> => {
    const val = validateSeedPhrase12(seedPhrase);
    if (!val.valid) {
      const msg = val.reason || 'Seed Phrase tidak valid';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!/^\d{6}$/.test(newPin)) {
      const msg = 'PIN baru wajib 6 digit angka.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const keys = deriveWalletKeysFromSeed(val.normalized);
    const pinSalt = generateRandomSaltHex(16);
    const pinH = hashPin(newPin, pinSalt);
    const encryptedSeed = encryptSeedPhrase(val.normalized, newPin, pinSalt);
    const existing = state.wallets.find((w) => w.address === keys.address);

    if (existing) {
      const updated: WalletAccount = {
        ...existing,
        label: label.trim() || existing.label,
        pinHash: pinH,
        pinSalt,
        encryptedSeed,
        publicKeyHex: keys.publicKeyHex,
        signerTag: keys.signingKeyDigest,
        failedPinCount: 0,
        pinLockedUntilMs: undefined,
      };
      setState((prev) => ({
        ...prev,
        activeWalletAddress: updated.address,
        wallets: prev.wallets.map((w) => (w.address === updated.address ? updated : w)),
        securityLogs: appendSecLog(
          prev,
          'LOGIN',
          updated.address,
          `Wallet ${updated.address} dipulihkan via Import Seed Phrase 12 kata (Saldo: ${updated.balance.toFixed(2)} INFC).`,
          'INFO'
        ),
      }));
      const msg = `Wallet dipulihkan! Saldo ${updated.balance.toLocaleString('id-ID')} INFC utuh.`;
      pushToast('success', msg);
      return { ok: true, message: msg, data: updated };
    }

    const restored: WalletAccount = {
      address: keys.address,
      cosmosAddress: deriveCosmosAddress(keys.address),
      label: label.trim() || 'Wallet Hasil Import',
      role: 'Imported Wallet (infc1... 43-char)',
      balance: 0,
      balanceWorld: 0,
      balanceChain: 0,
      nonce: 0,
      pinHash: pinH,
      pinSalt,
      encryptedSeed,
      publicKeyHex: keys.publicKeyHex,
      signerTag: keys.signingKeyDigest,
      biometricEnabled: false,
      whitelist: [],
      dailyWithdrawnInfc: 0,
      dailyLimitDate: new Date().toISOString().slice(0, 10),
      dailyWithdrawLimitInfc: 500,
      isFrozen: false,
      isBanned: false,
      isFounder: false,
      ratingScore: 5.0,
      inftBalance: 0,
      atomBalance: 0,
      osmoBalance: 0,
      usdtBalance: 0,
      ethBalance: 0,
      solBalance: 0,
      btcBalance: 0,
    };
    setState((prev) => ({
      ...prev,
      activeWalletAddress: restored.address,
      wallets: [restored, ...prev.wallets],
      securityLogs: appendSecLog(
        prev,
        'LOGIN',
        restored.address,
        `Wallet baru diimpor dari Seed Phrase 12 kata (${restored.address}).`,
        'INFO'
      ),
    }));
    const msg = `Seed Phrase valid! Wallet ${restored.address} berhasil diimpor.`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: restored };
  };

  const setupWalletPin = (pin: string, existingSeedPhrase?: string): ActionResult => {
    if (!/^\d{6}$/.test(pin)) {
      const msg = 'PIN transaksi harus tepat 6 digit angka.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const pinSalt = generateRandomSaltHex(16);
    const pinH = hashPin(pin, pinSalt);
    const seedToEncrypt = existingSeedPhrase || generateSeedPhrase12();
    const encryptedSeed = encryptSeedPhrase(seedToEncrypt, pin, pinSalt);
    const derived = deriveWalletKeysFromSeed(seedToEncrypt);

    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? {
              ...w,
              pinHash: pinH,
              pinSalt,
              encryptedSeed: w.encryptedSeed ? w.encryptedSeed : encryptedSeed,
              publicKeyHex: w.publicKeyHex ?? derived.publicKeyHex,
              signerTag: w.signerTag ?? derived.signingKeyDigest,
              failedPinCount: 0,
              pinLockedUntilMs: undefined,
            }
          : w
      ),
      securityLogs: appendSecLog(
        prev,
        'LOGIN',
        activeWallet.address,
        'PIN Transaksi 6-digit (SHA3-512 Hash) & Backup Seed terenkripsi diaktifkan.',
        'INFO'
      ),
    }));
    setSessionUnlocked(true);
    const msg = 'PIN Transaksi 6-digit berhasil diaktifkan & di-hash aman.';
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const changeWalletPin = (oldPin: string, newPin: string): ActionResult => {
    if (!/^\d{6}$/.test(newPin)) {
      const msg = 'PIN baru harus 6 digit angka.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const check = verifyPinOrRecordFailure(activeWallet, oldPin);
    if (!check.ok) {
      pushToast('error', check.error || 'PIN lama salah.');
      return { ok: false, message: check.error || 'PIN lama salah.' };
    }
    const oldSeed =
      activeWallet.encryptedSeed && activeWallet.pinSalt
        ? decryptSeedPhrase(activeWallet.encryptedSeed, oldPin, activeWallet.pinSalt)
        : null;
    const newSalt = generateRandomSaltHex(16);
    const newHash = hashPin(newPin, newSalt);
    const reEncrypted = oldSeed ? encryptSeedPhrase(oldSeed, newPin, newSalt) : activeWallet.encryptedSeed;
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, pinHash: newHash, pinSalt: newSalt, encryptedSeed: reEncrypted }
          : w
      ),
    }));
    const msg = 'PIN Transaksi berhasil diperbarui.';
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const revealSeedPhraseWithPin = (pin: string): ActionResult<string> => {
    const check = verifyPinOrRecordFailure(activeWallet, pin);
    if (!check.ok) {
      pushToast('error', check.error || 'PIN salah.');
      return { ok: false, message: check.error || 'PIN salah.' };
    }
    if (!activeWallet.encryptedSeed || !activeWallet.pinSalt) {
      const freshSeed = generateSeedPhrase12();
      const encryptedSeed = encryptSeedPhrase(freshSeed, pin, activeWallet.pinSalt!);
      setState((prev) => ({
        ...prev,
        wallets: prev.wallets.map((w) =>
          w.address === activeWallet.address ? { ...w, encryptedSeed } : w
        ),
      }));
      return { ok: true, message: 'Seed Phrase dibuka.', data: freshSeed };
    }
    const plain = decryptSeedPhrase(activeWallet.encryptedSeed, pin, activeWallet.pinSalt);
    if (!plain) {
      const msg = 'Gagal mendekripsi Seed Phrase.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    return { ok: true, message: 'Seed Phrase terdekripsi.', data: plain };
  };

  const toggleBiometric = (enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address ? { ...w, biometricEnabled: enabled } : w
      ),
    }));
    pushToast(
      'success',
      enabled
        ? 'Autentikasi Biometrik (Fingerprint / Face ID Simulasi) diaktifkan.'
        : 'Autentikasi Biometrik dimatikan.'
    );
  };

  const addWhitelistAddress = (address: string, label: string, pin: string): ActionResult => {
    const check = verifyPinOrRecordFailure(activeWallet, pin);
    if (!check.ok) {
      pushToast('error', check.error || 'PIN salah.');
      return { ok: false, message: check.error || 'PIN salah.' };
    }
    const cleanAddr = address.trim();
    const validAddr = isValidInfinityAddress(cleanAddr, { allowLegacyGenesis: true });
    if (!validAddr.valid) {
      const msg = validAddr.reason || 'Alamat INFC tidak valid';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (cleanAddr === activeWallet.address) {
      const msg = 'Tidak bisa menambahkan alamat sendiri ke Whitelist.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const current = activeWallet.whitelist ?? [];
    if (current.length >= 5) {
      const msg = 'Whitelist maksimal 5 alamat terpercaya.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (current.some((e) => e.address === cleanAddr)) {
      const msg = 'Alamat sudah ada di Whitelist.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? {
              ...w,
              whitelist: [
                ...(w.whitelist ?? []),
                { address: cleanAddr, label: label.trim() || 'Trusted', addedAt: new Date().toISOString() },
              ],
            }
          : w
      ),
    }));
    const msg = `Alamat ${cleanAddr.slice(0, 14)}... ditambahkan ke Whitelist.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const removeWhitelistAddress = (address: string): ActionResult => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address
          ? { ...w, whitelist: (w.whitelist ?? []).filter((e) => e.address !== address) }
          : w
      ),
    }));
    const msg = 'Alamat dihapus dari Whitelist.';
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const updateDailyWithdrawLimit = (newLimit: number, pin: string): ActionResult => {
    const check = verifyPinOrRecordFailure(activeWallet, pin);
    if (!check.ok) {
      pushToast('error', check.error || 'PIN salah.');
      return { ok: false, message: check.error || 'PIN salah.' };
    }
    const cleanLimit = roundInfc(newLimit);
    if (!Number.isFinite(cleanLimit) || cleanLimit < 100 || cleanLimit > 100_000) {
      const msg = 'Limit harian harus antara 100 – 100,000 INFC.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address ? { ...w, dailyWithdrawLimitInfc: cleanLimit } : w
      ),
      securityLogs: appendSecLog(
        prev,
        'LIMIT_CHANGE',
        activeWallet.address,
        `Limit withdraw harian diubah menjadi ${cleanLimit.toLocaleString('id-ID')} INFC.`,
        'WARNING'
      ),
    }));
    const msg = `Limit withdraw harian diperbarui menjadi ${cleanLimit.toLocaleString('id-ID')} INFC.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const panicFreezeAccount = (): ActionResult => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address ? { ...w, isFrozen: true } : w
      ),
      securityLogs: appendSecLog(
        prev,
        'FREEZE',
        activeWallet.address,
        'PANIC FREEZE diaktifkan! Semua transaksi keluar dinonaktifkan.',
        'CRITICAL'
      ),
    }));
    const msg = 'PANIC FREEZE AKTIF! Semua transaksi keluar diblokir.';
    pushToast('error', msg);
    return { ok: true, message: msg };
  };

  const unfreezeAccount = (pin: string, password: string, email: string): ActionResult => {
    if (!password.trim() || !email.includes('@')) {
      const msg = 'Password & Email valid wajib diisi untuk membuka Panic Freeze.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const check = verifyPinOrRecordFailure(activeWallet, pin);
    if (!check.ok) {
      pushToast('error', check.error || 'PIN salah.');
      return { ok: false, message: check.error || 'PIN salah.' };
    }
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === activeWallet.address ? { ...w, isFrozen: false } : w
      ),
      securityLogs: appendSecLog(
        prev,
        'UNFREEZE',
        activeWallet.address,
        `Panic Freeze dibuka setelah verifikasi PIN + Password + Email (${email.trim()}).`,
        'INFO'
      ),
    }));
    const msg = 'Akun berhasil dibuka kembali dari Panic Freeze.';
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const executeSecuredTransfer = (input: {
    toAddress: string;
    amount: number;
    memo: string;
    channel: 'WORLD' | 'CHAIN' | 'WITHDRAW';
    pin: string;
    confirmedCheck: boolean;
    useBiometric?: boolean;
  }): ActionResult<TxRecord> => {
    const cleanTo = input.toAddress.trim();
    const cleanAmount = roundInfc(input.amount);
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const todayStr = nowIso.slice(0, 10);

    if (activeWallet.isFrozen) {
      const msg = 'AKUN DIBEKUKAN (Panic Freeze). Semua transaksi keluar dinonaktifkan.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.isBanned) {
      const msg = 'Wallet Anda sedang dibanned oleh chain.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!input.confirmedCheck) {
      const msg = 'Wajib centang "Saya sudah cek alamat ini benar".';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const addrCheck = isValidInfinityAddress(cleanTo, { allowLegacyGenesis: true });
    if (!addrCheck.valid) {
      const msg = addrCheck.reason || 'Alamat INFC tidak valid';
      setState((prev) => ({
        ...prev,
        securityLogs: appendSecLog(prev, 'INVALID_ADDRESS', activeWallet.address, `${msg} (${cleanTo})`, 'WARNING'),
      }));
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (cleanTo === activeWallet.address) {
      const msg = 'Dilarang mengirim INFC ke alamat sendiri.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      const msg = 'Jumlah INFC wajib lebih dari 0.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    // Rate limit check: max 10 tx / minute
    if (activeWallet.rateLockedUntilMs && activeWallet.rateLockedUntilMs > nowMs) {
      const msg = 'Rate Limit Aktif (Spam Terdeteksi). Tunggu hingga 5 menit selesai.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const recent = (activeWallet.recentTxTimestamps ?? []).filter((ts) => nowMs - ts < 60_000);
    if (recent.length >= 10) {
      setState((prev) => ({
        ...prev,
        wallets: prev.wallets.map((w) =>
          w.address === activeWallet.address ? { ...w, rateLockedUntilMs: nowMs + 5 * 60_000 } : w
        ),
        securityLogs: appendSecLog(
          prev,
          'SPAM_DETECTED',
          activeWallet.address,
          'Spam Terdeteksi: >10 transaksi dalam 1 menit — wallet dikunci sementara 5 menit.',
          'CRITICAL'
        ),
      }));
      const msg = 'Spam Terdeteksi (>10 tx/menit). Akun dikunci 5 menit.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    // PIN / Biometric Check (Required for CHAIN / WITHDRAW or if PIN configured)
    if (input.channel !== 'WORLD' || activeWallet.pinHash) {
      if (!(input.useBiometric && activeWallet.biometricEnabled)) {
        const pinRes = verifyPinOrRecordFailure(activeWallet, input.pin);
        if (!pinRes.ok) {
          pushToast('error', pinRes.error || 'PIN transaksi salah.');
          return { ok: false, message: pinRes.error || 'PIN transaksi salah.' };
        }
      }
    }

    const isWorld = input.channel === 'WORLD';
    const feePct =
      input.channel === 'WITHDRAW'
        ? state.feeConfig.withdrawPct
        : input.channel === 'CHAIN'
        ? state.feeConfig.chainTransferPct
        : 0;
    const fee = isWorld ? 0 : roundInfc(Math.max(0.01, cleanAmount * (feePct / 100)));
    const totalDebit = roundInfc(cleanAmount + fee);

    if (isWorld && roundInfc(activeWallet.balanceWorld) < totalDebit) {
      const msg = `Saldo WORLD kurang (${activeWallet.balanceWorld.toFixed(2)} INFC). Bridge CHAIN -> WORLD dulu.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!isWorld && roundInfc(activeWallet.balanceChain) < totalDebit) {
      const msg = `Saldo CHAIN kurang (${activeWallet.balanceChain.toFixed(2)} INFC, butuh ${totalDebit.toFixed(2)} INFC). Bridge WORLD -> CHAIN dulu.`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    // Daily Withdraw Limit Check (default 500 INFC/day on WITHDRAW / CHAIN external)
    if (input.channel === 'WITHDRAW') {
      const sameDay = activeWallet.dailyLimitDate === todayStr;
      const usedToday = sameDay ? activeWallet.dailyWithdrawnInfc ?? 0 : 0;
      const limit = activeWallet.dailyWithdrawLimitInfc ?? 500;
      if (roundInfc(usedToday + cleanAmount) > limit) {
        const remain = Math.max(0, roundInfc(limit - usedToday));
        const msg = `Melebihi limit withdraw harian (${limit} INFC/hari). Sisa limit hari ini: ${remain.toFixed(2)} INFC.`;
        pushToast('error', msg);
        return { ok: false, message: msg };
      }
    }

    const nextNonce = (activeWallet.nonce ?? 0) + 1;
    // Anti-Replay & Double Spend check before entering Block
    if (state.txs.some((t) => t.from === activeWallet.address && t.nonce === nextNonce)) {
      const msg = `Anti-Double-Spend: Nonce #${nextNonce} sudah pernah diproses.`;
      setState((prev) => ({
        ...prev,
        securityLogs: appendSecLog(prev, 'DOUBLE_SPEND_BLOCKED', activeWallet.address, msg, 'CRITICAL'),
      }));
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const isWhitelisted = (activeWallet.whitelist ?? []).some((e) => e.address === cleanTo);
    const shouldDelay10Min = input.channel === 'WITHDRAW' && !isWhitelisted;
    const prefix = input.channel === 'WITHDRAW' ? 'WD' : 'TRX';
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash(
      prefix,
      `${nextHeight}:${activeWallet.address}:${cleanTo}:${cleanAmount}:${nextNonce}:${nowIso}`
    );
    const signature = signChainTransaction({
      from: activeWallet.address,
      to: cleanTo,
      amount: cleanAmount,
      nonce: nextNonce,
      type: input.channel === 'WORLD' ? 'WORLD' : 'CHAIN',
      signerTag: activeWallet.signerTag || hashPqcSha3512(activeWallet.address, 'SIGNER-V3'),
    });

    const txRecord: TxRecord = {
      txHash,
      blockNumber: nextHeight,
      timestamp: nowIso,
      type: input.channel === 'WORLD' ? 'WORLD' : 'CHAIN',
      from: activeWallet.address,
      to: cleanTo,
      amount: cleanAmount,
      fee,
      nonce: nextNonce,
      status: shouldDelay10Min ? 'Pending' : 'Confirmed',
      confirmations: shouldDelay10Min ? 0 : 6,
      signature,
      executeAfterMs: shouldDelay10Min ? nowMs + 10 * 60_000 : undefined,
      sha3512Digest: hashPqcSha3512(`${txHash}:${signature}`),
      pqcVerified: true,
      memo: shouldDelay10Min
        ? `${input.memo || 'Withdraw Chain'} (Delay 10m — Non-Whitelist)`
        : input.memo || `Transfer ${input.channel} INFC`,
    };

    setState((prev) => {
      const prevHash = prev.blocks[0]?.hash ?? 'GENESIS-00000000000000000000000000000000';
      const merkleRoot = computeMerkleRoot([txHash]);
      const blockHash = computeBlockHash({
        height: nextHeight,
        previousHash: prevHash,
        merkleRoot,
        proposer: 'KOSASIH Genesis',
        txCount: 1,
        totalFee: fee,
        timestamp: nowIso,
      });
      const newBlock: BlockSummary = {
        height: nextHeight,
        previousHash: prevHash,
        hash: blockHash,
        merkleRoot,
        proposer: 'KOSASIH Genesis',
        txCount: 1,
        totalFee: fee,
        tps: prev.tps,
        blockTimeMs: 3000,
        finalityMs: isWorld ? 120 : 620,
        sha3512Root: hashPqcSha3512(`${nextHeight}:${merkleRoot}`),
        timestamp: nowIso,
      };

      const exists = prev.wallets.some((w) => w.address === cleanTo);
      const nextWallets = prev.wallets.map((w) => {
        if (w.address === activeWallet.address) {
          const nextWorld = isWorld ? roundInfc(w.balanceWorld - totalDebit) : w.balanceWorld;
          const nextChain = !isWorld ? roundInfc(w.balanceChain - totalDebit) : w.balanceChain;
          const usedToday = w.dailyLimitDate === todayStr ? w.dailyWithdrawnInfc ?? 0 : 0;
          return {
            ...w,
            nonce: nextNonce,
            balanceWorld: nextWorld,
            balanceChain: nextChain,
            balance: roundInfc(nextWorld + nextChain),
            dailyLimitDate: todayStr,
            dailyWithdrawnInfc:
              input.channel === 'WITHDRAW' ? roundInfc(usedToday + cleanAmount) : usedToday,
            recentTxTimestamps: [...recent, nowMs],
          };
        }
        if (w.address === cleanTo && !shouldDelay10Min) {
          const nextWorld = isWorld ? roundInfc(w.balanceWorld + cleanAmount) : w.balanceWorld;
          const nextChain = !isWorld ? roundInfc(w.balanceChain + cleanAmount) : w.balanceChain;
          return {
            ...w,
            balanceWorld: nextWorld,
            balanceChain: nextChain,
            balance: roundInfc(nextWorld + nextChain),
          };
        }
        return w;
      });
      if (!exists && !shouldDelay10Min) {
        nextWallets.push({
          address: cleanTo,
          cosmosAddress: deriveCosmosAddress(cleanTo),
          label: `Wallet (${cleanTo.slice(0, 12)}...)`,
          role: 'Chain User',
          balance: cleanAmount,
          balanceWorld: isWorld ? cleanAmount : 0,
          balanceChain: !isWorld ? cleanAmount : 0,
          nonce: 0,
          whitelist: [],
          dailyWithdrawnInfc: 0,
          dailyWithdrawLimitInfc: 500,
          isFrozen: false,
          isBanned: false,
          isFounder: false,
          inftBalance: 0,
          atomBalance: 0,
          osmoBalance: 0,
          usdtBalance: 0,
          ethBalance: 0,
          solBalance: 0,
          btcBalance: 0,
        });
      }
      const halfFee = roundInfc(fee * 0.5);
      const kasHalf = roundInfc(fee - halfFee);
      return {
        ...prev,
        blockHeight: nextHeight,
        wallets: nextWallets,
        blocks: [newBlock, ...prev.blocks.slice(0, 49)],
        txs: [txRecord, ...prev.txs],
        tokenomics: {
          ...prev.tokenomics,
          validatorFeePoolInfc: roundInfc(prev.tokenomics.validatorFeePoolInfc + halfFee),
          kasChainCollectedFeeInfc: roundInfc(prev.tokenomics.kasChainCollectedFeeInfc + kasHalf),
          totalFeeCollectedInfc: roundInfc(prev.tokenomics.totalFeeCollectedInfc + fee),
        },
      };
    });

    const msg = shouldDelay10Min
      ? `Withdraw ${cleanAmount.toFixed(2)} INFC berstatus Pending (delay keamanan 10 menit non-whitelist) · ${txHash}`
      : `Transaksi ${cleanAmount.toFixed(2)} INFC (${input.channel}) Confirmed · ${txHash}`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: txRecord };
  };

  const processDelayedTx = (txHash: string, bypassWaitSim = false): ActionResult => {
    const target = state.txs.find((t) => t.txHash === txHash && t.status === 'Pending');
    if (!target) {
      return { ok: false, message: 'Transaksi Pending tidak ditemukan.' };
    }
    if (!bypassWaitSim && target.executeAfterMs && Date.now() < target.executeAfterMs) {
      const mins = Math.ceil((target.executeAfterMs - Date.now()) / 60_000);
      return { ok: false, message: `Masih dalam masa delay keamanan (${mins} menit tersisa).` };
    }
    setState((prev) => {
      const exists = prev.wallets.some((w) => w.address === target.to);
      const nextWallets = prev.wallets.map((w) => {
        if (w.address !== target.to) return w;
        const nextChain = roundInfc(w.balanceChain + target.amount);
        return { ...w, balanceChain: nextChain, balance: roundInfc(w.balanceWorld + nextChain) };
      });
      if (!exists) {
        nextWallets.push({
          address: target.to,
          cosmosAddress: deriveCosmosAddress(target.to),
          label: `Wallet (${target.to.slice(0, 12)}...)`,
          role: 'Chain User',
          balance: target.amount,
          balanceWorld: 0,
          balanceChain: target.amount,
          nonce: 0,
          whitelist: [],
          dailyWithdrawnInfc: 0,
          dailyWithdrawLimitInfc: 500,
          isFrozen: false,
          isBanned: false,
          isFounder: false,
          inftBalance: 0,
          atomBalance: 0,
          osmoBalance: 0,
          usdtBalance: 0,
          ethBalance: 0,
          solBalance: 0,
          btcBalance: 0,
        });
      }
      return {
        ...prev,
        wallets: nextWallets,
        txs: prev.txs.map((t) =>
          t.txHash === txHash ? { ...t, status: 'Confirmed', confirmations: 6 } : t
        ),
      };
    });
    const msg = `Transaksi ${txHash} sekarang Confirmed (6/6 Konfirmasi)!`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const bridgeWorldChain = (
    direction: 'WORLD_TO_CHAIN' | 'CHAIN_TO_WORLD',
    amount: number,
    pin?: string
  ): ActionResult<TxRecord> => {
    const cleanAmount = roundInfc(amount);
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      const msg = 'Jumlah Bridge tidak valid.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.isFrozen) {
      const msg = 'Akun dibekukan (Panic Freeze).';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.pinHash && pin !== undefined) {
      const p = verifyPinOrRecordFailure(activeWallet, pin);
      if (!p.ok) {
        pushToast('error', p.error || 'PIN salah.');
        return { ok: false, message: p.error || 'PIN salah.' };
      }
    }
    if (direction === 'WORLD_TO_CHAIN' && roundInfc(activeWallet.balanceWorld) < cleanAmount) {
      const msg = `Saldo WORLD tidak cukup (${activeWallet.balanceWorld.toFixed(2)} INFC).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (direction === 'CHAIN_TO_WORLD' && roundInfc(activeWallet.balanceChain) < cleanAmount) {
      const msg = `Saldo CHAIN tidak cukup (${activeWallet.balanceChain.toFixed(2)} INFC).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }

    const nextNonce = (activeWallet.nonce ?? 0) + 1;
    const nextHeight = state.blockHeight + 1;
    const nowIso = new Date().toISOString();
    const txHash = deriveInfinityTxHash('BR', `${nextHeight}:${direction}:${cleanAmount}:${nowIso}`);
    const signature = signChainTransaction({
      from: activeWallet.address,
      to: activeWallet.address,
      amount: cleanAmount,
      nonce: nextNonce,
      type: 'BRIDGE',
      signerTag: activeWallet.signerTag || hashPqcSha3512(activeWallet.address, 'SIGNER-BRIDGE'),
    });

    const txRecord: TxRecord = {
      txHash,
      blockNumber: nextHeight,
      timestamp: nowIso,
      type: 'BRIDGE',
      from: activeWallet.address,
      to: activeWallet.address,
      amount: cleanAmount,
      fee: 0,
      nonce: nextNonce,
      status: 'Confirmed',
      confirmations: 6,
      signature,
      sha3512Digest: hashPqcSha3512(txHash),
      pqcVerified: true,
      memo:
        direction === 'WORLD_TO_CHAIN'
          ? `[BRIDGE] WORLD → CHAIN (${cleanAmount.toFixed(2)} INFC · Fee 0)`
          : `[BRIDGE] CHAIN → WORLD (${cleanAmount.toFixed(2)} INFC · Fee 0)`,
    };

    setState((prev) => {
      const prevHash = prev.blocks[0]?.hash ?? 'GENESIS-00000000000000000000000000000000';
      const merkleRoot = computeMerkleRoot([txHash]);
      return {
        ...prev,
        blockHeight: nextHeight,
        wallets: prev.wallets.map((w) => {
          if (w.address !== activeWallet.address) return w;
          const nextWorld =
            direction === 'WORLD_TO_CHAIN'
              ? roundInfc(w.balanceWorld - cleanAmount)
              : roundInfc(w.balanceWorld + cleanAmount);
          const nextChain =
            direction === 'WORLD_TO_CHAIN'
              ? roundInfc(w.balanceChain + cleanAmount)
              : roundInfc(w.balanceChain - cleanAmount);
          return {
            ...w,
            nonce: nextNonce,
            balanceWorld: nextWorld,
            balanceChain: nextChain,
            balance: roundInfc(nextWorld + nextChain),
          };
        }),
        blocks: [
          {
            height: nextHeight,
            previousHash: prevHash,
            hash: computeBlockHash({
              height: nextHeight,
              previousHash: prevHash,
              merkleRoot,
              proposer: 'KOSASIH Genesis',
              txCount: 1,
              totalFee: 0,
              timestamp: nowIso,
            }),
            merkleRoot,
            proposer: 'KOSASIH Genesis',
            txCount: 1,
            totalFee: 0,
            tps: prev.tps,
            blockTimeMs: 3000,
            finalityMs: 420,
            sha3512Root: hashPqcSha3512(`${nextHeight}:${merkleRoot}`),
            timestamp: nowIso,
          },
          ...prev.blocks.slice(0, 49),
        ],
        txs: [txRecord, ...prev.txs],
      };
    });
    const msg = `Bridge ${direction === 'WORLD_TO_CHAIN' ? 'WORLD → CHAIN' : 'CHAIN → WORLD'} ${cleanAmount.toFixed(2)} INFC berhasil (Fee 0 · Total Saldo Tetap Sama) · ${txHash}`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: txRecord };
  };

  const stakeChain = (
    planDays: 7 | 30 | 90,
    amount: number,
    pin?: string
  ): ActionResult<ChainStakePosition> => {
    const cleanAmount = roundInfc(amount);
    if (activeWallet.pinHash && pin !== undefined) {
      const p = verifyPinOrRecordFailure(activeWallet, pin);
      if (!p.ok) {
        pushToast('error', p.error || 'PIN salah.');
        return { ok: false, message: p.error || 'PIN salah.' };
      }
    }
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0 || roundInfc(activeWallet.balance) < cleanAmount) {
      const msg = 'Saldo tidak cukup untuk Staking.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const interestPct = planDays === 90 ? 25 : planDays === 30 ? 8 : 2;
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('TRX', `stake:${planDays}:${cleanAmount}:${nowIso}`);
    const entry: ChainStakePosition = {
      id: `stk-${nowMs}`,
      ownerAddress: activeWallet.address,
      planDays,
      interestPct,
      principalInfc: cleanAmount,
      accruedInterestInfc: roundInfc(cleanAmount * (interestPct / 100)),
      startedAt: nowIso,
      unlocksAt: new Date(nowMs + planDays * 86_400_000).toISOString(),
      status: 'ACTIVE',
    };
    setState((prev) => {
      const prevHash = prev.blocks[0]?.hash ?? 'GENESIS-00000000000000000000000000000000';
      const merkleRoot = computeMerkleRoot([txHash]);
      return {
        ...prev,
        blockHeight: nextHeight,
        wallets: prev.wallets.map((w) => {
          if (w.address !== activeWallet.address) return w;
          const deductChain = Math.min(w.balanceChain, cleanAmount);
          const deductWorld = roundInfc(cleanAmount - deductChain);
          const nextChain = roundInfc(w.balanceChain - deductChain);
          const nextWorld = roundInfc(w.balanceWorld - deductWorld);
          return {
            ...w,
            balanceChain: nextChain,
            balanceWorld: nextWorld,
            balance: roundInfc(nextChain + nextWorld),
          };
        }),
        chainStakes: [entry, ...(prev.chainStakes ?? [])],
        blocks: [
          {
            height: nextHeight,
            previousHash: prevHash,
            hash: computeBlockHash({
              height: nextHeight,
              previousHash: prevHash,
              merkleRoot,
              proposer: 'KOSASIH Genesis',
              txCount: 1,
              totalFee: 0,
              timestamp: nowIso,
            }),
            merkleRoot,
            proposer: 'KOSASIH Genesis',
            txCount: 1,
            totalFee: 0,
            tps: prev.tps,
            blockTimeMs: 3000,
            finalityMs: 520,
            sha3512Root: hashPqcSha3512(`${nextHeight}:${merkleRoot}`),
            timestamp: nowIso,
          },
          ...prev.blocks.slice(0, 49),
        ],
        txs: [
          {
            txHash,
            blockNumber: nextHeight,
            timestamp: nowIso,
            type: 'STAKING',
            from: activeWallet.address,
            to: 'x/staking:pool',
            amount: cleanAmount,
            fee: 0,
            status: 'Confirmed',
            confirmations: 6,
            sha3512Digest: hashPqcSha3512(txHash),
            pqcVerified: true,
            memo: `[STAKING] Kunci ${cleanAmount.toFixed(2)} INFC (${planDays} Hari · Bunga ${interestPct}%)`,
          },
          ...prev.txs,
        ],
      };
    });
    const msg = `Staking ${cleanAmount.toFixed(2)} INFC (${planDays} Hari · ${interestPct}%) tercatat di Block #${nextHeight}.`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: entry };
  };

  const cancelStakeChain = (stakeId: string, pin?: string): ActionResult => {
    const entry = (state.chainStakes ?? []).find((s) => s.id === stakeId && s.status === 'ACTIVE');
    if (!entry) return { ok: false, message: 'Posisi Staking aktif tidak ditemukan.' };
    if (activeWallet.pinHash && pin !== undefined) {
      const p = verifyPinOrRecordFailure(activeWallet, pin);
      if (!p.ok) {
        pushToast('error', p.error || 'PIN salah.');
        return { ok: false, message: p.error || 'PIN salah.' };
      }
    }
    const penalty = roundInfc(entry.principalInfc * 0.05); // Penalti 5%
    const returned = roundInfc(entry.principalInfc - penalty);
    const nowIso = new Date().toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('TRX', `cancel-stake:${stakeId}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      chainStakes: (prev.chainStakes ?? []).map((s) =>
        s.id === stakeId ? { ...s, status: 'CANCELLED' } : s
      ),
      wallets: prev.wallets.map((w) => {
        if (w.address !== entry.ownerAddress) return w;
        const nextWorld = roundInfc(w.balanceWorld + returned);
        return { ...w, balanceWorld: nextWorld, balance: roundInfc(nextWorld + w.balanceChain) };
      }),
      tokenomics: {
        ...prev.tokenomics,
        kasChainCollectedFeeInfc: roundInfc(prev.tokenomics.kasChainCollectedFeeInfc + penalty),
      },
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'STAKING',
          from: 'x/staking:pool',
          to: entry.ownerAddress,
          amount: returned,
          fee: penalty,
          status: 'Confirmed',
          confirmations: 6,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `[STAKING] Batalkan Awal (Penalti 5%: ${penalty.toFixed(2)} INFC → Kas)`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Staking dibatalkan awal. Diterima ${returned.toFixed(2)} INFC ke Saldo WORLD (Penalti 5%: ${penalty.toFixed(2)} INFC).`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const lockVaultChain = (amount: number, pin?: string): ActionResult<ChainVaultPosition> => {
    const cleanAmount = roundInfc(amount);
    if (activeWallet.pinHash && pin !== undefined) {
      const p = verifyPinOrRecordFailure(activeWallet, pin);
      if (!p.ok) {
        pushToast('error', p.error || 'PIN salah.');
        return { ok: false, message: p.error || 'PIN salah.' };
      }
    }
    if (!Number.isFinite(cleanAmount) || cleanAmount < 1000) {
      const msg = 'Vault minimal 1.000 INFC (180 Hari · 40%).';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (roundInfc(activeWallet.balance) < cleanAmount) {
      const msg = 'Saldo tidak cukup untuk mengunci Vault.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('TRX', `vault:${cleanAmount}:${nowIso}`);
    const vaultEntry: ChainVaultPosition = {
      id: `vlt-${nowMs}`,
      ownerAddress: activeWallet.address,
      principalInfc: cleanAmount,
      interestPct: 40,
      startedAt: nowIso,
      unlocksAt: new Date(nowMs + 180 * 86_400_000).toISOString(),
      status: 'LOCKED',
    };
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      chainVaults: [vaultEntry, ...(prev.chainVaults ?? [])],
      wallets: prev.wallets.map((w) => {
        if (w.address !== activeWallet.address) return w;
        const deductChain = Math.min(w.balanceChain, cleanAmount);
        const deductWorld = roundInfc(cleanAmount - deductChain);
        const nextChain = roundInfc(w.balanceChain - deductChain);
        const nextWorld = roundInfc(w.balanceWorld - deductWorld);
        return {
          ...w,
          balanceChain: nextChain,
          balanceWorld: nextWorld,
          balance: roundInfc(nextChain + nextWorld),
        };
      }),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'VAULT',
          from: activeWallet.address,
          to: 'x/vault:sovereign',
          amount: cleanAmount,
          fee: 0,
          status: 'Confirmed',
          confirmations: 6,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `[VAULT] Lock ${cleanAmount.toFixed(2)} INFC (180 Hari · 40% · VAULT MEMBER)`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Vault ${cleanAmount.toFixed(2)} INFC terkunci 180 Hari (Badge VAULT MEMBER aktif)!`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: vaultEntry };
  };

  const forceOpenVault = (vaultId: string, pin?: string): ActionResult => {
    const entry = (state.chainVaults ?? []).find((v) => v.id === vaultId && v.status === 'LOCKED');
    if (!entry) return { ok: false, message: 'Vault aktif tidak ditemukan.' };
    if (activeWallet.pinHash && pin !== undefined) {
      const p = verifyPinOrRecordFailure(activeWallet, pin);
      if (!p.ok) {
        pushToast('error', p.error || 'PIN salah.');
        return { ok: false, message: p.error || 'PIN salah.' };
      }
    }
    const penalty = roundInfc(entry.principalInfc * 0.1); // Penalti 10%
    const returned = roundInfc(entry.principalInfc - penalty);
    const nowIso = new Date().toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('TRX', `force-vault:${vaultId}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      chainVaults: (prev.chainVaults ?? []).map((v) =>
        v.id === vaultId ? { ...v, status: 'FORCE_OPENED' } : v
      ),
      wallets: prev.wallets.map((w) => {
        if (w.address !== entry.ownerAddress) return w;
        const nextChain = roundInfc(w.balanceChain + returned);
        return { ...w, balanceChain: nextChain, balance: roundInfc(w.balanceWorld + nextChain) };
      }),
      tokenomics: {
        ...prev.tokenomics,
        kasChainCollectedFeeInfc: roundInfc(prev.tokenomics.kasChainCollectedFeeInfc + penalty),
      },
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'VAULT',
          from: 'x/vault:sovereign',
          to: entry.ownerAddress,
          amount: returned,
          fee: penalty,
          status: 'Confirmed',
          confirmations: 6,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `[VAULT] Buka Paksa (Penalti 10%: ${penalty.toFixed(2)} INFC → Kas Chain)`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Vault dibuka paksa. Diterima ${returned.toFixed(2)} INFC (Penalti 10%: ${penalty.toFixed(2)} INFC).`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const borrowChainLoan = (
    collateralInfc: number,
    tenorDays: 7 | 30,
    pin?: string
  ): ActionResult<ChainLoanPosition> => {
    const cleanColl = roundInfc(collateralInfc);
    if (activeWallet.pinHash && pin !== undefined) {
      const p = verifyPinOrRecordFailure(activeWallet, pin);
      if (!p.ok) {
        pushToast('error', p.error || 'PIN salah.');
        return { ok: false, message: p.error || 'PIN salah.' };
      }
    }
    if (!Number.isFinite(cleanColl) || cleanColl < 100 || roundInfc(activeWallet.balance) < cleanColl) {
      const msg = 'Jaminan minimal 100 INFC & saldo harus mencukupi.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const borrowedInfc = roundInfc(cleanColl * 0.5); // 50% LTV (Jamin 1000 -> Pinjam 500)
    const interestRate = tenorDays === 30 ? 4.0 : 1.0; // 1% / 7 hari
    const totalDueInfc = roundInfc(borrowedInfc * (1 + interestRate / 100));
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('TRX', `loan:${cleanColl}:${nowIso}`);
    const loan: ChainLoanPosition = {
      id: `loan-${nowMs}`,
      borrowerAddress: activeWallet.address,
      collateralInfc: cleanColl,
      borrowedInfc,
      interestPct: interestRate,
      tenorDays,
      totalDueInfc,
      createdAt: nowIso,
      dueAt: new Date(nowMs + tenorDays * 86_400_000).toISOString(),
      status: 'ACTIVE',
    };
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      chainLoans: [loan, ...(prev.chainLoans ?? [])],
      wallets: prev.wallets.map((w) => {
        if (w.address !== activeWallet.address) return w;
        const deductChain = Math.min(w.balanceChain, cleanColl);
        const deductWorld = roundInfc(cleanColl - deductChain);
        const nextChain = roundInfc(w.balanceChain - deductChain);
        const nextWorld = roundInfc(w.balanceWorld - deductWorld + borrowedInfc);
        return {
          ...w,
          balanceChain: nextChain,
          balanceWorld: nextWorld,
          balance: roundInfc(nextChain + nextWorld),
        };
      }),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'PINJAMAN',
          from: activeWallet.address,
          to: 'x/loan:collateral_vault',
          amount: borrowedInfc,
          fee: 0,
          status: 'Confirmed',
          confirmations: 6,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `[PINJAMAN] Jamin ${cleanColl.toFixed(2)} INFC → Pinjam ${borrowedInfc.toFixed(2)} INFC (${tenorDays}h)`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Pinjaman ${borrowedInfc.toFixed(2)} INFC cair ke Saldo WORLD (Jaminan ${cleanColl.toFixed(2)} INFC terkunci).`;
    pushToast('success', msg);
    return { ok: true, message: msg, data: loan };
  };

  const repayChainLoan = (loanId: string, pin?: string): ActionResult => {
    const loan = (state.chainLoans ?? []).find((l) => l.id === loanId && l.status === 'ACTIVE');
    if (!loan) return { ok: false, message: 'Pinjaman aktif tidak ditemukan.' };
    if (activeWallet.pinHash && pin !== undefined) {
      const p = verifyPinOrRecordFailure(activeWallet, pin);
      if (!p.ok) {
        pushToast('error', p.error || 'PIN salah.');
        return { ok: false, message: p.error || 'PIN salah.' };
      }
    }
    if (roundInfc(activeWallet.balance) < loan.totalDueInfc) {
      const msg = `Saldo kurang untuk melunasi pinjaman (${loan.totalDueInfc.toFixed(2)} INFC).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nowIso = new Date().toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('TRX', `repay:${loanId}:${nowIso}`);
    const interestFee = roundInfc(loan.totalDueInfc - loan.borrowedInfc);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      chainLoans: (prev.chainLoans ?? []).map((l) =>
        l.id === loanId ? { ...l, status: 'REPAID' } : l
      ),
      wallets: prev.wallets.map((w) => {
        if (w.address !== loan.borrowerAddress) return w;
        const deductWorld = Math.min(w.balanceWorld, loan.totalDueInfc);
        const deductChain = roundInfc(loan.totalDueInfc - deductWorld);
        const nextWorld = roundInfc(w.balanceWorld - deductWorld);
        const nextChain = roundInfc(w.balanceChain - deductChain + loan.collateralInfc);
        return {
          ...w,
          balanceWorld: nextWorld,
          balanceChain: nextChain,
          balance: roundInfc(nextWorld + nextChain),
        };
      }),
      tokenomics: {
        ...prev.tokenomics,
        kasChainCollectedFeeInfc: roundInfc(prev.tokenomics.kasChainCollectedFeeInfc + interestFee),
      },
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'PINJAMAN',
          from: loan.borrowerAddress,
          to: 'x/loan:repay',
          amount: loan.totalDueInfc,
          fee: interestFee,
          status: 'Confirmed',
          confirmations: 6,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `[PINJAMAN] Lunas ${loan.totalDueInfc.toFixed(2)} INFC · Jaminan ${loan.collateralInfc.toFixed(2)} INFC dikembalikan`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Pinjaman lunas! Jaminan ${loan.collateralInfc.toFixed(2)} INFC dikembalikan ke Saldo CHAIN.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const defaultSeizeLoan = (loanId: string): ActionResult => {
    const loan = (state.chainLoans ?? []).find((l) => l.id === loanId && l.status === 'ACTIVE');
    if (!loan) return { ok: false, message: 'Pinjaman tidak ditemukan.' };
    const nowIso = new Date().toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('TRX', `seize:${loanId}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      chainLoans: (prev.chainLoans ?? []).map((l) =>
        l.id === loanId ? { ...l, status: 'DEFAULTED_SEIZED' } : l
      ),
      tokenomics: {
        ...prev.tokenomics,
        kasChainCollectedFeeInfc: roundInfc(
          prev.tokenomics.kasChainCollectedFeeInfc + loan.collateralInfc
        ),
      },
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'PINJAMAN',
          from: loan.borrowerAddress,
          to: 'x/kas:seized_collateral',
          amount: loan.collateralInfc,
          fee: 0,
          status: 'Confirmed',
          confirmations: 6,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `[PINJAMAN] Gagal Bayar — Jaminan ${loan.collateralInfc.toFixed(2)} INFC disita ke Kas Chain`,
        },
        ...prev.txs,
      ],
    }));
    const msg = `Gagal bayar: Jaminan ${loan.collateralInfc.toFixed(2)} INFC disita otomatis ke Kas Chain.`;
    pushToast('error', msg);
    return { ok: true, message: msg };
  };

  const applyAsTrustedValidator = (moniker: string): ActionResult => {
    const cleanMoniker = moniker.trim();
    if (!cleanMoniker) {
      const msg = 'Nama validator wajib diisi.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const userVaultTotal = (state.chainVaults ?? [])
      .filter((v) => v.ownerAddress === activeWallet.address && v.status === 'LOCKED')
      .reduce((s, v) => s + v.principalInfc, 0);
    const rating = activeWallet.ratingScore ?? 4.9;
    if (userVaultTotal < 10_000) {
      const msg = `Syarat ditolak: Butuh minimal 10.000 INFC terkunci di Vault (saat ini: ${userVaultTotal.toLocaleString('id-ID')} INFC).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (rating < 4.8) {
      const msg = `Syarat ditolak: Rating minimal 4.8 (saat ini: ${rating}).`;
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (activeWallet.isBanned) {
      const msg = 'Syarat ditolak: Wallet pernah di-Banned.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const trustedCount = state.validators.filter(
      (v) => !v.isFounder && v.status !== 'REMOVED'
    ).length;
    if (trustedCount >= 5) {
      const msg = 'Slot Validator Terpercaya penuh (Max 1 Founder + 4 Validator Terpercaya di Fase v3.0.0).';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const opAddr = `infcvaloper1${activeWallet.address.slice(5, 22)}`;
    if (state.validators.some((v) => v.operatorAddress === opAddr && v.status !== 'REMOVED')) {
      const msg = 'Wallet Anda sudah terdaftar sebagai Validator.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const newNode = {
      operatorAddress: opAddr,
      ownerAddress: activeWallet.address,
      moniker: cleanMoniker,
      pqcAlgorithm: 'ML-DSA-65 (Simulasi)',
      commissionRate: 5,
      apy: 15,
      uptimePct: 100,
      votingPower: Math.round(userVaultTotal * 100),
      blocksValidated: 0,
      lastActiveAt: new Date().toISOString(),
      offlineDays: 0,
      isFounder: false,
      stakedByUser: 0,
      pendingReward: 0,
      status: 'BONDED' as const,
    };
    setState((prev) => ({
      ...prev,
      validators: [...prev.validators, newNode],
    }));
    const msg = `Validator "${cleanMoniker}" aktif sebagai Validator Terpercaya!`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const removeTrustedValidator = (operatorAddress: string): ActionResult => {
    if (activeWallet.address !== FOUNDER_ADDRESS) {
      const msg = 'AKSES DITOLAK: Hanya Founder Kosasihg88 yang bisa mencopot validator.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const target = state.validators.find((v) => v.operatorAddress === operatorAddress);
    if (!target || target.isFounder) {
      const msg = 'Validator tidak ditemukan atau Validator Utama Founder tidak dapat dicopot.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    setState((prev) => ({
      ...prev,
      validators: prev.validators.map((v) =>
        v.operatorAddress === operatorAddress ? { ...v, status: 'REMOVED' } : v
      ),
      adminLogs: [
        {
          id: `adm-${Date.now()}`,
          actor: FOUNDER_USERNAME,
          action: 'REMOVE_VALIDATOR',
          target: `${target.moniker} (${operatorAddress})`,
          amountInfc: 0,
          reason: 'Pencopotan Validator oleh Founder Kosasihg88',
          timestamp: new Date().toISOString(),
        },
        ...(prev.adminLogs ?? []),
      ],
    }));
    const msg = `Validator "${target.moniker}" berhasil dicopot.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const distributeValidatorRewards = (): ActionResult => {
    const activeVals = state.validators.filter((v) => v.status === 'BONDED');
    if (activeVals.length === 0) {
      return { ok: false, message: 'Tidak ada validator aktif.' };
    }
    const weeklyPool = roundInfc(state.tokenomics.totalFeeCollectedInfc * 0.005);
    const distributable = Math.max(0.05, Math.min(weeklyPool, state.tokenomics.validatorFeePoolInfc));
    const perVal = roundInfc(distributable / activeVals.length);
    const totalDistributed = roundInfc(perVal * activeVals.length);
    setState((prev) => ({
      ...prev,
      validators: prev.validators.map((v) =>
        v.status === 'BONDED' ? { ...v, pendingReward: roundInfc(v.pendingReward + perVal) } : v
      ),
      tokenomics: {
        ...prev.tokenomics,
        validatorFeePoolInfc: Math.max(0, roundInfc(prev.tokenomics.validatorFeePoolInfc - totalDistributed)),
      },
      validatorRewardLogs: [
        {
          id: `vrew-${Date.now()}`,
          totalFeePoolInfc: prev.tokenomics.totalFeeCollectedInfc,
          distributedInfc: totalDistributed,
          activeValidatorsCount: activeVals.length,
          perValidatorInfc: perVal,
          timestamp: new Date().toISOString(),
        },
        ...(prev.validatorRewardLogs ?? []),
      ],
    }));
    const msg = `Reward 0.5% Fee Mingguan (${totalDistributed.toFixed(2)} INFC) dibagi rata ke ${activeVals.length} validator aktif (${perVal.toFixed(2)} INFC/validator).`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const checkOfflineValidators7Days = (): ActionResult => {
    const toRemove = state.validators.filter(
      (v) => !v.isFounder && (v.offlineDays ?? 0) >= 7 && v.status !== 'REMOVED'
    );
    if (toRemove.length === 0) {
      const msg = 'Seluruh validator aktif (<7 hari offline). Tidak ada pencopotan otomatis.';
      pushToast('success', msg);
      return { ok: true, message: msg };
    }
    setState((prev) => ({
      ...prev,
      validators: prev.validators.map((v) =>
        !v.isFounder && (v.offlineDays ?? 0) >= 7 ? { ...v, status: 'REMOVED' } : v
      ),
    }));
    const msg = `${toRemove.length} validator offline >= 7 hari dicopot otomatis.`;
    pushToast('error', msg);
    return { ok: true, message: msg };
  };

  const adminMintInfc = (toAddress: string, amount: number, reason: string): ActionResult => {
    if (activeWallet.address !== FOUNDER_ADDRESS) {
      const msg = 'AKSES DITOLAK: Hanya Founder Kosasihg88 yang berhak Mint.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (!reason.trim()) {
      const msg = 'Alasan Mint wajib diisi.';
      setState((prev) => ({
        ...prev,
        securityLogs: appendSecLog(prev, 'MINT_FAIL', activeWallet.address, 'Percobaan Mint tanpa alasan ditolak.', 'WARNING'),
      }));
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const cleanAmount = roundInfc(amount);
    if (!Number.isFinite(cleanAmount) || cleanAmount <= 0) {
      const msg = 'Jumlah Mint harus > 0.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    if (cleanAmount > state.tokenomics.unissuedPoolInfc) {
      const msg = 'Total Supply akan melebihi 1 Miliar';
      setState((prev) => ({
        ...prev,
        securityLogs: appendSecLog(prev, 'MINT_FAIL', activeWallet.address, `${msg} (minta ${cleanAmount.toLocaleString('id-ID')} INFC).`, 'CRITICAL'),
      }));
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const addrCheck = isValidInfinityAddress(toAddress.trim(), { allowLegacyGenesis: true });
    if (!addrCheck.valid) {
      const msg = addrCheck.reason || 'Alamat INFC tidak valid';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const cleanTo = toAddress.trim();
    const nowIso = new Date().toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('MINT', `adm:${nextHeight}:${cleanTo}:${cleanAmount}:${nowIso}`);
    setState((prev) => {
      const prevHash = prev.blocks[0]?.hash ?? 'GENESIS-00000000000000000000000000000000';
      const merkleRoot = computeMerkleRoot([txHash]);
      return {
        ...prev,
        blockHeight: nextHeight,
        circulatingSupply: roundInfc(prev.circulatingSupply + cleanAmount),
        tokenomics: {
          ...prev.tokenomics,
          unissuedPoolInfc: roundInfc(prev.tokenomics.unissuedPoolInfc - cleanAmount),
        },
        wallets: prev.wallets.map((w) => {
          if (w.address !== cleanTo) return w;
          const nextChain = roundInfc(w.balanceChain + cleanAmount);
          return { ...w, balanceChain: nextChain, balance: roundInfc(w.balanceWorld + nextChain) };
        }),
        blocks: [
          {
            height: nextHeight,
            previousHash: prevHash,
            hash: computeBlockHash({
              height: nextHeight,
              previousHash: prevHash,
              merkleRoot,
              proposer: 'KOSASIH Genesis',
              txCount: 1,
              totalFee: 0,
              timestamp: nowIso,
            }),
            merkleRoot,
            proposer: 'KOSASIH Genesis',
            txCount: 1,
            totalFee: 0,
            tps: prev.tps,
            blockTimeMs: 3000,
            finalityMs: 550,
            sha3512Root: hashPqcSha3512(`${nextHeight}:${merkleRoot}`),
            timestamp: nowIso,
          },
          ...prev.blocks.slice(0, 49),
        ],
        txs: [
          {
            txHash,
            blockNumber: nextHeight,
            timestamp: nowIso,
            type: 'MINT',
            from: 'x/tokenomics:unissued_pool',
            to: cleanTo,
            amount: cleanAmount,
            fee: 0,
            status: 'Confirmed',
            confirmations: 6,
            sha3512Digest: hashPqcSha3512(txHash),
            pqcVerified: true,
            memo: `[MINT] ${reason.trim()}`,
          },
          ...prev.txs,
        ],
        adminLogs: [
          {
            id: `adm-${Date.now()}`,
            actor: FOUNDER_USERNAME,
            action: 'ADMIN_MINT',
            target: cleanTo,
            amountInfc: cleanAmount,
            reason: reason.trim(),
            txHash,
            timestamp: nowIso,
          },
          ...(prev.adminLogs ?? []),
        ],
      };
    });
    const msg = `[MINT] ${cleanAmount.toLocaleString('id-ID')} INFC ke ${cleanTo} dicatat di Block #${nextHeight}.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const adminBurnInfc = (amount: number, reason: string): ActionResult => {
    if (activeWallet.address !== FOUNDER_ADDRESS) {
      return { ok: false, message: 'AKSES DITOLAK: Hanya Founder.' };
    }
    if (!reason.trim()) {
      pushToast('error', 'Alasan Burn wajib diisi.');
      return { ok: false, message: 'Alasan Burn wajib diisi.' };
    }
    const res = burnInfc(amount, reason.trim());
    if (res.ok) {
      setState((prev) => ({
        ...prev,
        adminLogs: [
          {
            id: `adm-${Date.now()}`,
            actor: FOUNDER_USERNAME,
            action: 'ADMIN_BURN',
            target: 'x/bank:burn_sink',
            amountInfc: roundInfc(amount),
            reason: reason.trim(),
            timestamp: new Date().toISOString(),
          },
          ...(prev.adminLogs ?? []),
        ],
      }));
    }
    return res;
  };

  const adminAirdropInfc = (target: 'ALL' | string, amountEach: number, reason: string): ActionResult => {
    if (activeWallet.address !== FOUNDER_ADDRESS) {
      return { ok: false, message: 'AKSES DITOLAK: Hanya Founder.' };
    }
    if (!reason.trim()) {
      pushToast('error', 'Alasan Airdrop wajib diisi.');
      return { ok: false, message: 'Alasan Airdrop wajib diisi.' };
    }
    const cleanEach = roundInfc(amountEach);
    const recipients = target === 'ALL' ? state.wallets : state.wallets.filter((w) => w.address === target);
    const totalNeeded = roundInfc(cleanEach * recipients.length);
    if (cleanEach <= 0 || recipients.length === 0 || totalNeeded > state.tokenomics.unissuedPoolInfc) {
      const msg = 'Total Supply akan melebihi 1 Miliar atau penerima tidak valid.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    const nowIso = new Date().toISOString();
    const nextHeight = state.blockHeight + 1;
    const txHash = deriveInfinityTxHash('MINT', `airdrop:${nextHeight}:${totalNeeded}:${nowIso}`);
    setState((prev) => ({
      ...prev,
      blockHeight: nextHeight,
      circulatingSupply: roundInfc(prev.circulatingSupply + totalNeeded),
      tokenomics: {
        ...prev.tokenomics,
        unissuedPoolInfc: roundInfc(prev.tokenomics.unissuedPoolInfc - totalNeeded),
      },
      wallets: prev.wallets.map((w) => {
        if (target !== 'ALL' && w.address !== target) return w;
        const nextChain = roundInfc(w.balanceChain + cleanEach);
        return { ...w, balanceChain: nextChain, balance: roundInfc(w.balanceWorld + nextChain) };
      }),
      txs: [
        {
          txHash,
          blockNumber: nextHeight,
          timestamp: nowIso,
          type: 'AIRDROP',
          from: 'x/tokenomics:airdrop',
          to: target === 'ALL' ? `ALL (${recipients.length} wallets)` : target,
          amount: totalNeeded,
          fee: 0,
          status: 'Confirmed',
          confirmations: 6,
          sha3512Digest: hashPqcSha3512(txHash),
          pqcVerified: true,
          memo: `[AIRDROP] ${reason.trim()}`,
        },
        ...prev.txs,
      ],
      adminLogs: [
        {
          id: `adm-${Date.now()}`,
          actor: FOUNDER_USERNAME,
          action: 'ADMIN_AIRDROP',
          target: target === 'ALL' ? `ALL (${recipients.length})` : target,
          amountInfc: totalNeeded,
          reason: reason.trim(),
          txHash,
          timestamp: nowIso,
        },
        ...(prev.adminLogs ?? []),
      ],
    }));
    const msg = `Airdrop ${totalNeeded.toLocaleString('id-ID')} INFC berhasil dikirim.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const adminUpdateFees = (fees: ChainFeeConfig): ActionResult => {
    if (activeWallet.address !== FOUNDER_ADDRESS) {
      return { ok: false, message: 'AKSES DITOLAK: Hanya Founder.' };
    }
    setState((prev) => ({
      ...prev,
      feeConfig: fees,
      adminLogs: [
        {
          id: `adm-${Date.now()}`,
          actor: FOUNDER_USERNAME,
          action: 'UPDATE_FEES',
          target: 'Chain Fee Config',
          amountInfc: 0,
          reason: `Transfer ${fees.chainTransferPct}%, Marketplace ${fees.marketplacePct}%, Withdraw ${fees.withdrawPct}%`,
          timestamp: new Date().toISOString(),
        },
        ...(prev.adminLogs ?? []),
      ],
    }));
    pushToast('success', 'Konfigurasi Fee Chain diperbarui.');
    return { ok: true, message: 'Konfigurasi Fee diperbarui.' };
  };

  const adminToggleBanWallet = (targetAddress: string, banned: boolean, reason: string): ActionResult => {
    if (activeWallet.address !== FOUNDER_ADDRESS) {
      return { ok: false, message: 'AKSES DITOLAK: Hanya Founder.' };
    }
    if (targetAddress === FOUNDER_ADDRESS) {
      const msg = 'Founder TIDAK BISA membanned dirinya sendiri.';
      pushToast('error', msg);
      return { ok: false, message: msg };
    }
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.map((w) =>
        w.address === targetAddress ? { ...w, isBanned: banned, isFrozen: banned } : w
      ),
      adminLogs: [
        {
          id: `adm-${Date.now()}`,
          actor: FOUNDER_USERNAME,
          action: banned ? 'BAN_WALLET' : 'UNBAN_WALLET',
          target: targetAddress,
          amountInfc: 0,
          reason: reason.trim() || (banned ? 'Pelanggaran aturan chain' : 'Pemulihan akun'),
          timestamp: new Date().toISOString(),
        },
        ...(prev.adminLogs ?? []),
      ],
    }));
    const msg = `Wallet ${targetAddress} ${banned ? 'di-BANNED' : 'dipulihkan'}.`;
    pushToast('success', msg);
    return { ok: true, message: msg };
  };

  const adminPostAnnouncement = (title: string, body: string): ActionResult => {
    if (activeWallet.address !== FOUNDER_ADDRESS) {
      return { ok: false, message: 'AKSES DITOLAK: Hanya Founder.' };
    }
    if (!title.trim() || !body.trim()) {
      return { ok: false, message: 'Judul dan isi pengumuman wajib diisi.' };
    }
    setState((prev) => ({
      ...prev,
      announcements: [
        {
          id: `ann-${Date.now()}`,
          title: title.trim(),
          body: body.trim(),
          author: FOUNDER_USERNAME,
          timestamp: new Date().toISOString(),
        },
        ...(prev.announcements ?? []),
      ],
      adminLogs: [
        {
          id: `adm-${Date.now()}`,
          actor: FOUNDER_USERNAME,
          action: 'POST_ANNOUNCEMENT',
          target: title.trim(),
          amountInfc: 0,
          reason: body.trim(),
          timestamp: new Date().toISOString(),
        },
        ...(prev.adminLogs ?? []),
      ],
    }));
    pushToast('success', 'Pengumuman Chain dipublikasikan.');
    return { ok: true, message: 'Pengumuman dipublikasikan.' };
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
      const normalizedWallets = (parsed.wallets ?? []).map((w) => {
        const bw = roundInfc(typeof w.balanceWorld === 'number' ? w.balanceWorld : w.balance * 0.6);
        const bc = roundInfc(typeof w.balanceChain === 'number' ? w.balanceChain : w.balance - bw);
        return {
          ...w,
          balanceWorld: bw,
          balanceChain: bc,
          balance: roundInfc(bw + bc),
        };
      });
      const relinked = relinkBlocksContinuity(parsed.blocks ?? [], parsed.txs ?? []);
      setState({
        ...parsed,
        wallets: normalizedWallets,
        blocks: relinked,
      });
      const msg = 'State INFINITY CHAIN berhasil diimpor & blok direkonsiliasi.';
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
      window.localStorage.removeItem(LEGACY_STORAGE_KEY_CHAIN);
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
        sessionUnlocked,
        unlockSessionWithPin,
        lockSessionNow,
        touchSessionActivity,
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
        createWalletWithSeed,
        importWalletFromSeed,
        setupWalletPin,
        changeWalletPin,
        revealSeedPhraseWithPin,
        toggleBiometric,
        addWhitelistAddress,
        removeWhitelistAddress,
        updateDailyWithdrawLimit,
        panicFreezeAccount,
        unfreezeAccount,
        executeSecuredTransfer,
        processDelayedTx,
        bridgeWorldChain,
        stakeChain,
        cancelStakeChain,
        lockVaultChain,
        forceOpenVault,
        borrowChainLoan,
        repayChainLoan,
        defaultSeizeLoan,
        applyAsTrustedValidator,
        removeTrustedValidator,
        distributeValidatorRewards,
        checkOfflineValidators7Days,
        adminMintInfc,
        adminBurnInfc,
        adminAirdropInfc,
        adminUpdateFees,
        adminToggleBanWallet,
        adminPostAnnouncement,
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
