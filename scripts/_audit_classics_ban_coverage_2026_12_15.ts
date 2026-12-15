#!/usr/bin/env tsx
/** Read-only 2026-12-15: ban coverage for Lolita, 1984 and a candidate list of classic (pre-1975) books that are
 *  known to have been banned in many places. Prints distinct-country ban counts so we can spot under-coverage.
 *    pnpm tsx --env-file=.env.local scripts/_audit_classics_ban_coverage_2026_12_15.ts */
import { newPgClient } from '../src/lib/wikipedia/importer'

const CANDIDATES = [
  'Lolita', 'Nineteen Eighty-Four', '1984', 'Animal Farm', 'Brave New World', 'Ulysses', 'Lady Chatterley', 'The Catcher in the Rye',
  'Doctor Zhivago', 'Dr. Zhivago', 'The Satanic Verses', 'Madame Bovary', 'Les Fleurs du mal', 'Candide', 'Das Kapital',
  'The Communist Manifesto', 'All Quiet on the Western Front', 'The Grapes of Wrath', 'Fahrenheit 451', 'Lord of the Flies',
  'Catch-22', 'The Jungle', 'Uncle Tom', 'Gulliver', 'Decameron', 'Tropic of Cancer', 'Naked Lunch', 'Howl', 'A Clockwork Orange',
  'One Day in the Life of Ivan Denisovich', 'The Gulag Archipelago', 'Darkness at Noon', 'We', 'The Trial', 'The Origin of Species',
  'On the Origin of Species', 'The Well of Loneliness', 'Lysistrata', 'The Arabian Nights', 'Justine', 'Dracula', 'Frankenstein',
  'Peter Pan', 'Alice', 'Little Red Riding Hood', 'Mein Kampf', 'The Protocols', 'The Diary of a Young Girl', 'Of Mice and Men',
  'The Great Gatsby', 'To Kill a Mockingbird', 'Slaughterhouse', 'The Handmaid', 'Les Misérables', 'Les Miserables', 'Don Quixote',
  'The Adventures of Huckleberry Finn', 'Candy', 'Lust', 'The Rights of Man', 'Common Sense', 'Leviathan', 'Emile', 'The Social Contract',
  'Thus Spoke Zarathustra', 'The Prince', 'The Interpretation of Dreams', 'Das Kapital', 'Kama Sutra', 'Fanny Hill', 'Moll Flanders',
]

async function main() {
  const pg = newPgClient(); await pg.connect()
  try {
    for (const t of CANDIDATES) {
      const r = await pg.query(
        `select b.id, b.slug, b.title, b.first_published_year fy,
                count(distinct bn.id)::int bans, count(distinct bn.country_code)::int countries,
                string_agg(distinct bn.country_code, ',' order by bn.country_code) cc
           from books b left join bans bn on bn.book_id = b.id
          where b.title ilike $1
          group by b.id order by bans desc limit 4`, [`%${t}%`])
      for (const x of r.rows) {
        if (x.bans === 0 && r.rows.length > 1) continue
        console.log(`${String(t).padEnd(30)} #${x.id} ${x.title.slice(0, 50).padEnd(50)} ${x.fy ?? '----'}  bans=${x.bans} countries=${x.countries} [${(x.cc ?? '').slice(0, 90)}]`)
      }
    }
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
