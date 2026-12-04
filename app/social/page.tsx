'use client';

import React, { useState } from 'react';
import { Heart, MessageCircle, ShieldCheck, UserCheck, UserPlus } from 'lucide-react';
import { useDevnet } from '@/lib/devnet-store';

export default function InfinitySocialPage() {
  const {
    state,
    activeWallet,
    createSocialPost,
    toggleLikePost,
    addCommentPost,
    toggleFollowValidator,
  } = useDevnet();
  const [postContent, setPostContent] = useState('');
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const handlePost = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createSocialPost(postContent);
    if (res.ok) setPostContent('');
  };

  const handleComment = (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    const text = commentInputs[postId] ?? '';
    const res = addCommentPost(postId, text);
    if (res.ok) {
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">
          Infinity Social On-Chain · Posting Status, Like, Comment &amp; Follow Genesis Validators
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Infinity Social Feed</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Feed */}
        <div className="lg:col-span-8 space-y-6">
          <form
            onSubmit={handlePost}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4"
          >
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>
                Posting sebagai <strong className="text-[var(--text-primary)]">{activeWallet.label}</strong>
              </span>
              <span className="font-mono">{activeWallet.address}</span>
            </div>
            <textarea
              rows={3}
              value={postContent}
              onChange={(e) => setPostContent(e.target.value)}
              placeholder="Bagikan pembaruan jaringan, hasil staking INFC, atau ide governance..."
              className="w-full rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3.5 text-sm focus:outline-none focus:border-sky-500"
              required
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 rounded-lg transition-colors whitespace-nowrap"
              >
                Posting Status
              </button>
            </div>
          </form>

          {/* Posts */}
          <section className="space-y-4">
            {state.socialPosts.map((post) => (
              <article
                key={post.id}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold">{post.authorName}</span>
                      {post.isValidator && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-500">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Genesis Validator
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">
                      {post.authorAddress}
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-[var(--text-muted)]">
                    {new Date(post.timestamp).toLocaleTimeString('id-ID')}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-primary)]">{post.content}</p>

                <div className="flex items-center gap-4 pt-2 border-t border-[var(--border-hairline)] text-xs">
                  <button
                    type="button"
                    onClick={() => toggleLikePost(post.id)}
                    className={`inline-flex items-center gap-1.5 font-mono transition-colors ${
                      post.likedByUser ? 'text-red-500 font-semibold' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${post.likedByUser ? 'fill-red-500' : ''}`} />
                    <span>{post.likes} Like</span>
                  </button>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[var(--text-muted)]">
                    <MessageCircle className="w-4 h-4" />
                    <span>{post.comments.length} Komentar</span>
                  </span>
                </div>

                {/* Comments List */}
                {post.comments.length > 0 && (
                  <div className="space-y-2 pt-2">
                    {post.comments.map((cmt) => (
                      <div
                        key={cmt.id}
                        className="p-3 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-sky-500">{cmt.author}</span>
                          <span className="font-mono text-[var(--text-muted)]">
                            {new Date(cmt.timestamp).toLocaleTimeString('id-ID')}
                          </span>
                        </div>
                        <p>{cmt.text}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={(e) => handleComment(post.id, e)} className="flex gap-2">
                  <input
                    type="text"
                    value={commentInputs[post.id] ?? ''}
                    onChange={(e) =>
                      setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder="Tulis komentar..."
                    className="flex-1 rounded-lg bg-[var(--bg-canvas)] border border-[var(--border-hairline)] px-3 py-2 text-xs focus:outline-none focus:border-sky-500"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 text-xs font-medium bg-[var(--bg-subtle)] hover:border-sky-500 border border-[var(--border-hairline)] rounded-lg transition-colors whitespace-nowrap"
                  >
                    Kirim
                  </button>
                </form>
              </article>
            ))}
          </section>
        </div>

        {/* Follow 5 Genesis Validators */}
        <aside className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4 self-start">
          <div>
            <h2 className="text-sm font-semibold">Follow Genesis Validators</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Ikuti validator PQC untuk pembaruan jaringan &amp; proposal
            </p>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {state.validators.map((val) => {
              const followed = state.followedValidators.includes(val.operatorAddress);
              return (
                <div
                  key={val.operatorAddress}
                  className="py-3 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{val.moniker}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)]">
                      {val.pqcAlgorithm}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFollowValidator(val.operatorAddress)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors shrink-0 ${
                      followed
                        ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] hover:border-sky-500'
                    }`}
                  >
                    {followed ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}
