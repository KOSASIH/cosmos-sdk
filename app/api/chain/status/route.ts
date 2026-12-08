import { NextResponse } from 'next/server';
import { getChainStatusPayload } from '@/lib/server-chain-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(getChainStatusPayload(), { status: 200 });
}
