import crypto from 'node:crypto';
import {
  type BlockSummary,
  type InfinityChainState,
  type TxRecord,
  MAX_SUPPLY,
  computeBlockHash,
  computeMerkleRoot,
  createInitialChainState,
  deriveInfinityTxHash,
  hashPqcSha3512,
  reconcileTokenomicsSupply,
  roundInfc,
} from '@/lib/infinity_engine';
import { isValidInfinityAddress, signChainTransaction } from '@/lib/infinity_crypto';

interface ServerLedgerHolder {
  state: InfinityChainState;
  claimedAdminPinHash: string | null;
  claimedAdminPinSalt: string | null;
  sessionSecret: string;
}

const globalKey = '__infinity_chain_server_ledger_v3__';

function getHolder(): ServerLedgerHolder {
  const g = globalThis as unknown as Record<string, ServerLedgerHolder | undefined>;
  if (!g[globalKey]) {
    g[globalKey] = {
      state: createInitialChainState(),
      claimedAdminPinHash: null,
      claimedAdminPinSalt: null,
      sessionSecret:
        process.env.CHAIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex'),
    };
  }
  return g[globalKey]!;
}

export function getServerChainState(): InfinityChainState {
  return getHolder().state;
}

export function getChainStatusPayload() {
  const s = getHolder().state;
  const rec = reconcileTokenomicsSupply(s);
  const validatorsActive = s.validators.filter((v) => v.status === 'BONDED').length;
  return {
    chain: s.chainName,
    chainId: s.chainId,
    blockHeight: s.blockHeight,
    totalSupply: MAX_SUPPLY,
    circulating: rec.totalCirculating,
    founderLocked: rec.founderLocked,
    burnedSupply: rec.burnedSupply,
    totalWallets: s.wallets.length,
    totalTransactions: s.txs.length,
    validatorsActive,
  };
}

export function getWalletPayload(address: string) {
  const clean = address.trim();
  const check = isValidInfinityAddress(clean, { allowLegacyGenesis: true });
  if (!check.valid) {
    return { error: check.reason || 'Alamat INFC tidak valid', status: 400 as const };
  }
  const s = getHolder().state;
  const wallet = s.wallets.find((w) => w.address === clean);
  if (!wallet) {
    return { error: 'Wallet tidak ditemukan di ledger chain', status: 404 as const };
  }
  const txCount = s.txs.filter((t) => t.from === clean || t.to === clean).length;
  const isValidator = s.validators.some(
    (v) => v.ownerAddress === clean && (v.status === 'BONDED' || v.status === 'JAILED')
  );
  // Strictly strip all secret/PIN/encryptedSeed fields
  return {
    status: 200 as const,
    data: {
      address: wallet.address,
      label: wallet.label,
      balanceWorld: roundInfc(wallet.balanceWorld),
      balanceChain: roundInfc(wallet.balanceChain),
      totalBalance: roundInfc(wallet.balance),
      nonce: wallet.nonce,
      totalTransactions: txCount,
      isValidator,
      isFounder: Boolean(wallet.isFounder),
      isFrozen: Boolean(wallet.isFrozen),
    },
  };
}

export function getTxPayload(txHash: string) {
  const clean = txHash.trim();
  if (!clean) return { error: 'TxHash wajib diisi', status: 400 as const };
  const s = getHolder().state;
  const tx = s.txs.find((t) => t.txHash.toLowerCase() === clean.toLowerCase());
  if (!tx) {
    return { error: 'Transaksi tidak ditemukan', status: 404 as const };
  }
  return {
    status: 200 as const,
    data: {
      txHash: tx.txHash,
      blockHeight: tx.blockNumber,
      from: tx.from,
      to: tx.to,
      amount: roundInfc(tx.amount),
      fee: roundInfc(tx.fee),
      nonce: tx.nonce ?? 0,
      type: tx.type,
      status: tx.status ?? 'Confirmed',
      confirmations: tx.confirmations ?? 6,
      timestamp: tx.timestamp,
      memo: tx.memo,
    },
  };
}

export function getBlockPayload(heightParam: string) {
  const height = Number(heightParam);
  if (!Number.isInteger(height) || height <= 0) {
    return { error: 'Block Height tidak valid', status: 400 as const };
  }
  const s = getHolder().state;
  const block = s.blocks.find((b) => b.height === height);
  if (!block) {
    return { error: `Block #${height} tidak ditemukan`, status: 404 as const };
  }
  const blockTxs = s.txs.filter((t) => t.blockNumber === height);
  return {
    status: 200 as const,
    data: {
      height: block.height,
      hash: block.hash,
      previousHash: block.previousHash,
      merkleRoot: block.merkleRoot,
      validator: block.proposer,
      totalFee: roundInfc(block.totalFee),
      transactions: blockTxs.map((t) => ({
        txHash: t.txHash,
        from: t.from,
        to: t.to,
        amount: roundInfc(t.amount),
        fee: roundInfc(t.fee),
        type: t.type,
        status: t.status ?? 'Confirmed',
        timestamp: t.timestamp,
      })),
      timestamp: block.timestamp,
    },
  };
}

export function executeServerTxSend(input: {
  from?: string;
  to?: string;
  amount?: number;
  pinHash?: string;
  nonce?: number;
  memo?: string;
}) {
  const from = (input.from ?? '').trim();
  const to = (input.to ?? '').trim();
  const amount = roundInfc(Number(input.amount));
  const pinHash = (input.pinHash ?? '').trim();

  const fromCheck = isValidInfinityAddress(from, { allowLegacyGenesis: true });
  if (!fromCheck.valid) {
    return { ok: false, status: 400 as const, error: fromCheck.reason || 'Alamat pengirim tidak valid' };
  }
  const toCheck = isValidInfinityAddress(to, { allowLegacyGenesis: true });
  if (!toCheck.valid) {
    return { ok: false, status: 400 as const, error: toCheck.reason || 'Alamat tujuan tidak valid' };
  }
  if (from === to) {
    return { ok: false, status: 400 as const, error: 'Dilarang mengirim INFC ke alamat sendiri' };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return { ok: false, status: 400 as const, error: 'Jumlah INFC tidak valid' };
  }
  if (!pinHash || pinHash.length < 32) {
    return { ok: false, status: 401 as const, error: 'Hash PIN transaksi wajib disertakan' };
  }

  const holder = getHolder();
  const s = holder.state;
  const sender = s.wallets.find((w) => w.address === from);
  if (!sender) {
    return { ok: false, status: 404 as const, error: 'Wallet pengirim tidak ditemukan' };
  }
  if (sender.isFrozen) {
    return { ok: false, status: 403 as const, error: 'Akun dalam status Panic Freeze' };
  }
  if (sender.isBanned) {
    return { ok: false, status: 403 as const, error: 'Wallet dibekukan oleh chain' };
  }
  if (sender.pinHash && sender.pinHash !== pinHash) {
    return { ok: false, status: 401 as const, error: 'PIN transaksi salah' };
  }
  const expectedNonce = sender.nonce + 1;
  if (typeof input.nonce === 'number' && input.nonce !== expectedNonce) {
    return {
      ok: false,
      status: 409 as const,
      error: `Anti-Replay: Nonce tidak cocok (harus ${expectedNonce}, diterima ${input.nonce})`,
    };
  }

  const fee = roundInfc(Math.max(0.01, amount * (s.feeConfig.chainTransferPct / 100)));
  const totalDebit = roundInfc(amount + fee);
  if (roundInfc(sender.balanceChain) < totalDebit) {
    return {
      ok: false,
      status: 400 as const,
      error: `Saldo CHAIN tidak cukup (butuh ${totalDebit.toFixed(2)} INFC termasuk fee ${fee.toFixed(2)})`,
    };
  }

  const nextHeight = s.blockHeight + 1;
  const nowIso = new Date().toISOString();
  const txHash = deriveInfinityTxHash('TRX', `${from}:${to}:${amount}:${expectedNonce}:${nowIso}`);
  if (s.txs.some((t) => t.txHash === txHash)) {
    return { ok: false, status: 409 as const, error: 'Transaksi duplikat ditolak (Anti-Replay)' };
  }

  const signature = signChainTransaction({
    from,
    to,
    amount,
    nonce: expectedNonce,
    type: 'CHAIN',
    signerTag: sender.signerTag || hashPqcSha3512(from, 'SERVER-SIGNER'),
  });

  const txRecord: TxRecord = {
    txHash,
    blockNumber: nextHeight,
    timestamp: nowIso,
    type: 'CHAIN',
    from,
    to,
    amount,
    fee,
    nonce: expectedNonce,
    status: 'Confirmed',
    confirmations: 6,
    signature,
    sha3512Digest: hashPqcSha3512(`${txHash}:${from}:${to}:${amount}:${expectedNonce}`),
    pqcVerified: true,
    memo: (input.memo ?? 'API Chain Transfer INFC').slice(0, 120),
  };

  const prevBlock = s.blocks[0];
  const previousHash = prevBlock ? prevBlock.hash : 'GENESIS-00000000000000000000000000000000';
  const merkleRoot = computeMerkleRoot([txHash]);
  const proposer = s.validators.find((v) => v.status === 'BONDED')?.moniker ?? 'KOSASIH Genesis';
  const blockHash = computeBlockHash({
    height: nextHeight,
    previousHash,
    merkleRoot,
    proposer,
    txCount: 1,
    totalFee: fee,
    timestamp: nowIso,
  });

  const newBlock: BlockSummary = {
    height: nextHeight,
    previousHash,
    hash: blockHash,
    merkleRoot,
    proposer,
    txCount: 1,
    totalFee: fee,
    tps: s.tps,
    blockTimeMs: 3000,
    finalityMs: 640,
    sha3512Root: hashPqcSha3512(`${nextHeight}:${merkleRoot}`),
    timestamp: nowIso,
  };

  const recipientExists = s.wallets.some((w) => w.address === to);
  const nextWallets = s.wallets.map((w) => {
    if (w.address === from) {
      const nextChain = roundInfc(w.balanceChain - totalDebit);
      return {
        ...w,
        nonce: expectedNonce,
        balanceChain: nextChain,
        balance: roundInfc(w.balanceWorld + nextChain),
      };
    }
    if (w.address === to) {
      const nextChain = roundInfc(w.balanceChain + amount);
      return {
        ...w,
        balanceChain: nextChain,
        balance: roundInfc(w.balanceWorld + nextChain),
      };
    }
    return w;
  });

  if (!recipientExists) {
    nextWallets.push({
      address: to,
      cosmosAddress: `cosmos1${to.slice(5)}`,
      label: `Wallet (${to.slice(0, 11)}...)`,
      role: 'Chain Recipient',
      balance: amount,
      balanceWorld: 0,
      balanceChain: amount,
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
  const otherHalf = roundInfc(fee - halfFee);

  holder.state = {
    ...s,
    blockHeight: nextHeight,
    wallets: nextWallets,
    blocks: [newBlock, ...s.blocks.slice(0, 49)],
    txs: [txRecord, ...s.txs],
    tokenomics: {
      ...s.tokenomics,
      validatorFeePoolInfc: roundInfc(s.tokenomics.validatorFeePoolInfc + halfFee),
      kasChainCollectedFeeInfc: roundInfc(s.tokenomics.kasChainCollectedFeeInfc + otherHalf),
      totalFeeCollectedInfc: roundInfc(s.tokenomics.totalFeeCollectedInfc + fee),
    },
  };

  return {
    ok: true,
    status: 200 as const,
    data: {
      txHash,
      blockHeight: nextHeight,
      nonce: expectedNonce,
      fee,
      status: 'Confirmed',
    },
  };
}

// --- Founder Admin Auth (scrypt + HMAC-SHA256 session token) ---

function scryptHashPin(pin: string, salt: string): string {
  return crypto.scryptSync(pin, salt, 32).toString('hex');
}

function timingSafeHexCompare(aHex: string, bHex: string): boolean {
  const aBuf = Buffer.from(aHex, 'hex');
  const bBuf = Buffer.from(bHex, 'hex');
  if (aBuf.length !== bBuf.length) return false;
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export function getAdminAuthStatus() {
  const holder = getHolder();
  const envPin = process.env.ADMIN_PIN?.trim() ?? '';
  return {
    configuredViaEnv: envPin.length > 0,
    claimedInitialAdmin: holder.claimedAdminPinHash !== null,
  };
}

export function issueAdminSessionToken(actor: string): string {
  const holder = getHolder();
  const exp = Date.now() + 30 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ actor, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', holder.sessionSecret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | null): { valid: boolean; actor?: string } {
  if (!token || !token.includes('.')) return { valid: false };
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return { valid: false };
  const holder = getHolder();
  const expectedSig = crypto
    .createHmac('sha256', holder.sessionSecret)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return { valid: false };
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      actor: string;
      exp: number;
    };
    if (decoded.exp < Date.now() || decoded.actor !== 'Kosasihg88') {
      return { valid: false };
    }
    return { valid: true, actor: decoded.actor };
  } catch {
    return { valid: false };
  }
}

export function authenticateOrClaimAdmin(input: {
  username?: string;
  pin?: string;
  mode?: 'login' | 'claim';
}) {
  const holder = getHolder();
  const username = (input.username ?? '').trim();
  const pin = (input.pin ?? '').trim();

  if (username !== 'Kosasihg88') {
    return { ok: false, status: 403 as const, error: 'AKSES DITOLAK: Hanya Founder Kosasihg88' };
  }
  if (!/^\d{6,12}$/.test(pin)) {
    return { ok: false, status: 400 as const, error: 'PIN Admin harus 6-12 digit angka' };
  }

  const envPin = process.env.ADMIN_PIN?.trim() ?? '';
  if (envPin.length > 0) {
    const salt = 'infc-env-pin-salt';
    const expected = scryptHashPin(envPin, salt);
    const provided = scryptHashPin(pin, salt);
    if (!timingSafeHexCompare(expected, provided)) {
      return { ok: false, status: 401 as const, error: 'AKSES DITOLAK: PIN Admin salah' };
    }
    return { ok: true, status: 200 as const, token: issueAdminSessionToken('Kosasihg88') };
  }

  if (holder.claimedAdminPinHash === null) {
    const salt = crypto.randomBytes(16).toString('hex');
    holder.claimedAdminPinSalt = salt;
    holder.claimedAdminPinHash = scryptHashPin(pin, salt);
    return {
      ok: true,
      status: 200 as const,
      claimed: true,
      token: issueAdminSessionToken('Kosasihg88'),
    };
  }

  const provided = scryptHashPin(pin, holder.claimedAdminPinSalt!);
  if (!timingSafeHexCompare(holder.claimedAdminPinHash, provided)) {
    return { ok: false, status: 401 as const, error: 'AKSES DITOLAK: PIN Admin salah' };
  }
  return { ok: true, status: 200 as const, token: issueAdminSessionToken('Kosasihg88') };
}
