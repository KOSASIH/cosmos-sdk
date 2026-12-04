'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CodeViewer({ code, filename }: { code: string; filename: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback jika clipboard API dibatasi browser
    }
  };

  return (
    <div className="border border-slate-800 rounded-xl bg-[#0F172A] overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-4 bg-[#111827]">
        <span className="text-xs font-mono text-slate-300 truncate">{filename}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-md transition-colors whitespace-nowrap shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Disalin' : 'Salin Kode'}</span>
        </button>
      </div>
      <pre className="p-4 sm:p-5 overflow-x-auto text-xs leading-relaxed font-mono text-slate-200 max-h-[680px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}
