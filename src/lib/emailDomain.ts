import { promises as dns } from 'node:dns';

const TIMEOUT_MS = 2500;

const withTimeout = <T,>(p: Promise<T>) =>
  Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), TIMEOUT_MS))]);

/**
 * Can this domain receive email? True when it has MX records, or (per the email standards)
 * an A/AAAA record to fall back on. A definitive "doesn't exist" answer returns false;
 * a DNS outage or timeout returns true so a flaky lookup never blocks a real customer.
 */
export async function domainCanReceiveMail(domain: string): Promise<boolean> {
  try {
    const mx = await withTimeout(dns.resolveMx(domain));
    if (mx.some((r) => r.exchange && r.exchange !== '.')) return true; // "." is a null MX: explicitly no mail
    return false;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== 'ENODATA' && code !== 'ENOTFOUND') return true; // timeout / server failure: let it through
  }
  try {
    const [a, aaaa] = await Promise.allSettled([withTimeout(dns.resolve4(domain)), withTimeout(dns.resolve6(domain))]);
    const found = [a, aaaa].some((r) => r.status === 'fulfilled' && r.value.length > 0);
    const outage = [a, aaaa].some((r) => r.status === 'rejected' && !['ENODATA', 'ENOTFOUND'].includes((r.reason as NodeJS.ErrnoException).code ?? ''));
    return found || outage;
  } catch {
    return true;
  }
}