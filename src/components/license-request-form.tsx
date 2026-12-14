'use client'

import { useForm, ValidationError } from '@formspree/react'
import { track } from '@vercel/analytics'
import { useEffect } from 'react'

// Organisation / Commercial licence request for the full dataset. Same
// Formspree endpoint as the contact form (arrives in the same inbox, with its
// spam filtering); `_subject` makes these easy to tell apart. We answer with an
// invoice; scripts/grant-dataset-license.ts activates the licence once paid.
const input =
  'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:border-transparent transition'

export default function LicenseRequestForm() {
  const [state, handleSubmit] = useForm('xeevwlnn')

  useEffect(() => {
    if (state.succeeded) track('Dataset License Requested')
  }, [state.succeeded])

  if (state.succeeded) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 px-6 py-5 text-sm text-green-800">
        Thank you — we will send an invoice to the address you gave, usually within two working days. The
        licence starts when it is paid.
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <input type="hidden" name="_subject" value="Dataset licence request" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lr-org" className="text-sm font-medium text-gray-700">
            Organisation <span className="text-red-500">*</span>
          </label>
          <input id="lr-org" name="organization" type="text" required className={input} placeholder="Legal name" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lr-tier" className="text-sm font-medium text-gray-700">
            Licence <span className="text-red-500">*</span>
          </label>
          <select id="lr-tier" name="licence" required defaultValue="organisation" className={input}>
            <option value="organisation">Organisation — $149</option>
            <option value="commercial">Commercial — $299</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lr-name" className="text-sm font-medium text-gray-700">
            Your name <span className="text-red-500">*</span>
          </label>
          <input id="lr-name" name="name" type="text" required className={input} />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="lr-email" className="text-sm font-medium text-gray-700">
            Email for invoice and download <span className="text-red-500">*</span>
          </label>
          <input id="lr-email" name="email" type="email" required className={input} placeholder="you@organisation.org" />
          <ValidationError prefix="Email" field="email" errors={state.errors} className="text-xs text-red-500" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="lr-vat" className="text-sm font-medium text-gray-700">
          VAT / tax number and billing address <span className="text-gray-400 font-normal">(optional, for the invoice)</span>
        </label>
        <textarea id="lr-vat" name="billing" rows={2} className={`${input} resize-y`} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="lr-use" className="text-sm font-medium text-gray-700">
          What will you use the data for? <span className="text-red-500">*</span>
        </label>
        <textarea
          id="lr-use"
          name="message"
          required
          rows={3}
          className={`${input} resize-y`}
          placeholder="A sentence or two is enough, e.g. 'collection analysis for our library' or 'metadata in our reading app'."
        />
        <ValidationError prefix="Message" field="message" errors={state.errors} className="text-xs text-red-500" />
      </div>
      <button
        type="submit"
        disabled={state.submitting}
        className="self-start bg-oxblood hover:bg-brand-dark text-cream font-serif font-semibold rounded-sm px-5 py-2.5 text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {state.submitting ? 'Sending…' : 'Request a licence and invoice →'}
      </button>
    </form>
  )
}
