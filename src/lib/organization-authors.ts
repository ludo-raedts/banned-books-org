// Corporate / organizational "authors" — real catalogue credits that are NOT
// individual people: film studios, publishers, editorial bodies, imprints.
// They legitimately appear in the `authors` table (corporate authorship is a
// real cataloguing concept), but treating them as a `Person` is wrong on two
// fronts: the schema.org Person JSON-LD misrepresents the entity, and the
// "we couldn't find a bio about <person>" fallback reads as a failed lookup.
//
// Curated by slug rather than a DB column: ~a dozen rows, growing slowly, no
// admin UI or pipeline justified (build-vs-manual doctrine). Their bios are
// already NULL — the data-quality pass nulls them because a company has no
// person-bio — so this registry only changes how the page *frames* them.
//
// To add one: confirm the row is genuinely an organization (not a person whose
// name merely contains "Press"/"Inc"), then paste its exact `slug` here.
export const ORGANIZATION_AUTHOR_SLUGS = new Set<string>([
  'the-walt-disney-company',
  'time-life-books',
  'the-new-york-times-editorial-staff',
  'oxford-university-press',
  'rooster-teeth-productions',
  'ripleys-inc',
  'publications-international-ltd',
  'inc-world-book',
  'editors-of-cider-mill-press',
  'lantern-books-a-division-of-booklight-inc-lantern-books-a-division-of-128-second-place-brooklyn-ny-11231',
  'sam-luen-bookshop',
  // Lesbian-feminist BDSM collective, San Francisco 1978–1983 (Wikidata
  // Q1412264). Credited as editor of Coming to Power (1981) — a collective
  // credit, not a pen name, so it has no birth year, photo or personal bio.
  'samois',
  // Corporate / committee credits found by audit-integrity's non-person check
  // (2026-12-21): government bodies, party committees, study committees, a foundation's
  // reporters' desk. Real catalogue credits, not people.
  'born-this-way-foundation-reporters',
  'institutes-department-of-curriculum-studies',
  'youth-study-series-committee',
  'malayan-communist-party-central-committee',
  'the-general-political-department-of-the-people-liberation-army-china',
  'study-comm-of-the-c-c-p-tientsin-municipal-council',
  'all-cordinating-committee-progressive-studens',
  'the-united-states-department-of-defense',
  'memorial-service-committee-for-former-revolutionary-warriors-singapore',
  'russian-literary-advisory-committee',
  'lpm-prm-perak-state-liaison-committee-secretariat',
  'united-states-department-of-the-army',
])

export function isOrganizationAuthor(slug: string): boolean {
  return ORGANIZATION_AUTHOR_SLUGS.has(slug)
}
