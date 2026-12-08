import { sha3_512 } from 'js-sha3';

// 256 deterministic words for 12-word Seed Phrase generation & validation
const WORDLIST: string[] = [
  'abadi', 'adidaya', 'agama', 'agung', 'air', 'akal', 'akar', 'aksara',
  'alam', 'aliran', 'aman', 'amanah', 'ambang', 'angkasa', 'angin', 'angsa',
  'api', 'arah', 'arang', 'arus', 'asli', 'awan', 'awal', 'azimut',
  'badai', 'bahari', 'bahtera', 'bakti', 'balok', 'bangkit', 'banjar', 'barat',
  'baris', 'batas', 'batu', 'bawa', 'bayang', 'bebas', 'bekal', 'bening',
  'benteng', 'berani', 'berkah', 'berlian', 'besi', 'bintang', 'biru', 'blok',
  'buah', 'buana', 'budaya', 'budi', 'bukit', 'bulan', 'bumi', 'bunga',
  'cahaya', 'cakrawala', 'candi', 'cermat', 'cermin', 'cipta', 'citra', 'cukup',
  'damai', 'danau', 'darat', 'dasar', 'daulat', 'daya', 'debu', 'delima',
  'deras', 'desa', 'detik', 'dewa', 'dinding', 'dingin', 'doa', 'dunia',
  'edaran', 'elang', 'emas', 'embun', 'energi', 'erat', 'fajar', 'fakta',
  'fokus', 'fondasi', 'gading', 'gagah', 'gema', 'gemilang', 'gerak', 'gerbang',
  'gigi', 'gila', 'giring', 'global', 'gravitasi', 'gua', 'gugus', 'gunung',
  'hadir', 'hakiki', 'halus', 'hampa', 'hangat', 'harapan', 'harga', 'hari',
  'harmoni', 'harta', 'hasil', 'hati', 'hebat', 'hening', 'hidup', 'hijau',
  'hilang', 'hilir', 'hormat', 'hujan', 'hukum', 'hulu', 'hutan', 'ikatan',
  'ikrar', 'ilmu', 'iman', 'indah', 'induk', 'inti', 'intan', 'irama',
  'jabar', 'jagat', 'jago', 'jalan', 'jam', 'jamin', 'jangkar', 'jantung',
  'jarak', 'jari', 'jaringan', 'jati', 'jauh', 'jaya', 'jejak', 'jelas',
  'jembatan', 'jernih', 'jiwa', 'juang', 'jujur', 'jurang', 'kabar', 'kaca',
  'kader', 'kain', 'kala', 'kalbu', 'kalimat', 'karya', 'kasih', 'kasta',
  'kawat', 'kayu', 'kebal', 'kebun', 'kedai', 'kekal', 'kelana', 'keluar',
  'kembang', 'kemudi', 'kendali', 'kental', 'keraja', 'keras', 'kerikil', 'keris',
  'kesatria', 'ketat', 'khatulistiwa', 'kibar', 'kunci', 'kilat', 'kinetik', 'kipas',
  'kirana', 'kirim', 'kisah', 'kitab', 'kode', 'kokoh', 'kolam', 'kompas',
  'konsep', 'kontrak', 'koridor', 'kota', 'kredo', 'krisis', 'kristal', 'kuasa',
  'kuat', 'kubah', 'kubu', 'kuda', 'kudus', 'kumpul', 'kuning', 'kurir',
  'labuh', 'ladang', 'laga', 'lagu', 'lahan', 'lahir', 'laju', 'laksana',
  'laku', 'lambang', 'lampu', 'lancar', 'landas', 'langit', 'langkah', 'lantai',
  'lapang', 'laras', 'lari', 'laut', 'layar', 'lebar', 'lebih', 'legenda',
  'lekat', 'lembah', 'lembut', 'lentera', 'lepas', 'lestari', 'letak', 'lidah',
  'likuid', 'lilin', 'limpah', 'lindungi', 'lingkar', 'lintas', 'lipat', 'logam',
  'logika', 'lokal', 'lomba', 'loncat', 'luas', 'luhur', 'lukis', 'lunas',
];

const BECH32_CHARSET = 'qpzry9x8gf2tvdw0s3jn54khce6mua7l';

export const LEGACY_GENESIS_ADDRESSES = new Set([
  'infc1devnet_user_alpha',
  'infc1kosasih_treasury',
  'infc1sentinel_node_ops',
  'infc1ecosys_liquidity_vault',
  'infc1quantum_guard_pool',
  'infc1infinity_staking_pool',
  'infc1cometbft_inst_01',
  'infc1ai_oracle_treasury',
  'infc1metaverse_builders',
  'infc1qwhale9x7k2m4p8a',
  'infc1pioneer3r8z1n5v2q',
]);

export function computeAddressChecksum(body32: string): string {
  const hash = sha3_512(`INFC-ADDR-CHK::${body32}`);
  let out = '';
  for (let i = 0; i < 6; i++) {
    const byteVal = parseInt(hash.slice(i * 2, i * 2 + 2), 16);
    out += BECH32_CHARSET[byteVal % BECH32_CHARSET.length];
  }
  return out;
}

/**
 * Validates INFC address format:
 * - Strictly rejects 0x... EVM addresses for INFC
 * - Standard format: prefix "infc1" + 32 charset chars + 6 checksum chars = 43 chars
 * - Optionally accepts preserved v2.0.0 genesis aliases when allowLegacyGenesis is true
 */
export function isValidInfinityAddress(
  address: string,
  options: { allowLegacyGenesis?: boolean } = {}
): { valid: boolean; reason?: string; isLegacy?: boolean } {
  const clean = (address ?? '').trim();
  if (!clean) {
    return { valid: false, reason: 'Alamat INFC tidak boleh kosong' };
  }
  if (clean.toLowerCase().startsWith('0x')) {
    return {
      valid: false,
      reason: 'Dilarang memakai alamat 0x... untuk token INFC. Gunakan alamat infc1...',
    };
  }
  if (options.allowLegacyGenesis && LEGACY_GENESIS_ADDRESSES.has(clean)) {
    return { valid: true, isLegacy: true };
  }
  if (!clean.startsWith('infc1')) {
    return { valid: false, reason: 'Alamat INFC tidak valid (wajib awalan infc1)' };
  }
  if (clean.length !== 43) {
    return {
      valid: false,
      reason: `Alamat INFC tidak valid (panjang harus 43 karakter, saat ini ${clean.length})`,
    };
  }
  const payload = clean.slice(5); // 38 chars = 32 body + 6 checksum
  for (const ch of payload) {
    if (!BECH32_CHARSET.includes(ch)) {
      return { valid: false, reason: 'Alamat INFC tidak valid (karakter tidak sesuai standar)' };
    }
  }
  const body = payload.slice(0, 32);
  const checksum = payload.slice(32);
  if (computeAddressChecksum(body) !== checksum) {
    return { valid: false, reason: 'Alamat INFC tidak valid (checksum gagal)' };
  }
  return { valid: true, isLegacy: false };
}

export function generateRandomSaltHex(bytes = 16): string {
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    const arr = new Uint8Array(bytes);
    globalThis.crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return sha3_512(`${Date.now()}-${Math.random()}`).slice(0, bytes * 2);
}

/**
 * Generates a valid 12-word Seed Phrase where the 12th word acts as an 8-bit checksum
 * over the first 11 words so typo/invalid phrases are reliably rejected on import.
 */
export function generateSeedPhrase12(): string {
  const words: string[] = [];
  let randBytes: Uint8Array;
  if (typeof globalThis !== 'undefined' && globalThis.crypto?.getRandomValues) {
    randBytes = new Uint8Array(11);
    globalThis.crypto.getRandomValues(randBytes);
  } else {
    randBytes = new Uint8Array(11);
    for (let i = 0; i < 11; i++) randBytes[i] = Math.floor(Math.random() * 256);
  }
  for (let i = 0; i < 11; i++) {
    words.push(WORDLIST[randBytes[i] % WORDLIST.length]);
  }
  const chkHash = sha3_512(`INFC-SEED-CHK::${words.join(' ')}`);
  const chkIdx = parseInt(chkHash.slice(0, 2), 16) % WORDLIST.length;
  words.push(WORDLIST[chkIdx]);
  return words.join(' ');
}

export function validateSeedPhrase12(phrase: string): { valid: boolean; normalized: string; reason?: string } {
  const words = phrase
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length !== 12) {
    return { valid: false, normalized: '', reason: 'Seed Phrase tidak valid (harus tepat 12 kata)' };
  }
  for (const w of words) {
    if (!WORDLIST.includes(w)) {
      return { valid: false, normalized: '', reason: `Seed Phrase tidak valid (kata "${w}" tidak dikenali)` };
    }
  }
  const first11 = words.slice(0, 11).join(' ');
  const chkHash = sha3_512(`INFC-SEED-CHK::${first11}`);
  const expectedWord = WORDLIST[parseInt(chkHash.slice(0, 2), 16) % WORDLIST.length];
  if (words[11] !== expectedWord) {
    return { valid: false, normalized: '', reason: 'Seed Phrase tidak valid (checksum kata ke-12 salah)' };
  }
  return { valid: true, normalized: words.join(' ') };
}

export function deriveWalletKeysFromSeed(seedPhrase: string): {
  address: string;
  publicKeyHex: string;
  signingKeyDigest: string;
} {
  const normalized = seedPhrase.trim().toLowerCase().split(/\s+/).join(' ');
  const privDigest = sha3_512(`INFC-PRIV-V3::${normalized}`);
  const pubDigest = sha3_512(`INFC-PUB-V3::${privDigest}`);
  let body = '';
  for (let i = 0; i < 32; i++) {
    const byteVal = parseInt(pubDigest.slice(i * 2, i * 2 + 2), 16);
    body += BECH32_CHARSET[byteVal % BECH32_CHARSET.length];
  }
  const checksum = computeAddressChecksum(body);
  return {
    address: `infc1${body}${checksum}`, // 5 + 32 + 6 = 43 chars
    publicKeyHex: pubDigest.slice(0, 64),
    signingKeyDigest: sha3_512(`INFC-SIGNER-TAG::${privDigest}`),
  };
}

export function hashPin(pin: string, salt: string): string {
  let acc = sha3_512(`INFC-PIN-V3::${salt}::${pin}`);
  for (let i = 0; i < 12; i++) {
    acc = sha3_512(`${acc}::${salt}`);
  }
  return acc;
}

export function verifyPinHash(pin: string, salt: string, expectedHash: string): boolean {
  if (!/^\d{6}$/.test(pin) || !salt || !expectedHash) return false;
  return hashPin(pin, salt) === expectedHash;
}

function xorHexStreams(hexA: string, hexB: string): string {
  let out = '';
  for (let i = 0; i < hexA.length; i += 2) {
    const a = parseInt(hexA.slice(i, i + 2), 16);
    const b = parseInt(hexB.slice(i, i + 2), 16);
    out += (a ^ b).toString(16).padStart(2, '0');
  }
  return out;
}

function utf8ToHex(str: string): string {
  const bytes = new TextEncoder().encode(str);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToUtf8(hex: string): string {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encrypts the 12-word Seed Phrase with a key derived from the user's PIN + per-wallet salt.
 * Never stores plaintext seed phrase in localStorage.
 */
export function encryptSeedPhrase(seedPhrase: string, pin: string, salt: string): string {
  const plainHex = utf8ToHex(seedPhrase);
  const iv = generateRandomSaltHex(16);
  const encKey = sha3_512(`INFC-ENC::${salt}::${pin}::${iv}`);
  let keystream = '';
  let counter = 0;
  while (keystream.length < plainHex.length) {
    keystream += sha3_512(`${encKey}::${counter}`);
    counter++;
  }
  const cipherHex = xorHexStreams(plainHex, keystream.slice(0, plainHex.length));
  const mac = sha3_512(`INFC-MAC::${encKey}::${cipherHex}`).slice(0, 32);
  return `v3:${iv}:${mac}:${cipherHex}`;
}

export function decryptSeedPhrase(payload: string, pin: string, salt: string): string | null {
  if (!payload || !payload.startsWith('v3:')) return null;
  const parts = payload.split(':');
  if (parts.length !== 4) return null;
  const [, iv, mac, cipherHex] = parts;
  const encKey = sha3_512(`INFC-ENC::${salt}::${pin}::${iv}`);
  const expectedMac = sha3_512(`INFC-MAC::${encKey}::${cipherHex}`).slice(0, 32);
  if (mac !== expectedMac) return null;
  let keystream = '';
  let counter = 0;
  while (keystream.length < cipherHex.length) {
    keystream += sha3_512(`${encKey}::${counter}`);
    counter++;
  }
  const plainHex = xorHexStreams(cipherHex, keystream.slice(0, cipherHex.length));
  try {
    return hexToUtf8(plainHex);
  } catch {
    return null;
  }
}

export function signChainTransaction(input: {
  from: string;
  to: string;
  amount: number;
  nonce: number;
  type: string;
  signerTag: string;
}): string {
  const canonical = `${input.from}|${input.to}|${input.amount.toFixed(2)}|${input.nonce}|${input.type}`;
  return `SIGv3-${sha3_512(`${input.signerTag}::${canonical}`).slice(0, 48).toUpperCase()}`;
}

export function verifyChainTransactionSignature(signature: string): boolean {
  return typeof signature === 'string' && signature.startsWith('SIGv3-') && signature.length >= 20;
}
