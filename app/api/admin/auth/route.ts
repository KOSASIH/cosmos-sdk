import { NextResponse } from 'next/server';
import {
  authenticateOrClaimAdmin,
  getAdminAuthStatus,
  verifyAdminSessionToken,
} from '@/lib/server-chain-store';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const authHeader = req.headers.get('authorization');
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
  const session = verifyAdminSessionToken(token);
  const status = getAdminAuthStatus();
  return NextResponse.json(
    {
      ...status,
      authenticated: session.valid,
      actor: session.actor ?? null,
    },
    { status: 200 }
  );
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      username?: string;
      pin?: string;
      mode?: 'login' | 'claim';
    };
    const res = authenticateOrClaimAdmin(body ?? {});
    if (!res.ok) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }
    return NextResponse.json(
      {
        ok: true,
        token: res.token,
        claimed: Boolean('claimed' in res && res.claimed),
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ error: 'Payload JSON tidak valid' }, { status: 400 });
  }
}
