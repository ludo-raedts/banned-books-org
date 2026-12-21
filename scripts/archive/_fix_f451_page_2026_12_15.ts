import { newPgClient } from '../src/lib/wikipedia/importer'
import { bustPaths } from './lib/revalidate'
const NEW = `Fahrenheit 451 — a novel about burning books — has been challenged in US schools for language, violence and perceived anti-religious content. It sits on the American Library Association's list of the 100 most frequently challenged books of the 2000s, and PEN America records school-library removals in 2022–23 and 2024–25.`
async function main() {
  const pg = newPgClient(); await pg.connect()
  try {
    await pg.query('BEGIN')
    // Irvine 1992 now lives in censorship_context; the Bay County outcome is unknown, so not 'lifted'
    await pg.query(`update books set description_ban=$1 where id=24`, [NEW])
    await pg.query(`update bans set status='unclear' where id=62234 and book_id=24`)
    await pg.query('COMMIT')
    await pg.query('select refresh_all_materialized_views()')
    await bustPaths(['/books/fahrenheit-451'])
  } finally { await pg.end() }
}
main().catch(e => { console.error(e); process.exit(1) })
