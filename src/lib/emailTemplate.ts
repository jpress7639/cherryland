/**
 * HQ notification email for a new contact-form inquiry.
 * Plain table layout + inline styles, which is what email clients render reliably.
 * Every user-supplied value is HTML-escaped before it goes into the markup.
 */

export type Inquiry = {
  name: string;
  email: string;
  message: string;
  location?: string;
  project?: string;
  service?: string;
  budget?: string;
};

const CHERRY = '#8f1a2c';
const INK = '#1c1412';
const SOFT = '#6b5b57';
const CREAM = '#f4ece6';
const LINE = '#e6d9d1';

const esc = (v: string) =>
  v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

/** Escaped, with line breaks kept. */
const multiline = (v: string) => esc(v).replace(/\r?\n/g, '<br>');

export function inquirySubject(i: Inquiry): string {
  const subject = `New inquiry: ${i.project || i.name}${i.service ? ` (${i.service})` : ''}`;
  return subject.replace(/[\r\n]+/g, ' ');
}

export function inquiryText(i: Inquiry): string {
  const lines = [`Name: ${i.name}`, `Email: ${i.email}`];
  if (i.location) lines.push(`Location: ${i.location}`);
  if (i.project) lines.push(`Artist / project: ${i.project}`);
  if (i.service) lines.push(`Service: ${i.service}`);
  if (i.budget) lines.push(`Budget: ${i.budget}`);
  lines.push('', i.message);
  return lines.join('\n');
}

export function inquiryHtml(i: Inquiry): string {
  const details: [string, string][] = [
    ['Name', i.name],
    ['Email', i.email],
    ...(i.location ? ([['Location', i.location]] as [string, string][]) : []),
    ...(i.project ? ([['Artist / project', i.project]] as [string, string][]) : []),
    ...(i.service ? ([['Service', i.service]] as [string, string][]) : []),
    ...(i.budget ? ([['Budget', i.budget]] as [string, string][]) : []),
  ];

  const rows = details
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid ${LINE};width:130px;vertical-align:top;font:600 11px/1.4 Helvetica,Arial,sans-serif;letter-spacing:0.08em;text-transform:uppercase;color:${SOFT};">${esc(label)}</td>
          <td style="padding:10px 0;border-bottom:1px solid ${LINE};vertical-align:top;font:400 15px/1.5 Helvetica,Arial,sans-serif;color:${INK};">${
            label === 'Email'
              ? `<a href="mailto:${esc(value)}" style="color:${CHERRY};text-decoration:none;">${esc(value)}</a>`
              : esc(value)
          }</td>
        </tr>`,
    )
    .join('');

  const replyHref = `mailto:${esc(i.email)}?subject=${encodeURIComponent(`Re: ${inquirySubject(i).replace(/^New inquiry: /, '')}`)}`;

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(inquirySubject(i))}</title>
  </head>
  <body style="margin:0;padding:0;background:${CREAM};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${CREAM};">
      <tr>
        <td align="center" style="padding:32px 16px;">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:8px;overflow:hidden;">
            <tr>
              <td style="background:${CHERRY};padding:22px 32px;font:italic 500 22px/1 Georgia,'Times New Roman',serif;color:#ffffff;">
                Cherryland
              </td>
            </tr>
            <tr>
              <td style="padding:32px 32px 8px;">
                <p style="margin:0 0 6px;font:600 11px/1.4 Helvetica,Arial,sans-serif;letter-spacing:0.1em;text-transform:uppercase;color:${CHERRY};">New inquiry</p>
                <h1 style="margin:0;font:400 28px/1.2 Georgia,'Times New Roman',serif;color:${INK};">${esc(i.project || i.name)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:16px 32px 0;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 32px 0;">
                <p style="margin:0 0 10px;font:600 11px/1.4 Helvetica,Arial,sans-serif;letter-spacing:0.08em;text-transform:uppercase;color:${SOFT};">Message</p>
                <div style="padding:18px 20px;background:${CREAM};border-radius:6px;font:400 15px/1.65 Helvetica,Arial,sans-serif;color:${INK};">${multiline(i.message)}</div>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px 36px;">
                <a href="${replyHref}" style="display:inline-block;padding:12px 22px;background:${CHERRY};border-radius:999px;font:600 14px/1 Helvetica,Arial,sans-serif;color:#ffffff;text-decoration:none;">Reply to ${esc(i.name)}</a>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:1px solid ${LINE};font:400 12px/1.5 Helvetica,Arial,sans-serif;color:${SOFT};">
                Sent from the contact form at cherryland.la. Hitting reply on this email also goes straight to ${esc(i.name)}.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}