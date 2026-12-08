import { NextResponse } from 'next/server';
import { getTxPayload } from '@/lib/server-chain-store';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  context: { params: Promise<{ txHash: string }> }
) {
  const { txHash } = await context.params;
  const result = getTxPayload(decodeURIComponent(txHash));
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result.data, { status: 200 });
}
