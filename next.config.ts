import type { NextConfig } from "next";
import { ALLOWED_IMAGE_HOSTS } from "./src/lib/allowed-image-hosts";
import { NFD_REDIRECTS } from "./src/lib/redirects/nfd-bulk";
import { MARKDOWN_TWINS } from "./src/lib/markdown-twins";

const nextConfig: NextConfig = {
  experimental: {
    // /books/[slug] prebuilds the top PREBUILD_LIMIT (500) books at build time
    // (see generateStaticParams there; the long tail is ISR on first visit — the
    // full ~15.8k catalogue broke Vercel's finalize step). Across many renders a single
    // transient Supabase/PostgREST blip shouldn't fail the whole build, so
    // retry a failed page generation before giving up. If a deploy build ever
    // pressures the prod PostgREST pool (it shares the same instance), throttle
    // it with `staticGenerationMaxConcurrency` (default 8 pages/worker).
    staticGenerationRetryCount: 2,
    // 2026-11-10: with the default 8 pages/worker × 3 workers (~24 renders,
    // ~170 concurrent Supabase calls) the build itself overloaded the DB —
    // every page timed out while the same pages rendered in 1–2 s with no
    // build running. 2/worker = 6 renders at once: slower build, no meltdown.
    staticGenerationMaxConcurrency: 2,
  },
  // Include the generated dataset zip in the dataset download route's bundle.
  // private/ sits outside public/ (intentional — must not be served statically),
  // so Next.js's file tracer needs an explicit hint to package it with the function.
  outputFileTracingIncludes: {
    '/api/dataset/download': ['./private/dataset.zip'],
  },
  images: {
    remotePatterns: ALLOWED_IMAGE_HOSTS.map(hostname => ({ protocol: 'https' as const, hostname })),
    // Four widths, not more: every extra width is another billed transformation
    // and cache write per cover. Removing one makes URLs with that `w` return
    // 400, so purge Cloudflare after deploying such a change.
    deviceSizes: [640, 960],
    imageSizes: [160, 360],
    formats: ['image/webp'],
    minimumCacheTTL: 31536000,
  },
  // The heavy list pages and /stats live behind an ISR host route (see
  // src/app/isr-lists/[list]/page.tsx); public URLs stay unchanged.
  async rewrites() {
    return {
      beforeFiles: ['banned-classics', 'banned-childrens-books', 'non-english-banned-books', 'stats'].map(slug => ({
        source: `/${slug}`,
        destination: `/isr-lists/${slug}`,
      })),
    }
  },
  async redirects() {
    return [
      // Retired 2026-08-08 (portfolio pruning): the hand-maintained "further
      // reading" list duplicated /get-banned-books. Preserve external links.
      // (/dua-lipa-manifesto-library was briefly redirected too, but restored
      // 2026-08-10 — ambassador hub, kept deliberately.)
      {
        source: '/reading-list',
        destination: '/get-banned-books',
        permanent: true,
      },
      // Retired 2026-12-21: the /film page (a two-minute world-map documentary
      // built on mid-2026 numbers) was out of date. Its footer and menu slot now
      // points at the essay on banned books and their film adaptations; send
      // old links there too.
      {
        source: '/film',
        destination: '/essays/banned-books-made-into-movies',
        permanent: true,
      },
      // /reasons/blasphemy collapsed into /reasons/religious on 2026-05-20
      // (see migration 20260520150000_merge_blasphemy_into_religious). The
      // standalone page no longer exists; preserve any external links.
      {
        source: '/reasons/blasphemy',
        destination: '/reasons/religious',
        permanent: true,
      },
      // D.H. Lawrence was duplicated as two author records (`dh-lawrence` and
      // `d-h-lawrence`, the latter seeded by the KDN-Malaysia import on
      // 2026-06-03). Merged onto the canonical `dh-lawrence`; there is no
      // author-slug-alias mechanism, so preserve the dead URL with a redirect.
      {
        source: '/authors/d-h-lawrence',
        destination: '/authors/dh-lawrence',
        permanent: true,
      },
      // The Loi Gayssot page moved from /laws/ into the unified /contexts/
      // section (censorship events: statutes, decrees, and historical lists),
      // 2026-06-18. Preserve the old indexed URL.
      {
        source: '/laws/loi-gayssot',
        destination: '/contexts/loi-gayssot',
        permanent: true,
      },
      // Canonical host enforcement. Google indexed both banned-books.org
      // (apex) and www.banned-books.org until 2026-05-16 — Search Console
      // shows 360 pages on the apex variant vs 640 on www, with click
      // attribution split across both copies (the top page aztec-inca-maya
      // had 22 clicks on www + 17 on apex = 39 spread across two URLs).
      // A 308 host-level redirect tells Google to consolidate on the www
      // form, which our JSON-LD / canonical / sitemap already use.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'banned-books.org' }],
        destination: 'https://www.banned-books.org/:path*',
        permanent: true,
      },
      ...NFD_REDIRECTS,
    ]
  },
  async headers() {
    return [
      {
        // Baseline security headers on every route EXCEPT /embed/* (the
        // negative lookahead excludes it). No Content-Security-Policy yet: the
        // app renders inline JSON-LD <script> and relies on Next's framework
        // inline scripts, so a strict CSP needs per-request nonce injection via
        // middleware — tracked separately. X-Frame-Options is the priority here
        // (the /admin panel must not be frameable → clickjacking).
        source: '/((?!embed/).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
        ],
      },
      {
        // Embeddable widgets (/embed/*) must be frameable cross-origin, so they
        // carry NO X-Frame-Options; framing is governed by CSP frame-ancestors
        // instead (allow any site). The rest of the baseline headers still apply.
        source: '/embed/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: 'frame-ancestors *' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
        ],
      },
      // Advertise the markdown alternate on the HTML pages that have a `.md`
      // twin. Static here (not in the proxy) so these hot pages never invoke a
      // function just to add a header.
      ...Object.entries(MARKDOWN_TWINS).map(([source, twin]) => ({
        source,
        headers: [{ key: 'Link', value: `<${twin}>; rel="alternate"; type="text/markdown"` }],
      })),
      {
        source: '/_next/image(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
      {
        source: '/_next/static/(.*)',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex' },
        ],
      },
    ]
  },
};

export default nextConfig;
