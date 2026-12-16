-- /admin/stats: country / referrer breakdown for a SELECTION (e.g. only the
-- visitors that came from "Social", or only those from Germany). The daily
-- rollups have no referrer x country cross-section, so this reads the raw
-- pageviews rows of the window, filtered like admin_top_pages / admin_window_totals.
--
-- p_per_day = true: visitors are counted per UTC day and summed (same
-- convention as the rollups, since visitor_hash is salted per day); false: unique
-- within the window (the "Last 24h" view).
--
-- DISK-IO: aggregates after a filter on viewed_at (+ host / country), the same scan
-- shape as admin_top_pages (cached 5 min, range <= 90 days = the raw retention).
-- The distinct-visitor sort is per (day, key) group and only over the selected
-- rows, nowhere near the 90-day unfiltered country query that spilled (20261116150000).
CREATE FUNCTION public.admin_scoped_dim(
    p_dim text,
    p_from timestamptz,
    p_to timestamptz,
    p_referrer text DEFAULT NULL,
    p_referrers text[] DEFAULT NULL,
    p_country text DEFAULT NULL,
    p_per_day boolean DEFAULT true,
    p_limit integer DEFAULT 50
) RETURNS TABLE (key text, visitors bigint, pageviews bigint)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path = pg_catalog, public
    AS $$
  SELECT t.key, sum(t.v)::bigint AS visitors, sum(t.n)::bigint AS pageviews
  FROM (
    SELECT CASE WHEN p_dim = 'country' THEN coalesce(pv.country, '')
                ELSE coalesce(pv.referrer_host, '') END AS key,
           CASE WHEN p_per_day THEN (pv.viewed_at AT TIME ZONE 'UTC')::date END AS day,
           count(DISTINCT pv.visitor_hash) AS v,
           count(*) AS n
    FROM pageviews pv
    WHERE pv.viewed_at >= p_from
      AND pv.viewed_at <  p_to
      AND p_dim IN ('country', 'referrer')
      AND (p_referrer IS NULL
           OR (p_referrer = '' AND pv.referrer_host IS NULL)
           OR pv.referrer_host = p_referrer)
      AND (p_referrers IS NULL OR pv.referrer_host = ANY(p_referrers))
      AND (p_country IS NULL
           OR (p_country = '' AND pv.country IS NULL)
           OR pv.country = p_country)
    GROUP BY 1, 2
  ) t
  GROUP BY t.key
  ORDER BY visitors DESC, t.key
  LIMIT least(greatest(p_limit, 1), 500);
$$;

REVOKE ALL ON FUNCTION public.admin_scoped_dim(text, timestamptz, timestamptz, text, text[], text, boolean, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_scoped_dim(text, timestamptz, timestamptz, text, text[], text, boolean, integer) TO service_role;
