import { Resend } from 'resend'

const FROM = process.env.EMAIL_FROM ?? 'Banned Books <onboarding@resend.dev>'
const REPLY_TO = process.env.EMAIL_REPLY_TO

let client: Resend | null = null
function getClient() {
  if (client) return client
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return null
  client = new Resend(apiKey)
  return client
}

export type LicenseInfo = { tier: 'organisation' | 'commercial'; organisation: string }

export type DownloadEmailParams = {
  to: string
  downloadUrl: string
  expiresAt: Date
  orderId: string
  /** Set for invoiced organisation/commercial licences (see scripts/grant-dataset-license.ts). */
  license?: LicenseInfo
}

export async function sendDownloadEmail(params: DownloadEmailParams) {
  const resend = getClient()
  if (!resend) {
    console.warn('[email] RESEND_API_KEY not set — skipping send')
    return { skipped: true as const }
  }

  const { to, downloadUrl, expiresAt, orderId, license } = params
  const licenseName = license ? (license.tier === 'commercial' ? 'Commercial licence' : 'Organisation licence') : null
  const termsUrl = 'https://www.banned-books.org/dataset#organisation-licence'
  const expiresStr = expiresAt.toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  const subject = licenseName ? `Your Banned Books dataset — ${licenseName}` : 'Your Banned Books dataset download'
  const text = [
    'Thanks for your purchase.',
    '',
    'Download your dataset here (valid until ' + expiresStr + '):',
    downloadUrl,
    '',
    'The link can be used multiple times. If you lose this email, the same link is also',
    'shown on the success page right after checkout.',
    '',
    'Updates: your purchase includes 12 months of updates. When the dataset has changed',
    'we email a summary of what changed and a fresh download link (about once a month).',
    '',
    'What you get:',
    '  · Books, bans, authors, countries, reasons (CSV + JSON)',
    '  · Single-file SQLite database with all relations',
    '  · README and license',
    '',
    ...(license
      ? [
          `License: ${licenseName} for ${license.organisation}. The terms are at`,
          `${termsUrl} — together with your invoice they are your licence. They`,
          'supersede the personal-use LICENSE.txt in the archive. Cite as "Banned Books',
          '(https://www.banned-books.org)".',
        ]
      : [
          'License: personal/research use only. Cite as "Banned Books',
          '(https://www.banned-books.org)". See LICENSE.txt in the archive for details.',
        ]),
    '',
    'Need help? Reply to this email or visit',
    'https://www.banned-books.org/about#get-in-touch',
    '',
    `Order: ${orderId}`,
  ].join('\n')

  const html = `<!doctype html>
<html><body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 24px auto; color: #1a1a1a; line-height: 1.5;">
  <h1 style="font-size: 22px; margin: 0 0 16px;">Your Banned Books dataset</h1>
  <p style="margin: 0 0 16px;">Thanks for your purchase.</p>
  <p style="margin: 0 0 24px;">
    <a href="${escapeHtml(downloadUrl)}"
       style="display: inline-block; background: #8b1a1a; color: white; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-weight: 600;">
      Download the dataset →
    </a>
  </p>
  <p style="font-size: 14px; color: #555; margin: 0 0 24px;">
    The link is valid until <strong>${escapeHtml(expiresStr)}</strong> and can be used multiple times.
    If you lose this email, the same link also appears on the confirmation page after checkout.
  </p>
  <p style="font-size: 14px; color: #555; margin: 0 0 24px;">
    <strong>12 months of updates are included.</strong> When the dataset has changed we email a summary
    of what changed and a fresh download link, about once a month.
  </p>

  <h2 style="font-size: 15px; margin: 24px 0 8px;">What's in the archive</h2>
  <ul style="font-size: 14px; color: #333; padding-left: 18px; margin: 0 0 24px;">
    <li>Books, bans, authors, countries, reasons (CSV + JSON)</li>
    <li>Single-file SQLite database with all relations</li>
    <li>README and license</li>
  </ul>

  <h2 style="font-size: 15px; margin: 24px 0 8px;">License</h2>
  ${
    license
      ? `<p style="font-size: 14px; color: #555; margin: 0 0 24px;">
    <strong>${escapeHtml(licenseName ?? '')}</strong> for ${escapeHtml(license.organisation)}.
    The <a href="${termsUrl}" style="color: #8b1a1a;">licence terms</a> together with your invoice are your licence;
    they supersede the personal-use LICENSE.txt in the archive. Cite as
    &ldquo;Banned Books (https://www.banned-books.org)&rdquo;.
  </p>`
      : `<p style="font-size: 14px; color: #555; margin: 0 0 24px;">
    Personal and research use only. Cite as
    &ldquo;Banned Books (https://www.banned-books.org)&rdquo;.
    See LICENSE.txt in the archive for details, or contact us for a redistribution license.
  </p>`
  }

  <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0 16px;" />
  <p style="font-size: 13px; color: #888; margin: 0;">
    Need help? Reply to this email or use the
    <a href="https://www.banned-books.org/about#get-in-touch" style="color: #8b1a1a;">contact form</a>.
  </p>
  <p style="font-size: 11px; color: #aaa; margin: 8px 0 0;">Order ${escapeHtml(orderId)}</p>
</body></html>`

  try {
    const result = await resend.emails.send({
      from: FROM,
      to,
      subject,
      text,
      html,
      ...(REPLY_TO ? { replyTo: REPLY_TO } : {}),
    })
    if (result.error) {
      console.error('[email] resend returned error', result.error)
      return { skipped: false as const, error: result.error.message }
    }
    return { skipped: false as const, id: result.data?.id }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[email] send failed', message)
    return { skipped: false as const, error: message }
  }
}

export type UpdateChange = { label: string; from: number; to: number }

export type DatasetUpdateEmailParams = {
  to: string
  downloadUrl: string
  expiresAt: Date
  orderId: string
  changes: UpdateChange[]
  releaseDate: Date
  updatesUntil: Date
  unsubscribeUrl: string
}

const fmtN = (n: number) => n.toLocaleString('en')
const fmtDelta = (c: UpdateChange) => `${c.to > c.from ? '+' : '−'}${fmtN(Math.abs(c.to - c.from))}`
const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** Monthly "what changed + fresh link" mail for buyers inside their 12-month update window. */
export async function sendDatasetUpdateEmail(params: DatasetUpdateEmailParams) {
  const resend = getClient()
  if (!resend) {
    console.warn('[email] RESEND_API_KEY not set — skipping update send')
    return { skipped: true as const }
  }
  const { to, downloadUrl, expiresAt, orderId, changes, releaseDate, updatesUntil, unsubscribeUrl } = params

  const month = releaseDate.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
  const headline = changes
    .slice(0, 2)
    .map((c) => `${fmtDelta(c)} ${c.label.toLowerCase()}`)
    .join(', ')
  const subject = `Banned Books dataset update — ${month}${headline ? `: ${headline}` : ''}`
  const lastUpdate = fmtDate(updatesUntil)

  const text = [
    `A new version of the Banned Books dataset is ready (${month}).`,
    '',
    'What changed since the last update:',
    ...changes.map((c) => `  · ${c.label}: ${fmtN(c.from)} → ${fmtN(c.to)} (${fmtDelta(c)})`),
    '',
    `Download it here (link valid until ${fmtDate(expiresAt)}):`,
    downloadUrl,
    '',
    `Your 12 months of updates run until ${lastUpdate}. We only email when something has changed.`,
    '',
    `Stop update emails: ${unsubscribeUrl}`,
    `Order: ${orderId}`,
  ].join('\n')

  const rows = changes
    .map(
      (c) =>
        `<tr><td style="padding: 4px 16px 4px 0;">${escapeHtml(c.label)}</td>` +
        `<td style="padding: 4px 8px; color: #777; text-align: right;">${fmtN(c.from)} → ${fmtN(c.to)}</td>` +
        `<td style="padding: 4px 0 4px 8px; font-weight: 600; text-align: right;">${fmtDelta(c)}</td></tr>`,
    )
    .join('')

  const html = `<!doctype html>
<html><body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 24px auto; color: #1a1a1a; line-height: 1.5;">
  <h1 style="font-size: 22px; margin: 0 0 16px;">Dataset update — ${escapeHtml(month)}</h1>
  <p style="margin: 0 0 16px;">A new version of the Banned Books dataset is ready. What changed since the last update:</p>
  <table style="font-size: 14px; border-collapse: collapse; margin: 0 0 24px;">${rows}</table>
  <p style="margin: 0 0 24px;">
    <a href="${escapeHtml(downloadUrl)}"
       style="display: inline-block; background: #8b1a1a; color: white; text-decoration: none; padding: 12px 22px; border-radius: 8px; font-weight: 600;">
      Download the new version →
    </a>
  </p>
  <p style="font-size: 14px; color: #555; margin: 0 0 24px;">
    The link is valid until <strong>${escapeHtml(fmtDate(expiresAt))}</strong>.
    Your 12 months of updates run until <strong>${escapeHtml(lastUpdate)}</strong>; we only email when something has changed.
  </p>
  <hr style="border: none; border-top: 1px solid #eee; margin: 32px 0 16px;" />
  <p style="font-size: 12px; color: #888; margin: 0;">
    Don&rsquo;t want these emails? <a href="${escapeHtml(unsubscribeUrl)}" style="color: #8b1a1a;">Stop update emails</a>.
    Your download link keeps working.
  </p>
  <p style="font-size: 11px; color: #aaa; margin: 8px 0 0;">Order ${escapeHtml(orderId)}</p>
</body></html>`

  try {
    const result = await resend.emails.send({
      from: FROM,
      to,
      subject,
      text,
      html,
      headers: {
        'List-Unsubscribe': `<${unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      ...(REPLY_TO ? { replyTo: REPLY_TO } : {}),
    })
    if (result.error) {
      console.error('[email] resend returned error', result.error)
      return { skipped: false as const, error: result.error.message }
    }
    return { skipped: false as const, id: result.data?.id }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    console.error('[email] update send failed', message)
    return { skipped: false as const, error: message }
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => (
    c === '&' ? '&amp;' :
    c === '<' ? '&lt;' :
    c === '>' ? '&gt;' :
    c === '"' ? '&quot;' : '&#39;'
  ))
}
