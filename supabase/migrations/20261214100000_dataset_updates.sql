-- 12 months of updates included with the full dataset.
--
--  * dataset_orders.updates_until  — end of the update window. DEFAULT is
--    evaluated at INSERT, so the Stripe webhook needs no code change and keeps
--    working before/after this migration. Existing orders are backfilled to
--    paid_at + 12 months (generous: they bought under "one-time, no updates").
--  * dataset_orders.updates_unsubscribed_at — buyer opted out of update mail.
--  * dataset_releases      — one row per monthly update that was worth sending:
--    a snapshot of the catalogue counts, so the next release can be diffed.
--  * dataset_release_sends — which order got which release (idempotent sends).
--
-- Disk-IO: tiny tables (<100 rows each), one nullable-default ADD COLUMN on a
-- table of a few rows. No aggregation at request time.

ALTER TABLE public.dataset_orders
  ADD COLUMN IF NOT EXISTS updates_until timestamptz NOT NULL DEFAULT (now() + interval '12 months'),
  ADD COLUMN IF NOT EXISTS updates_unsubscribed_at timestamptz;

UPDATE public.dataset_orders
   SET updates_until = paid_at + interval '12 months'
 WHERE paid_at IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.dataset_releases (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  counts     jsonb NOT NULL
);

CREATE TABLE IF NOT EXISTS public.dataset_release_sends (
  release_id uuid NOT NULL REFERENCES public.dataset_releases(id) ON DELETE CASCADE,
  order_id   uuid NOT NULL REFERENCES public.dataset_orders(id) ON DELETE CASCADE,
  sent_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (release_id, order_id)
);

-- Service role only: RLS on, no policies.
ALTER TABLE public.dataset_releases      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dataset_release_sends ENABLE ROW LEVEL SECURITY;
