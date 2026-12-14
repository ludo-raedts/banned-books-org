'use client'

import { track } from '@vercel/analytics'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'

// Organisation / Commercial licence request for the full dataset. Posts to
// /api/dataset/license-request, which mails us the details plus the command to
// run once the invoice is paid. We answer with an invoice; see
// docs/dataset-license-runbook.md.
const input =
  'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition'

type Phase = 'idle' | 'sending' | 'done' | 'error'

export default function LicenseRequestForm() {
  const [phase, setPhase] = useState<Phase>('idle')
  const [error, setError] = useState('')
  // Page-load time: the server rejects submissions that come back implausibly fast.
  const startedAt = useRef(Date.now())

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (phase === 'sending') return
    setPhase('sending')
    setError('')
    const f = new FormData(e.currentTarget)
    const field = (k: string) => String(f.get(k) ?? '')
    try {
      const res = await fetch('/api/dataset/license-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          organisation: field('organisation'),
          tier: field('tier'),
          name: field('name'),
          email: field('email'),
          billing: field('billing'),
          use: field('use'),
          website: field('website'), // honeypot
          t: startedAt.current,
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.')
        setPhase('error')
        return
      }
      track('Dataset License Requested', { tier: field('tier') })
      setPhase('done')
    } catch {
      setError('No connection. Please try again.')
      setPhase('error')
    }
  }

  if (phase === 'done') {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 px-6 py-5 text-sm text-green-800">
        Thank you — we will send an invoice to the address you gave, usually within two working days. The
        licence starts when it is paid.
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      {/* Honeypot: invisible to people, tempting to bots. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="lr-website">Website</label>
        <input id="lr-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lr-org" className="text-sm font-medium text-gray-700">
            Organisation <span className="text-red-500">*</span>
          </label>
          <input id="lr-org" name="organisation" type="text" required maxLength={200} className={input} placeholder="Legal name" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lr-tier" className="text-sm font-medium text-gray-700">
            Licence <span className="text-red-500">*</span>
          </label>
          <select id="lr-tier" name="tier" required defaultValue="organisation" className={input}>
            <option value="organisation">Organisation — $149</option>
            <option value="commercial">Commercial — $299</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lr-name" className="text-sm font-medium text-gray-700">
            Your name <span className="text-red-500">*</span>
          </label>
          <input id="lr-name" name="name" type="text" required maxLength={120} className={input} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lr-email" className="text-sm font-medium text-gray-700">
            Email for invoice and download <span className="text-red-500">*</span>
          </label>
          <input id="lr-email" name="email" type="email" required maxLength={200} className={input} placeholder="you@organisation.org" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="lr-vat" className="text-sm font-medium text-gray-700">
          VAT / tax number and billing address <span className="text-gray-400 font-normal">(optional, for the invoice)</span>
        </label>
        <textarea id="lr-vat" name="billing" rows={2} maxLength={600} className={`${input} resize-y`} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="lr-use" className="text-sm font-medium text-gray-700">
          What will you use the data for? <span className="text-red-500">*</span>
        </label>
        <textarea
          id="lr-use"
          name="use"
          required
          rows={3}
          maxLength={2000}
          className={`${input} resize-y`}
          placeholder="A sentence or two is enough, e.g. 'collection analysis for our library' or 'metadata in our reading app'."
        />
      </div>
      {phase === 'error' && (
        <p role="alert" className="text-sm text-red-600">{error}</p>
      )}
      <button
        type="submit"
        disabled={phase === 'sending'}
        className="self-start bg-oxblood hover:bg-brand-dark text-cream font-serif font-semibold rounded-sm px-5 py-2.5 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {phase === 'sending' ? 'Sending…' : 'Request a licence and invoice →'}
      </button>
    </form>
  )
}
