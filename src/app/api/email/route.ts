import { NextRequest, NextResponse } from 'next/server';
import { getContactToEmail } from '@/lib/utils/env';
import { checkRateLimit, extractClientIp } from '@/lib/security/rate-limit';

export async function GET(request: NextRequest) {
  const ip = extractClientIp(request.headers);
  const limit = checkRateLimit('email-reveal', ip, 15, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  const email = getContactToEmail();
  if (!email) {
    return NextResponse.json(
      { error: 'Direct email is currently unavailable. Please use the contact form.' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  return NextResponse.json(
    { email },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        Pragma: 'no-cache',
      },
    },
  );
}
