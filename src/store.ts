import crypto from 'node:crypto';

export interface Coin {
  denom: string;
  amount: string;
}

export interface PubKey {
  '@type': string;
  key: string;
}

export interface AccountRecord {
  '@type': string;
  address: string;
  pubKey: PubKey | null;
  accountNumber: string;
  sequence: string;
  name?: string;
  permissions?: string[];
}

export interface ValidatorRecord {
  operatorAddress: string;
  consensusPubkey: PubKey;
  jailed: boolean;
  status: string;
  tokens: string;
  delegatorShares: string;
  description: {
    moniker: string;
    identity: string;
    website: string;
    securityContact: string;
    details: string;
  };
  unbondingHeight: string;
  unbondingTime: string;
  commission: {
    commissionRates: {
      rate: string;
      maxRate: string;
      maxChangeRate: string;
    };
    updateTime: string;
  };
  minSelfDelegation: string;
}

export interface ProposalRecord {
  id: string;
  messages: Array<Record<string, unknown>>;
  status: string;
  finalTallyResult: {
    yesCount: string;
    abstainCount: string;
    noCount: string;
    noWithVetoCount: string;
  };
  submitTime: string;
  depositEndTime: string;
  totalDeposit: Coin[];
  votingStartTime: string;
  votingEndTime: string;
  metadata: string;
  title: string;
  summary: string;
  proposer: string;
}

export interface BlockRecord {
  height: number;
  hash: string;
  time: string;
  proposerAddress: string;
  txs: string[];
  appHash: string;
  validatorHash: string;
}

export interface TxRecord {
  txhash: string;
  height: string;
  code: number;
  codespace: string;
  rawLog: string;
  tx: Record<string, unknown>;
  timestamp: string;
  gasWanted: string;
  gasUsed: string;
}

const chainId = process.env.CHAIN_ID || 'cosmos-simapp-1';
const moniker = process.env.MONIKER || 'simapp-node0';
const minGasPrices = process.env.MINIMUM_GAS_PRICES || '0.025uatom';
const pruningKeepRecent = process.env.PRUNING_KEEP_RECENT || '100';
const pruningInterval = process.env.PRUNING_INTERVAL || '10';
const haltHeight = process.env.HALT_HEIGHT || '0';

const sha256Base64 = (input: string): string =>
  crypto.createHash('sha256').update(input).digest('base64');

const sha256Hex = (input: string): string =>
  crypto.createHash('sha256').update(input).digest('hex').toUpperCase();

export const nodeConfig = {
  chainId,
  moniker,
  defaultNodeId: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
  earliestStoreHeight: '1',
  minimumGasPrice: minGasPrices,
  pruningKeepRecent,
  pruningInterval,
  haltHeight,
};

export const accounts = new Map<string, AccountRecord>([
  [
    'cosmos1fl48vsnmsdzcv85q5d2q4z5ajdha8yu34mf0eh',
    {
      '@type': '/cosmos.auth.v1beta1.ModuleAccount',
      address: 'cosmos1fl48vsnmsdzcv85q5d2q4z5ajdha8yu34mf0eh',
      pubKey: null,
      accountNumber: '0',
      sequence: '0',
      name: 'bonded_tokens_pool',
      permissions: ['burner', 'staking'],
    },
  ],
  [
    'cosmos1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5lzv7xu',
    {
      '@type': '/cosmos.auth.v1beta1.BaseAccount',
      address: 'cosmos1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5lzv7xu',
      pubKey: {
        '@type': '/cosmos.crypto.secp256k1.PubKey',
        key: 'A1B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2',
      },
      accountNumber: '1',
      sequence: '4',
    },
  ],
  [
    'cosmos1r5v5srda7xfth3hn2s26txvrcrntldjumt8mhl',
    {
      '@type': '/cosmos.auth.v1beta1.BaseAccount',
      address: 'cosmos1r5v5srda7xfth3hn2s26txvrcrntldjumt8mhl',
      pubKey: {
        '@type': '/cosmos.crypto.secp256k1.PubKey',
        key: 'B2C3D4E5F6G7H8I9J0K1L2M3N4O5P6Q7R8S9T0U1V2W3',
      },
      accountNumber: '2',
      sequence: '1',
    },
  ],
]);

export const balances = new Map<string, Coin[]>([
  [
    'cosmos1fl48vsnmsdzcv85q5d2q4z5ajdha8yu34mf0eh',
    [{ denom: 'uatom', amount: '50000000000' }],
  ],
  [
    'cosmos1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5lzv7xu',
    [
      { denom: 'uatom', amount: '1250000000' },
      { denom: 'stake', amount: '500000000' },
    ],
  ],
  [
    'cosmos1r5v5srda7xfth3hn2s26txvrcrntldjumt8mhl',
    [{ denom: 'uatom', amount: '420000000' }],
  ],
]);

export const validators = new Map<string, ValidatorRecord>([
  [
    'cosmosvaloper1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5z0x8r7',
    {
      operatorAddress: 'cosmosvaloper1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5z0x8r7',
      consensusPubkey: {
        '@type': '/cosmos.crypto.ed25519.PubKey',
        key: '6f2kM3J2Q4B7vQ8R9sW1xY2zA3bC4dE5fG6hI7jK8lM=',
      },
      jailed: false,
      status: 'BOND_STATUS_BONDED',
      tokens: '50000000000',
      delegatorShares: '50000000000.000000000000000000',
      description: {
        moniker: 'Genesis Validator 0',
        identity: '',
        website: 'https://cosmos.network',
        securityContact: '',
        details: 'Primary simulation validator node',
      },
      unbondingHeight: '0',
      unbondingTime: '1970-01-01T00:00:00Z',
      commission: {
        commissionRates: {
          rate: '0.100000000000000000',
          maxRate: '0.200000000000000000',
          maxChangeRate: '0.010000000000000000',
        },
        updateTime: '2025-01-01T00:00:00Z',
      },
      minSelfDelegation: '1',
    },
  ],
]);

export const proposals = new Map<string, ProposalRecord>([
  [
    '1',
    {
      id: '1',
      messages: [
        {
          '@type': '/cosmos.bank.v1beta1.MsgUpdateParams',
          authority: 'cosmos10d07y265gmmuvt4z0w9aw880jnsr700j6zn9kn',
          params: { defaultSendEnabled: true },
        },
      ],
      status: 'PROPOSAL_STATUS_PASSED',
      finalTallyResult: {
        yesCount: '45000000000',
        abstainCount: '1000000000',
        noCount: '0',
        noWithVetoCount: '0',
      },
      submitTime: '2025-01-01T00:00:00Z',
      depositEndTime: '2025-01-03T00:00:00Z',
      totalDeposit: [{ denom: 'uatom', amount: '10000000' }],
      votingStartTime: '2025-01-01T00:05:00Z',
      votingEndTime: '2025-01-08T00:05:00Z',
      metadata: 'ipfs://QmCosmosSdkParamProposal1',
      title: 'Enable Bank Module Default Send',
      summary: 'Confirm default send enabled parameter for uatom transfers.',
      proposer: 'cosmos1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5lzv7xu',
    },
  ],
]);

export const blocks = new Map<number, BlockRecord>([
  [
    1,
    {
      height: 1,
      hash: sha256Base64(`${chainId}:block:1`),
      time: '2025-01-01T00:00:00.000Z',
      proposerAddress: 'cosmosvalcons1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5g9k42m',
      txs: [],
      appHash: sha256Base64(`${chainId}:app:1`),
      validatorHash: sha256Base64(`${chainId}:val:1`),
    },
  ],
  [
    2,
    {
      height: 2,
      hash: sha256Base64(`${chainId}:block:2`),
      time: '2025-01-01T00:00:06.000Z',
      proposerAddress: 'cosmosvalcons1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5g9k42m',
      txs: [],
      appHash: sha256Base64(`${chainId}:app:2`),
      validatorHash: sha256Base64(`${chainId}:val:2`),
    },
  ],
]);

export const txs = new Map<string, TxRecord>();

const seedTxHash = sha256Hex('seed-tx-1');
txs.set(seedTxHash, {
  txhash: seedTxHash,
  height: '2',
  code: 0,
  codespace: '',
  rawLog: '[]',
  tx: {
    '@type': '/cosmos.tx.v1beta1.Tx',
    body: {
      messages: [
        {
          '@type': '/cosmos.bank.v1beta1.MsgSend',
          fromAddress: 'cosmos1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5lzv7xu',
          toAddress: 'cosmos1r5v5srda7xfth3hn2s26txvrcrntldjumt8mhl',
          amount: [{ denom: 'uatom', amount: '1000000' }],
        },
      ],
      memo: 'Genesis transfer',
    },
    authInfo: {
      fee: {
        amount: [{ denom: 'uatom', amount: '5000' }],
        gasLimit: '200000',
      },
    },
  },
  timestamp: '2025-01-01T00:00:06.000Z',
  gasWanted: '200000',
  gasUsed: '74210',
});

export function getLatestBlock(): BlockRecord {
  let latestHeight = 1;
  for (const height of blocks.keys()) {
    if (height > latestHeight) {
      latestHeight = height;
    }
  }
  return blocks.get(latestHeight)!;
}

export function appendTx(txPayload: Record<string, unknown>): TxRecord {
  const latest = getLatestBlock();
  const nextHeight = latest.height + 1;
  const now = new Date().toISOString();
  const serialized = JSON.stringify(txPayload);
  const txhash = sha256Hex(`${nextHeight}:${now}:${serialized}`);

  const record: TxRecord = {
    txhash,
    height: String(nextHeight),
    code: 0,
    codespace: '',
    rawLog: '[]',
    tx: txPayload,
    timestamp: now,
    gasWanted: '200000',
    gasUsed: '82450',
  };

  txs.set(txhash, record);
  blocks.set(nextHeight, {
    height: nextHeight,
    hash: sha256Base64(`${chainId}:block:${nextHeight}`),
    time: now,
    proposerAddress: latest.proposerAddress,
    txs: [Buffer.from(serialized).toString('base64')],
    appHash: sha256Base64(`${chainId}:app:${nextHeight}`),
    validatorHash: latest.validatorHash,
  });

  return record;
}
