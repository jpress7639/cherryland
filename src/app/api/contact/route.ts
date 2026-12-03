import { NextResponse } from 'next/server';
import { domainCanReceiveMail } from '@/lib/emailDomain';

export const runtime = 'nodejs';

type Payload = {
  name?: string;
  email?: string;
  location?: string;
  project?: string;
  service?: string;
  budget?: string;
  message?: string;
  company?: string; // honeypot: real people never see this field
  startedAt?: number; // when the form was shown, set by the browser
  'cf-turnstile-response'?: string; // Cloudflare Turnstile token
};

const clean = (v: unknown, max = 4000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const oneLine = (v: string) => v.replace(/[\r\n]+/g, ' ');
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const urlRe = /https?:\/\//gi;

const MAX_BODY_CHARS = 20_000;
const MIN_FILL_MS = 2_500; // a person needs more than this to fill the form
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX = 5; // submissions per IP per window

/**
 * Best-effort limiter. State lives in this server instance's memory, so on serverless hosting it slows
 * down simple floods but is not a hard guarantee. For a hard limit add a Vercel Firewall rate-limit rule
 * on /api/contact (see README).
 */
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) {
    for (const [key, times] of hits) if (times.every((t) => now - t >= RATE_WINDOW_MS)) hits.delete(key);
  }
  return recent.length > RATE_MAX;
}

/** Cross-site posts (another website submitting to this endpoint from a visitor's browser) are refused. */
function sameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin');
  if (!origin) return true; // non-browser clients send none; they still face every other check
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type TurnstileResult = 'ok' | 'failed' | 'unavailable';

async function verifyTurnstile(token: string, ip: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return 'ok'; // not configured: the other checks still apply
  if (!token) return 'failed';
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token, ...(ip !== 'unknown' ? { remoteip: ip } : {}) }),
      signal: AbortSignal.timeout(5_000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true ? 'ok' : 'failed';
  } catch {
    return 'unavailable';
  }
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Request not allowed.' }, { status: 403 });

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  if (rateLimited(ip)) {
    return NextResponse.json({ error: 'Too many inquiries from this connection. Please try again later.' }, { status: 429 });
  }

  let body: Payload;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_CHARS) return NextResponse.json({ error: 'Message is too long.' }, { status: 413 });
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new Error('not an object');
    body = parsed as Payload;
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  // Bots fill the hidden field or post without ever loading the form. Pretend success and drop it.
  const startedAt = Number(body.startedAt);
  if (clean(body.company) || !Number.isFinite(startedAt)) return NextResponse.json({ ok: true });
  if (Date.now() - startedAt < MIN_FILL_MS) {
    return NextResponse.json({ error: 'That was quick. Please try sending again.' }, { status: 429 });
  }

  const human = await verifyTurnstile(clean(body['cf-turnstile-response'], 4096), ip);
  if (human === 'failed') {
    return NextResponse.json({ error: 'Please complete the security check and try again.' }, { status: 422 });
  }
  if (human === 'unavailable') {
    return NextResponse.json({ error: 'Could not run the security check. Try again in a moment.' }, { status: 503 });
  }

  const name = clean(body.name, 200);
  const email = clean(body.email, 320);
  const message = clean(body.message);
  const location = clean(body.location, 200);
  const project = clean(body.project, 200);
  const service = clean(body.service, 100);
  const budget = clean(body.budget, 100);

  if (!name) return NextResponse.json({ error: 'Add your name.' }, { status: 422 });
  if (!emailRe.test(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 422 });
  const domain = email.split('@')[1].toLowerCase();
  if (!(await domainCanReceiveMail(domain))) {
    return NextResponse.json({ error: "That email domain doesn't look right. Please check for typos." }, { status: 422 });
  }
  if (!message) return NextResponse.json({ error: 'Tell us a little about the project.' }, { status: 422 });

  // Link-stuffed fields are almost always spam
  if ([name, location, project].some((v) => /https?:\/\//i.test(v))) return NextResponse.json({ ok: true });
  if ((message.match(urlRe) ?? []).length > 5) {
    return NextResponse.json({ error: 'Please include fewer links in your message.' }, { status: 422 });
  }

  const lines = [`Name: ${name}`, `Email: ${email}`];
  if (location) lines.push(`Location: ${location}`);
  if (project) lines.push(`Artist / project: ${project}`);
  if (service) lines.push(`Service: ${service}`);
  if (budget) lines.push(`Budget: ${budget}`);
  lines.push('', message);
  const text = lines.join('\n');

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;

  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    if (process.env.NODE_ENV !== 'production') {
      console.log('[contact] email not configured, logging inquiry instead:\n' + text);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: 'Email is not configured on the server.' }, { status: 500 });
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      reply_to: email,
      subject: oneLine(`New inquiry: ${project || name}${service ? ` (${service})` : ''}`),
      text,
    }),
  });

  if (!res.ok) {
    console.error('[contact] Resend error', res.status, await res.text());
    return NextResponse.json({ error: 'Could not send your inquiry. Try again in a moment.' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
