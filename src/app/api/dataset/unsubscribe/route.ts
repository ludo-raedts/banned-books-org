import type { NextRequest } from 'next/server'
import { adminClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const page = (body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Dataset update emails</title></head>` +
      `<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:480px;margin:48px auto;padding:0 20px;color:#1a1a1a;line-height:1.5">${body}</body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } },
  )

// GET only shows a confirm button: mail scanners and link prefetchers open
// links, and must not unsubscribe anyone. POST (the button, or a mail client's
// one-click List-Unsubscribe-Post) does the actual opt-out.
export async function GET(req: NextRequest) {
  const order = req.nextUrl.searchParams.get('order') ?? ''
  if (!UUID.test(order)) return page('<h1>Invalid link</h1>', 400)
  return page(
    `<h1 style="font-size:22px">Stop dataset update emails?</h1>
     <p>You will no longer get the monthly update summary. Your existing download link keeps working until it expires.</p>
     <form method="POST" action="/api/dataset/unsubscribe?order=${order}">
       <button type="submit" style="background:#8b1a1a;color:#fff;border:0;border-radius:8px;padding:12px 22px;font-weight:600;cursor:pointer">Stop update emails</button>
     </form>`,
  )
}

export async function POST(req: NextRequest) {
  const order = req.nextUrl.searchParams.get('order') ?? ''
  if (!UUID.test(order)) return page('<h1>Invalid link</h1>', 400)
  const { error } = await adminClient()
    .from('dataset_orders')
    .update({ updates_unsubscribed_at: new Date().toISOString() })
    .eq('id', order)
  if (error) {
    console.error('[dataset/unsubscribe]', error)
    return page('<h1>Something went wrong</h1><p>Please try again, or use the contact form on the About page.</p>', 500)
  }
  return page('<h1 style="font-size:22px">Done</h1><p>You will not receive any more update emails.</p>')
}
