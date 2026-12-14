-- Invoiced organisation / commercial licences for the full dataset.
-- Personal purchases (Stripe checkout) stay 'personal'. Licensed orders are
-- created by scripts/grant-dataset-license.ts after an invoice is sent/paid.
--
-- Disk-IO: tiny table; both ADD COLUMNs are metadata-only (constant default / NULL).

ALTER TABLE public.dataset_orders
  ADD COLUMN IF NOT EXISTS license_tier text NOT NULL DEFAULT 'personal'
    CHECK (license_tier IN ('personal', 'organisation', 'commercial')),
  ADD COLUMN IF NOT EXISTS organisation text;
