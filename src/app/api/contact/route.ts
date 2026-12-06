import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getContactToEmail } from '@/lib/utils/env';
import { checkRateLimit, extractClientIp } from '@/lib/security/rate-limit';

const ContactPayloadSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (at least 2 characters).').max(100),
  email: z.string().trim().email('Enter an email address in the format you@example.com.').max(200),
  intent: z
    .enum(['project', 'contract', 'fulltime', 'general', ''])
    .optional()
    .transform((v) => v ?? ''),
  message: z
    .string()
    .trim()
    .min(10, 'Please include a short note (at least 10 characters).')
    .max(3000),
  company: z.string().optional().default(''), // honeypot field — must stay empty
});

function wantsJsonResponse(request: NextRequest): boolean {
  const accept = request.headers.get('accept') ?? '';
  const contentType = request.headers.get('content-type') ?? '';
  return contentType.includes('application/json') || accept.includes('application/json');
}

function redirectToContact(request: NextRequest, query: string) {
  const url = new URL(`/contact?${query}`, request.url);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest) {
  const jsonMode = wantsJsonResponse(request);
  const ip = extractClientIp(request.headers);
  const limit = checkRateLimit('contact-submit', ip, 5, 10 * 60_000);

  if (!limit.allowed) {
    if (jsonMode) {
      return NextResponse.json(
        { ok: false, error: 'Too many submissions. Please wait a few minutes and try again.' },
        { status: 429 },
      );
    }
    return redirectToContact(request, 'error=rate_limit');
  }

  let rawBody: Record<string, unknown>;
  try {
    const contentType = request.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      rawBody = (await request.json()) as Record<string, unknown>;
    } else {
      const formData = await request.formData();
      rawBody = Object.fromEntries(formData.entries());
    }
  } catch {
    if (jsonMode) {
      return NextResponse.json({ ok: false, error: 'Invalid request body.' }, { status: 400 });
    }
    return redirectToContact(request, 'error=validation');
  }

  const parsed = ContactPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? 'form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    if (jsonMode) {
      return NextResponse.json(
        { ok: false, error: 'Please check the highlighted fields.', fieldErrors },
        { status: 400 },
      );
    }
    return redirectToContact(request, 'error=validation');
  }

  // Honeypot rejection without storing or forwarding payload
  if (parsed.data.company.trim().length > 0) {
    if (jsonMode) {
      return NextResponse.json({ ok: false, error: 'Submission rejected.' }, { status: 400 });
    }
    return redirectToContact(request, 'error=blocked');
  }

  const toEmail = getContactToEmail();
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || 'onboarding@resend.dev';

  if (resendKey && toEmail) {
    try {
      const intentLabel = parsed.data.intent ? ` [${parsed.data.intent}]` : '';
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: parsed.data.email,
          subject: `Portfolio inquiry from ${parsed.data.name}${intentLabel}`,
          text: `From: ${parsed.data.name} <${parsed.data.email}>\nIntent: ${parsed.data.intent || 'general'}\n\n${parsed.data.message}`,
        }),
      });

      if (!res.ok) {
        if (jsonMode) {
          return NextResponse.json(
            {
              ok: false,
              error:
                'Email delivery service returned an error. Please use the copy-email button instead.',
            },
            { status: 502 },
          );
        }
        return redirectToContact(request, 'error=unavailable');
      }
    } catch {
      if (jsonMode) {
        return NextResponse.json(
          {
            ok: false,
            error: 'Could not reach the email delivery service. Please use the copy-email button.',
          },
          { status: 502 },
        );
      }
      return redirectToContact(request, 'error=unavailable');
    }
  } else if (
    process.env.NODE_ENV === 'production' &&
    process.env.PORTFOLIO_ALLOW_SANDBOX_CONTACT !== '1'
  ) {
    if (jsonMode) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Email transport is not configured yet. Please use the copy-email button.',
        },
        { status: 503 },
      );
    }
    return redirectToContact(request, 'error=unavailable');
  }

  if (jsonMode) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }
  return redirectToContact(request, 'sent=1');
}
