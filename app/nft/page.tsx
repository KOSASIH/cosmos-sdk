'use client';

import React, { useState } from 'react';
import type { NftRarity } from '@/lib/infinity_engine';
import { useDevnet } from '@/lib/devnet-store';

const EMOJI_OPTIONS = ['🛡️', '⚛️', '🛰️', '💠', '🌌', '🔮', '⚡', '🧬'];
const RARITIES: NftRarity[] = ['Common', 'Rare', 'Epic', 'Mythic'];

export default function NftPage() {
  const { state, activeWallet, mintNft, transferNft, listNftForSale, buyNft } = useDevnet();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🛡️');
  const [rarity, setRarity] = useState<NftRarity>('Epic');
  const [sellPrices, setSellPrices] = useState<Record<string, string>>({});
  const [transferTargets, setTransferTargets] = useState<Record<string, string>>({});

  const handleMint = (e: React.FormEvent) => {
    e.preventDefault();
    const res = mintNft(name, emoji, rarity);
    if (res.ok) setName('');
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Modul x/nft · Mint NFT Infinity, Galeri, Transfer &amp; Marketplace INFC (Simulasi)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">NFT Studio &amp; Marketplace (INFC)</h1>
      </div>

      {/* Form Mint NFT */}
      <form
        onSubmit={handleMint}
        className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">Mint NFT Infinity Baru</h2>
          <span className="text-xs font-mono text-[var(--text-muted)]">Biaya Mint: 25 INFC</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="nft-name" className="block text-xs font-medium mb-1.5">
              Nama NFT
            </label>
            <input
              id="nft-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Infinity Chain Relic #03"
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label htmlFor="nft-rarity" className="block text-xs font-medium mb-1.5">
              Rarity
            </label>
            <select
              id="nft-rarity"
              value={rarity}
              onChange={(e) => setRarity(e.target.value as NftRarity)}
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-sm focus:outline-none focus:border-sky-500"
            >
              {RARITIES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium mb-1.5">Gambar Emoji</span>
            <div className="flex flex-wrap gap-1.5">
              {EMOJI_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setEmoji(item)}
                  className={`w-9 h-9 rounded-lg border text-lg flex items-center justify-center transition-colors ${
                    emoji === item
                      ? 'border-sky-500 bg-sky-500/15'
                      : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
          >
            Mint NFT (25 INFC)
          </button>
        </div>
      </form>

      {/* Gallery Grid NFT */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {state.nft.map((item) => {
          const isOwner = item.owner === activeWallet.address;
          const sellVal = sellPrices[item.tokenId] ?? String(item.priceInfc || 500);
          const targetVal =
            transferTargets[item.tokenId] ??
            state.wallets.find((w) => w.address !== activeWallet.address)?.address ??
            '';

          return (
            <article
              key={item.tokenId}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="h-32 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-center text-5xl">
                  <span role="img" aria-label={item.name}>
                    {item.emoji}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-sky-500">{item.tokenId}</span>
                    <span className="font-mono font-semibold text-amber-500">{item.rarity}</span>
                  </div>
                  <h3 className="mt-1 text-base font-semibold">{item.name}</h3>
                  <p className="mt-1 text-[11px] font-mono text-[var(--text-muted)] truncate">
                    Owner: {isOwner ? `${activeWallet.label} (Anda)` : item.owner}
                  </p>
                  <p className="mt-1 text-[11px] font-mono text-[var(--text-muted)] truncate">
                    SHA3-512: {item.sha3512Digest.slice(0, 22)}...
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2.5">
                {isOwner ? (
                  <>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={sellVal}
                        onChange={(e) =>
                          setSellPrices((prev) => ({ ...prev, [item.tokenId]: e.target.value }))
                        }
                        className="w-28 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs font-mono tabular-nums"
                        aria-label="Harga Jual INFC"
                      />
                      <button
                        type="button"
                        onClick={() => listNftForSale(item.tokenId, Number(sellVal) || 0)}
                        className="flex-1 px-3 py-1.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-md transition-colors whitespace-nowrap"
                      >
                        {item.forSale ? 'Update Harga Jual' : 'Jual di Marketplace'}
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={targetVal}
                        onChange={(e) =>
                          setTransferTargets((prev) => ({ ...prev, [item.tokenId]: e.target.value }))
                        }
                        className="flex-1 rounded-md bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-2.5 py-1.5 text-xs"
                        aria-label="Tujuan Transfer NFT"
                      >
                        {state.wallets
                          .filter((w) => w.address !== activeWallet.address)
                          .map((w) => (
                            <option key={w.address} value={w.address}>
                              {w.label}
                            </option>
                          ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => transferNft(item.tokenId, targetVal)}
                        className="px-3 py-1.5 text-xs font-medium bg-[var(--bg-subtle)] hover:opacity-85 border border-[var(--border-hairline)] rounded-md transition-colors whitespace-nowrap"
                      >
                        Transfer
                      </button>
                    </div>
                  </>
                ) : item.forSale ? (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-mono tabular-nums font-semibold text-emerald-500">
                      {item.priceInfc.toLocaleString()} INFC
                    </span>
                    <button
                      type="button"
                      onClick={() => buyNft(item.tokenId)}
                      className="px-4 py-2 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Beli dengan INFC
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--text-muted)]">Tidak dijual oleh pemilik</p>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
