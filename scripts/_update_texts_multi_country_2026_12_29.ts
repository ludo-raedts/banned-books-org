// Brings the shown censorship texts in line with the bans added from the multi-country research,
// following EDITORIAL_STYLE_GUIDE.md (26-12): existing curated prose is kept, only material events
// are added, weaker evidence is attributed, and the table is not copied into prose.
// Dry-run writes docs/drafts/multi-country-research/text-updates.md; --apply writes the database.
import { writeFileSync } from 'node:fs'
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'
import { bustPaths } from './lib/revalidate'

// [slug, anchor (null = append at the end), sentences inserted BEFORE the anchor]
type Edit = [slug: string, before: string | null, add: string]
const EDITS: Edit[] = [
  ['1984', 'In the United States the recorded', 'It was also banned in communist Czechoslovakia, and long banned in Burma under military rule.'],
  ['the-satanic-verses', 'These are separate from the fatwa', 'Papua New Guinea’s Censorship Board banned its importation in March 1989. Lebanon’s General Security does not allow the novel to be imported, and the government of Mauritius told the UN Human Rights Committee that it had banned the book.'],
  ['animal-farm', 'A Vietnamese edition', 'In Hungary no book by Orwell was published until 1989. The former East German dissident Ulrike Poppe recalls that the novel was forbidden there, and it was also banned in Burma under military rule.'],
  ['lady-chatterleys-lover', null, 'In China it was banned from 1949 until the late 1970s, and in 1987 distribution of a reprint was stopped. Franco’s censors refused a Spanish edition in 1963, and in the Soviet Union publication was only promised under glasnost, in 1990.'],
  ['brave-new-world', 'In the United States the recent history', 'The German translation, Welt – wohin, appears on the Nazi list of harmful and undesirable literature of 31 December 1938, and in the Soviet Union the novel was published only under glasnost, in 1988–1989.'],
  ['the-grapes-of-wrath', null, 'In Spain, Franco’s censors suspended an application to import the novel in November 1948; later applications were approved.'],
  ['ulysses', 'Ireland\'s censorship board never banned it', 'The 1976 Czech edition was available only to Communist Party loyalists and to critics and scholars who could show a professional need.'],
  ['tropic-of-cancer', null, 'Ireland’s Censorship of Publications Board banned it in 1948, Franco’s censors refused a Spanish edition in 1967, and in South Africa the ban was lifted in April 1986.'],
  ['the-communist-manifesto', null, 'In the Russian Empire the poet Fyodor Tyutchev, working as a censor, banned its publication in Russian. Taiwan’s Kuomintang government suppressed it during the White Terror of 1949–1987, as did Indonesia’s New Order regime from 1966, and Grenada prohibited the import of a Pathfinder Press edition on 11 April 1989. Turkey’s ban was reported lifted in December 2012.'],
  ['for-whom-the-bell-tolls', null, 'In the Soviet Union the novel remained proscribed even after Hemingway returned to favour.'],
  ['candide', 'In 1929 U.S. Customs', 'The imperial censorship commission in Vienna listed it as condemned from 1762, and in Portugal the Real Mesa Censória prohibited it by edict of 24 September 1770.'],
  ['the-decameron', 'In 1573', 'The Spanish Inquisition put it on the Index of Valdés in 1559 and the Quiroga Index of 1583, and Portuguese censorship tribunals prohibited it without publishing the ban.'],
  ['mein-kampf', null, 'In Belarus, specified Russian-language editions are on the list of extremist materials by court decision. Switzerland’s Federal Commission against Racism stated in 2016 that distributing the work without critical annotation remains a criminal offence.'],
  ['les-miserables', null, 'Ottoman censors also blacklisted the novel.'],
  ['the-story-of-o', null, 'In Canada, the Montreal police morality squad seized all copies from a bookseller in June 1967 and then ordered all versions and translations to be seized.'],
  ['the-social-contract', null, 'On 19 June 1762 the Small Council of Geneva ordered the book burned and forbade printing, selling or distributing it. The Spanish Inquisition’s edict of 22 July 1815 prohibited both Spanish editions.'],
  ['emile-or-on-education', null, 'The Dutch authorities banned it in 1762, in Russia the French editions were withdrawn from the Academy bookshop under Catherine II, and Portugal’s Real Mesa Censória prohibited it on 6 October 1768.'],
  ['justine-de-sade', null, 'The book was banned from import into Australia from 1936 to 1973, British Customs seized it in London in 1962, and Jacobsens’ Index lists it among South African prohibitions.'],
  ['tropic-of-capricorn', null, 'In South Africa the ban was lifted in 1986, although the book could still not be lent by libraries or sold to people under 18.'],
  ['state-and-revolution', null, 'Elsewhere, it was banned from import into Australia from about 1930 to 1937, and a court in Ankara ordered a Turkish edition confiscated in 1968. An edition also appears on the Portuguese Estado Novo’s list of banned books, and Jacobsens’ Index lists the title among South African prohibitions.'],
]
const BAN_TEXT: Edit[] = [['lolita', null, 'Francoist censors in Spain also rejected it twice.']]
const CAPRICORN_SOURCE = {
  url: 'https://www.latimes.com/archives/la-xpm-1986-04-27-mn-24116-story.html',
  title: "Los Angeles Times, S. Africa Lifts Ban on Miller's Bawdy 'Tropic of Cancer' (27 April 1986)",
  quote: 'The ban on another of the American writer’s books, “Tropic of Capricorn,” was lifted recently, but it cannot be lent by libraries or sold to people under 18.',
}

const insert = (text: string, before: string | null, add: string) => {
  if (!before) return `${text.trimEnd()} ${add}`
  const i = text.indexOf(before)
  if (i < 0 || text.indexOf(before, i + 1) >= 0) throw new Error(`anchor not unique: ${before}`)
  return `${text.slice(0, i)}${add} ${text.slice(i)}`
}
const plain = (s: string) => s.replace(/[‘’]/g, "'").toLowerCase()

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const q = async (sql: string, args: unknown[] = []) => (await pg.query(sql, args)).rows
  const out: { slug: string; field: string; old: string; next: string; add: string }[] = []
  const problems: string[] = []
  for (const [field, list] of [['censorship_context', EDITS], ['description_ban', BAN_TEXT]] as const) {
    for (const [slug, before, add] of list) {
      const [b] = await q(`select id, title, ${field} as text from books where slug = $1`, [slug])
      if (!b?.text) throw new Error(`no ${field} for ${slug}`)
      if (b.text.includes(add)) continue
      // Every number and capitalised name added must come from this book's ban rows, its current text or its title.
      const notes = await q(`select concat_ws(' ', n.description, n.year_started, n.year_ended, n.region, c.name_en) t from bans n join countries c on c.code = n.country_code where book_id = $1`, [b.id])
      const facts = plain([b.title, b.text, ...notes.map((n) => n.t)].join(' '))
      for (const t of add.match(/\b\d{2,4}\b|(?<![.;] |^)\b[A-Z][\p{L}’]{2,}/gu) ?? []) {
        if (!facts.includes(plain(t).replace(/'s$/, ''))) problems.push(`${slug}: ${t}`)
      }
      out.push({ slug, field, old: b.text, next: insert(b.text, before, add), add })
    }
  }
  console.log('texts to change:', out.length, '| terms not found in ban rows:', problems.join('; ') || 'none')
  writeFileSync('docs/drafts/multi-country-research/text-updates.md',
    `# Voorgestelde tekstaanvullingen (${out.length})\n\nBestaande tekst blijft staan; hieronder alleen wat erbij komt.\n\n` +
    out.map((o) => `## ${o.slug} (${o.field})\n\n**Toevoegen:** ${o.add}\n\n**Nieuwe tekst:** ${o.next}\n`).join('\n'))

  if (isApply()) {
    writeFileSync('data/multi-country-text-backup-2026-12-29.json',
      JSON.stringify({ texts: out, dubliners: await q(`select description_ban, censorship_context from books where slug = 'dubliners'`) }, null, 1))
    await q('begin')
    for (const o of out) {
      const r = await q(`update books set ${o.field} = $1 where slug = $2 and ${o.field} = $3 returning id`, [o.next, o.slug, o.old])
      if (r.length !== 1) { await q('rollback'); throw new Error(`live text changed: ${o.slug}`) }
    }
    if (out.some((o) => o.slug === 'tropic-of-capricorn')) {
      await q(`update books set censorship_context_sources = censorship_context_sources || $1::jsonb where slug = 'tropic-of-capricorn'`, [JSON.stringify([CAPRICORN_SOURCE])])
    }
    // Hidden texts that still assert the Irish ban removed as unfounded.
    await q(`update books set description_ban = null, censorship_context = null where slug = 'dubliners'`)
    await q('commit')
    await bustPaths([...out.map((o) => `/books/${o.slug}`), '/books/dubliners'])
  }
  await pg.end()
}
main().catch((e) => { console.error(e); process.exit(1) })
