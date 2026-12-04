import { Router } from 'express';
import {
  accounts,
  appendTx,
  balances,
  blocks,
  getLatestBlock,
  nodeConfig,
  proposals,
  txs,
  validators,
} from '../store.js';

export const cosmosRouter = Router();

function formatBlockResponse(block: ReturnType<typeof getLatestBlock>) {
  return {
    blockId: {
      hash: block.hash,
      partSetHeader: {
        total: 1,
        hash: block.hash,
      },
    },
    block: {
      header: {
        version: { block: '11', app: '0' },
        chainId: nodeConfig.chainId,
        height: String(block.height),
        time: block.time,
        proposerAddress: block.proposerAddress,
        appHash: block.appHash,
        validatorsHash: block.validatorHash,
      },
      data: {
        txs: block.txs,
      },
      evidence: { evidence: [] },
      lastCommit: null,
    },
    sdkBlock: {
      header: {
        version: { block: '11', app: '0' },
        chainId: nodeConfig.chainId,
        height: String(block.height),
        time: block.time,
        proposerAddress: block.proposerAddress,
        appHash: block.appHash,
        validatorsHash: block.validatorHash,
      },
      data: {
        txs: block.txs,
      },
    },
  };
}

// Node service (/cosmos/base/node/v1beta1/*)
cosmosRouter.get('/base/node/v1beta1/config', (_req, res) => {
  res.json({
    minimumGasPrice: nodeConfig.minimumGasPrice,
    pruningKeepRecent: nodeConfig.pruningKeepRecent,
    pruningInterval: nodeConfig.pruningInterval,
    haltHeight: nodeConfig.haltHeight,
  });
});

cosmosRouter.get('/base/node/v1beta1/status', (_req, res) => {
  const latest = getLatestBlock();
  res.json({
    earliestStoreHeight: nodeConfig.earliestStoreHeight,
    height: String(latest.height),
    timestamp: latest.time,
    appHash: latest.appHash,
    validatorHash: latest.validatorHash,
  });
});

// CometBFT / Tendermint service (/cosmos/base/tendermint/v1beta1/*)
cosmosRouter.get('/base/tendermint/v1beta1/node_info', (_req, res) => {
  res.json({
    defaultNodeInfo: {
      protocolVersion: { p2p: '8', block: '11', app: '0' },
      defaultNodeId: nodeConfig.defaultNodeId,
      listenAddr: 'tcp://0.0.0.0:26656',
      network: nodeConfig.chainId,
      version: '0.38.12',
      channels: '40202122233038606100',
      moniker: nodeConfig.moniker,
      other: {
        txIndex: 'on',
        rpcAddress: 'tcp://0.0.0.0:26657',
      },
    },
    applicationVersion: {
      name: 'simapp',
      appName: 'simd',
      version: 'v0.54.0',
      gitCommit: '',
      buildTags: 'netgo,ledger',
      goVersion: 'node-migrated-v22',
      buildDeps: [],
      cosmosSdkVersion: 'v0.54.0',
    },
  });
});

cosmosRouter.get('/base/tendermint/v1beta1/syncing', (_req, res) => {
  const latest = getLatestBlock();
  res.json({
    syncing: false,
    earliestBlockHeight: nodeConfig.earliestStoreHeight,
    latestBlockHeight: String(latest.height),
  });
});

cosmosRouter.get('/base/tendermint/v1beta1/blocks/latest', (_req, res) => {
  res.json(formatBlockResponse(getLatestBlock()));
});

cosmosRouter.get('/base/tendermint/v1beta1/blocks/:height', (req, res) => {
  const height = Number(req.params.height);
  if (!Number.isInteger(height) || height < 1) {
    res.status(400).json({ code: 3, message: 'invalid block height', details: [] });
    return;
  }
  const latest = getLatestBlock();
  if (height > latest.height) {
    res.status(400).json({
      code: 3,
      message: 'requested block height is bigger than the chain length',
      details: [],
    });
    return;
  }
  const block = blocks.get(height);
  if (!block) {
    res.status(404).json({ code: 5, message: `block at height ${height} not found`, details: [] });
    return;
  }
  res.json(formatBlockResponse(block));
});

cosmosRouter.get('/base/tendermint/v1beta1/validatorsets/latest', (_req, res) => {
  const latest = getLatestBlock();
  const list = Array.from(validators.values()).map((v) => ({
    address: 'cosmosvalcons1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5g9k42m',
    pubKey: v.consensusPubkey,
    votingPower: String(Math.floor(Number(v.tokens) / 1_000_000)),
    proposerPriority: '0',
  }));
  res.json({
    blockHeight: String(latest.height),
    validators: list,
    pagination: { nextKey: null, total: String(list.length) },
  });
});

cosmosRouter.get('/base/tendermint/v1beta1/validatorsets/:height', (req, res) => {
  const height = Number(req.params.height);
  const latest = getLatestBlock();
  if (!Number.isInteger(height) || height < 1 || height > latest.height) {
    res.status(400).json({ code: 3, message: 'invalid or out-of-range block height', details: [] });
    return;
  }
  const list = Array.from(validators.values()).map((v) => ({
    address: 'cosmosvalcons1qypqxpq9qcrsszg2pvxq6rs0zqg3yyc5g9k42m',
    pubKey: v.consensusPubkey,
    votingPower: String(Math.floor(Number(v.tokens) / 1_000_000)),
    proposerPriority: '0',
  }));
  res.json({
    blockHeight: String(height),
    validators: list,
    pagination: { nextKey: null, total: String(list.length) },
  });
});

// Auth module (/cosmos/auth/v1beta1/*)
cosmosRouter.get('/auth/v1beta1/accounts', (_req, res) => {
  const list = Array.from(accounts.values());
  res.json({
    accounts: list,
    pagination: { nextKey: null, total: String(list.length) },
  });
});

cosmosRouter.get('/auth/v1beta1/accounts/:address', (req, res) => {
  const account = accounts.get(req.params.address);
  if (!account) {
    res.status(404).json({ code: 5, message: `account ${req.params.address} not found`, details: [] });
    return;
  }
  res.json({ account });
});

cosmosRouter.get('/auth/v1beta1/account_info/:address', (req, res) => {
  const account = accounts.get(req.params.address);
  if (!account) {
    res.status(404).json({ code: 5, message: `account ${req.params.address} not found`, details: [] });
    return;
  }
  res.json({
    info: {
      address: account.address,
      pubKey: account.pubKey,
      accountNumber: account.accountNumber,
      sequence: account.sequence,
    },
  });
});

cosmosRouter.get('/auth/v1beta1/params', (_req, res) => {
  res.json({
    params: {
      maxMemoCharacters: '256',
      txSigLimit: '7',
      txSizeCostPerByte: '10',
      sigVerifyCostEd25519: '590',
      sigVerifyCostSecp256k1: '1000',
    },
  });
});

// Bank module (/cosmos/bank/v1beta1/*)
cosmosRouter.get('/bank/v1beta1/balances/:address', (req, res) => {
  const coins = balances.get(req.params.address) ?? [];
  res.json({
    balances: coins,
    pagination: { nextKey: null, total: String(coins.length) },
  });
});

cosmosRouter.get('/bank/v1beta1/balances/:address/by_denom', (req, res) => {
  const denom = typeof req.query.denom === 'string' ? req.query.denom : 'uatom';
  const coins = balances.get(req.params.address) ?? [];
  const found = coins.find((c) => c.denom === denom) ?? { denom, amount: '0' };
  res.json({ balance: found });
});

cosmosRouter.get('/bank/v1beta1/supply', (_req, res) => {
  const totals = new Map<string, bigint>();
  for (const coins of balances.values()) {
    for (const coin of coins) {
      const prev = totals.get(coin.denom) ?? 0n;
      totals.set(coin.denom, prev + BigInt(coin.amount));
    }
  }
  const supply = Array.from(totals.entries()).map(([denom, amount]) => ({
    denom,
    amount: amount.toString(),
  }));
  res.json({
    supply,
    pagination: { nextKey: null, total: String(supply.length) },
  });
});

cosmosRouter.get('/bank/v1beta1/params', (_req, res) => {
  res.json({
    params: {
      sendEnabled: [],
      defaultSendEnabled: true,
    },
  });
});

// Staking module (/cosmos/staking/v1beta1/*)
cosmosRouter.get('/staking/v1beta1/validators', (req, res) => {
  const statusFilter = typeof req.query.status === 'string' ? req.query.status : '';
  const list = Array.from(validators.values()).filter(
    (v) => !statusFilter || v.status === statusFilter
  );
  res.json({
    validators: list,
    pagination: { nextKey: null, total: String(list.length) },
  });
});

cosmosRouter.get('/staking/v1beta1/validators/:validatorAddr', (req, res) => {
  const validator = validators.get(req.params.validatorAddr);
  if (!validator) {
    res.status(404).json({ code: 5, message: 'validator not found', details: [] });
    return;
  }
  res.json({ validator });
});

cosmosRouter.get('/staking/v1beta1/pool', (_req, res) => {
  let bonded = 0n;
  let notBonded = 0n;
  for (const v of validators.values()) {
    if (v.status === 'BOND_STATUS_BONDED') {
      bonded += BigInt(v.tokens);
    } else {
      notBonded += BigInt(v.tokens);
    }
  }
  res.json({
    pool: {
      notBondedTokens: notBonded.toString(),
      bondedTokens: bonded.toString(),
    },
  });
});

cosmosRouter.get('/staking/v1beta1/params', (_req, res) => {
  res.json({
    params: {
      unbondingTime: '1814400s',
      maxValidators: 100,
      maxEntries: 7,
      historicalEntries: 10000,
      bondDenom: 'uatom',
      minCommissionRate: '0.000000000000000000',
    },
  });
});

// Gov module (/cosmos/gov/v1/*)
cosmosRouter.get('/gov/v1/proposals', (_req, res) => {
  const list = Array.from(proposals.values());
  res.json({
    proposals: list,
    pagination: { nextKey: null, total: String(list.length) },
  });
});

cosmosRouter.get('/gov/v1/proposals/:proposalId', (req, res) => {
  const proposal = proposals.get(req.params.proposalId);
  if (!proposal) {
    res.status(404).json({ code: 5, message: `proposal ${req.params.proposalId} not found`, details: [] });
    return;
  }
  res.json({ proposal });
});

// Tx service (/cosmos/tx/v1beta1/*)
cosmosRouter.get('/tx/v1beta1/txs', (_req, res) => {
  const list = Array.from(txs.values());
  res.json({
    txs: list.map((item) => item.tx),
    txResponses: list,
    pagination: { nextKey: null, total: String(list.length) },
    total: String(list.length),
  });
});

cosmosRouter.post('/tx/v1beta1/txs', (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const txPayload = (body.tx as Record<string, unknown>) || body;
  const record = appendTx(txPayload);
  res.json({ txResponse: record });
});

cosmosRouter.get('/tx/v1beta1/txs/:hash', (req, res) => {
  const record = txs.get(req.params.hash.toUpperCase());
  if (!record) {
    res.status(404).json({ code: 5, message: `tx not found: ${req.params.hash}`, details: [] });
    return;
  }
  res.json({
    tx: record.tx,
    txResponse: record,
  });
});

cosmosRouter.post('/tx/v1beta1/simulate', (_req, res) => {
  res.json({
    gasInfo: {
      gasWanted: '200000',
      gasUsed: '82450',
    },
    result: {
      data: '',
      log: '[]',
      events: [],
      msgResponses: [],
    },
  });
});

// Catch-all stub for remaining Cosmos SDK REST endpoints not yet migrated
cosmosRouter.use((_req, res) => {
  res.status(501).json({ error: 'Not yet migrated' });
});
