import { NextResponse } from 'next/server';
import { getWalletPayload } from '@/lib/server-chain-store';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  context: { params: Promise<{ address: string }> }
) {
  const { address } = await context.params;
  const result = getWalletPayload(decodeURIComponent(address));
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result.data, { status: 200 });
}
