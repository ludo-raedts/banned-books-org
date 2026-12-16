-- Keep the PATH of the referring page (no query / fragment, max 200 chars) for
-- hosts where that is useful and harmless — see shouldStoreReferrerPath() in
-- src/lib/referrer-groups.ts. NULL = origin-only referrer, or a host we never
-- store paths for. Pruned with the rest of the raw row after 90 days.
-- Nullable column without default: a metadata-only change, no table rewrite.
ALTER TABLE public.pageviews ADD COLUMN referrer_path text;

-- Referring pages for /admin/stats: the top paths per host (rows with a path)
-- plus one NULL-path row per host with the count of pageviews that carried no
-- path, so the UI can show how much of the linking traffic is path-resolvable.
-- Scan is bounded by the viewed_at window; p_hosts is the app-resolved host list.
CREATE FUNCTION public.admin_referrer_pages(
    p_from timestamptz,
    p_to timestamptz,
    p_hosts text[],
    p_limit integer DEFAULT 100
) RETURNS TABLE (referrer_host text, referrer_path text, pageviews bigint)
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path = pg_catalog, public
    AS $$
  (SELECT pv.referrer_host, pv.referrer_path, count(*) AS pageviews
   FROM pageviews pv
   WHERE pv.viewed_at >= p_from AND pv.viewed_at < p_to
     AND pv.referrer_host = ANY(p_hosts) AND pv.referrer_path IS NOT NULL
   GROUP BY pv.referrer_host, pv.referrer_path
   ORDER BY pageviews DESC, pv.referrer_host, pv.referrer_path
   LIMIT least(greatest(p_limit, 1), 200))
  UNION ALL
  (SELECT pv.referrer_host, NULL::text, count(*)
   FROM pageviews pv
   WHERE pv.viewed_at >= p_from AND pv.viewed_at < p_to
     AND pv.referrer_host = ANY(p_hosts) AND pv.referrer_path IS NULL
   GROUP BY pv.referrer_host);
$$;

REVOKE ALL ON FUNCTION public.admin_referrer_pages(timestamptz, timestamptz, text[], integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_referrer_pages(timestamptz, timestamptz, text[], integer) TO service_role;
