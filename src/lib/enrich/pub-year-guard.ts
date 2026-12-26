// Upper bound on a book's plausible first_published_year, derived from its bans.
//
// A book removed from a US school or public library in year Y must have existed
// in year Y. Bans are stored by school-year start (PEN "2023-24" → 2023), so a
// book published early in Y+1 can legitimately carry a ban dated Y: the
// ceiling is Y+1. Only US school/public-library bans from 2021 on (the PEN /
// Magnusson era) count. Government bans can predate publication for real
// (samizdat, posthumous release) and are ignored — except the South African
// Customs Act rows below, which carry a 10-year tolerance.
//
// Used by enrich-ol-harvest (never writes a year above the ceiling) and by
// fix-provably-wrong-pub-years (nulls stored years above it).
import type { Client } from 'pg'
import locked from './pub-year-locked.json'

// Books whose publication year was deliberately cleared by hand (the stored year
// was a reprint and the true one is unknown). No automatic filler may set one
// again; a sourced year goes in through the admin portal, and the id stays here.
export const PUB_YEAR_LOCKED: ReadonlySet<number> = new Set(locked)

export const PUB_YEAR_CEILING_SQL = `
  select n.book_id, min(n.year_started) + 1 as ceiling
  from bans n join scopes s on s.id = n.scope_id
  where n.country_code = 'US' and s.slug in ('school', 'public_library')
    and n.year_started >= 2021
  group by n.book_id`

// South African Customs Act bans (Jacobsens' Index, ban year inferred from the
// Gazette list number, 1956-1982): the book must have existed, give or take the
// inferred year. 10 years of slack keeps genuine posthumous/late first editions
// out of scope; what it catches is the modern reprint / e-book year (2011-2024
// on a 1958 pulp title) that OL's work record returned. Nulled 2026-12-21 by
// fix-za-index-pub-years.ts (203 books); this stops the harvest re-stamping them.
export const PUB_YEAR_CEILING_ZA_SQL = `
  select n.book_id, min(n.year_started) + 10 as ceiling
  from bans n join scopes s on s.id = n.scope_id
  where n.country_code = 'ZA' and s.slug = 'government' and n.year_started is not null
  group by n.book_id`

// Any ban, any country: a book cannot first appear more than 50 years AFTER it was banned.
// A gap that large is never samizdat/posthumous release; it is a modern reprint or e-book year
// (VA Index titles on "2023", MY periodicals on "2021", NZ/ES/JP reprints). 126 books nulled
// 2026-12-21 by fix-implausible-pub-years.ts; this stops the harvest re-stamping them.
export const PUB_YEAR_CEILING_ANY_SQL = `
  select n.book_id, min(n.year_started) + 50 as ceiling
  from bans n
  where n.year_started is not null
  group by n.book_id`

export async function loadPubYearCeilings(pg: Client): Promise<Map<number, number>> {
  const ceilings = new Map<number, number>()
  for (const sql of [PUB_YEAR_CEILING_SQL, PUB_YEAR_CEILING_ZA_SQL, PUB_YEAR_CEILING_ANY_SQL]) {
    const { rows } = await pg.query(sql)
    for (const r of rows) {
      const id = Number(r.book_id), c = Number(r.ceiling)
      ceilings.set(id, Math.min(ceilings.get(id) ?? c, c))
    }
  }
  for (const id of PUB_YEAR_LOCKED) ceilings.set(id, 0)
  return ceilings
}

export function exceedsPubYearCeiling(ceilings: Map<number, number>, bookId: number, year: number): boolean {
  const c = ceilings.get(bookId)
  return c != null && year > c
}

// Lower bound: an author can't have published before ~15. Taken from the
// youngest-born credited author with a known birth_year (min over a book's
// authors would let an anthology's 19th-century contributor lower the floor).
// OL's search index gave Kavalier & Clay (Chabon, b. 1963) "1957" (2026-11-07).
export const PUB_YEAR_FLOOR_SQL = `
  select ba.book_id, max(a.birth_year) + 15 as floor
  from book_authors ba join authors a on a.id = ba.author_id
  where a.birth_year is not null
  group by ba.book_id`

export async function loadPubYearFloors(pg: Client): Promise<Map<number, number>> {
  const { rows } = await pg.query(PUB_YEAR_FLOOR_SQL)
  return new Map(rows.map((r) => [Number(r.book_id), Number(r.floor)]))
}

export function belowPubYearFloor(floors: Map<number, number>, bookId: number, year: number): boolean {
  const f = floors.get(bookId)
  return f != null && year < f
}
