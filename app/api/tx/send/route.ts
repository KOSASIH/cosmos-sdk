import { NextResponse } from 'next/server';
import { executeServerTxSend } from '@/lib/server-chain-store';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      from?: string;
      to?: string;
      amount?: number;
      pinHash?: string;
      nonce?: number;
      memo?: string;
    };
    const result = executeServerTxSend(body ?? {});
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result.data, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid' }, { status: 400 });
  }
}
