import { NextResponse } from 'next/server';
import { getBlockPayload } from '@/lib/server-chain-store';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  context: { params: Promise<{ height: string }> }
) {
  const { height } = await context.params;
  const result = getBlockPayload(height);
  if ('error' in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }
  return NextResponse.json(result.data, { status: 200 });
}
