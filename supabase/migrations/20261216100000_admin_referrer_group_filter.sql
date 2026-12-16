-- /admin/stats: filter on a whole referrer platform / category (several hosts)
-- instead of one host. The app resolves "group:facebook" / "cat:social" to the
-- list of hosts seen in the period and passes it as p_referrers.
--
-- Backwards compatible: p_referrers is a new trailing-style parameter with
-- DEFAULT NULL, so callers that only send p_referrer (the code currently live)
-- keep working. The old signatures are dropped because a second overload with
-- defaults would make PostgREST named-argument calls ambiguous.
--
-- DISK-IO: no new sort/aggregate shape. `= ANY(array)` replaces `=` inside the
-- same WHERE as before (24 h window: ~3k rows; top pages: the existing scan).

DROP FUNCTION public.admin_hourly_traffic(timestamptz, timestamptz, text, text);
DROP FUNCTION public.admin_window_totals(timestamptz, timestamptz, text, text);
DROP FUNCTION public.admin_top_pages(timestamptz, timestamptz, text, text, integer);

CREATE FUNCTION public.admin_hourly_traffic(
    p_from timestamptz,
    p_to timestamptz,
    p_referrer text DEFAULT NULL,
    p_country text DEFAULT NULL,
    p_referrers text[] DEFAULT NULL
) RETURNS TABLE (hour timestamptz, visitors bigint, pageviews bigint)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path = pg_catalog, public
    AS $$
  SELECT date_trunc('hour', pv.viewed_at AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' AS hour,
         count(DISTINCT pv.visitor_hash) AS visitors,
         count(*) AS pageviews
  FROM pageviews pv
  WHERE pv.viewed_at >= p_from
    AND pv.viewed_at <  least(p_to, p_from + interval '3 days')
    AND (p_referrer IS NULL
         OR (p_referrer = '' AND pv.referrer_host IS NULL)
         OR pv.referrer_host = p_referrer)
    AND (p_referrers IS NULL OR pv.referrer_host = ANY(p_referrers))
    AND (p_country IS NULL
         OR (p_country = '' AND pv.country IS NULL)
         OR pv.country = p_country)
  GROUP BY 1
  ORDER BY 1;
$$;

CREATE FUNCTION public.admin_window_totals(
    p_from timestamptz,
    p_to timestamptz,
    p_referrer text DEFAULT NULL,
    p_country text DEFAULT NULL,
    p_referrers text[] DEFAULT NULL
) RETURNS TABLE (visitors bigint, pageviews bigint)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path = pg_catalog, public
    AS $$
  SELECT count(DISTINCT pv.visitor_hash) AS visitors, count(*) AS pageviews
  FROM pageviews pv
  WHERE pv.viewed_at >= p_from
    AND pv.viewed_at <  least(p_to, p_from + interval '3 days')
    AND (p_referrer IS NULL
         OR (p_referrer = '' AND pv.referrer_host IS NULL)
         OR pv.referrer_host = p_referrer)
    AND (p_referrers IS NULL OR pv.referrer_host = ANY(p_referrers))
    AND (p_country IS NULL
         OR (p_country = '' AND pv.country IS NULL)
         OR pv.country = p_country);
$$;

CREATE FUNCTION public.admin_top_pages(
    p_from timestamptz,
    p_to timestamptz,
    p_referrer text DEFAULT NULL,
    p_country text DEFAULT NULL,
    p_limit integer DEFAULT 25,
    p_referrers text[] DEFAULT NULL
) RETURNS TABLE (entity_type text, entity_id bigint, path text, pageviews bigint)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path = pg_catalog, public
    AS $$
  SELECT pv.entity_type, pv.entity_id, pv.path, count(*) AS pageviews
  FROM pageviews pv
  WHERE pv.viewed_at >= p_from
    AND pv.viewed_at <  p_to
    AND (p_referrer IS NULL
         OR (p_referrer = '' AND pv.referrer_host IS NULL)
         OR pv.referrer_host = p_referrer)
    AND (p_referrers IS NULL OR pv.referrer_host = ANY(p_referrers))
    AND (p_country IS NULL
         OR (p_country = '' AND pv.country IS NULL)
         OR pv.country = p_country)
  GROUP BY pv.entity_type, pv.entity_id, pv.path
  ORDER BY pageviews DESC, pv.path
  LIMIT least(greatest(p_limit, 1), 100);
$$;

-- Daily visitors / pageviews summed over several rollup keys (one platform's
-- hosts). Aggregated in SQL: a plain select would hit PostgREST's 1000-row cap
-- (days x hosts). Visitors are summed across hosts, same caveat as the lists.
CREATE FUNCTION public.admin_dim_daily(
    p_dim text,
    p_keys text[],
    p_from date,
    p_to date
) RETURNS TABLE (day date, visitors bigint, pageviews bigint)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path = pg_catalog, public
    AS $$
  SELECT d.day, sum(d.visitors)::bigint AS visitors, sum(d.pageviews)::bigint AS pageviews
  FROM pageviews_daily_dim d
  WHERE d.dim = p_dim AND d.key = ANY(p_keys) AND d.day >= p_from AND d.day <= p_to
  GROUP BY d.day
  ORDER BY d.day;
$$;

REVOKE ALL ON FUNCTION public.admin_hourly_traffic(timestamptz, timestamptz, text, text, text[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_window_totals(timestamptz, timestamptz, text, text, text[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_top_pages(timestamptz, timestamptz, text, text, integer, text[]) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.admin_dim_daily(text, text[], date, date) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_hourly_traffic(timestamptz, timestamptz, text, text, text[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_window_totals(timestamptz, timestamptz, text, text, text[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_top_pages(timestamptz, timestamptz, text, text, integer, text[]) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_dim_daily(text, text[], date, date) TO service_role;
