/**
 * Turkey — Official Gazette notices of the Board for the Protection of Minors from
 * Harmful Publications (Law 1117), 2018–2025. Decisions transcribed by hand from the
 * notice PDFs. Adds the gazette as a source to the matching TR `restricted` ban and
 * sets the notice date on the ban. Creates no books: unmatched titles are reported.
 * Dry-run by default; --apply writes. Idempotent.
 */
import { newPgClient } from '../src/lib/wikipedia/importer'
import { isApply } from './lib/cli'

const APPLY = isApply()
const BASE = 'https://www.resmigazete.gov.tr/ilanlar/eskiilanlar/'
// [notice date, file, titles as printed in the notice]
const NOTICES: Array<[string, string, string[]]> = [
  ['2018-02-01', '4.htm', ["Osmanlı'da Oğlancılık"]],
  ['2018-02-22', '4.htm', ['Tenimdeki İmza']],
  ['2019-07-10', '4%20(5).pdf', ['Hayalci Çocuk']],
  ['2019-09-27', '4%20(7).pdf', ['Asi Kızlara Uykudan Önce Hikâyeler (Olağanüstü 100 Hikâye)', 'Sünnetçi Kız', 'Erkek Çocuk Hakları Bildirgesi', 'Kız Çocuk Hakları Bildirgesi']],
  ['2019-12-26', '4%20(5).pdf', ['Burcu ve Berk / Cinsellik - Cinselliği Keşfediyoruz', 'İçim Dışım Gökkuşağı', 'Kin Kanatlılar']],
  ['2020-01-31', '4-2.pdf', ['Bu Kadınlar Yedi Bitirdi Beni']],
  ['2020-03-20', '4-5.pdf', ['Ayın En Çıplak Günü']],
  ['2020-07-06', '4-1.pdf', ['Bebekler Nereden Gelir']],
  ['2020-08-29', '4-1.pdf', ['Yolsuz Dere', 'Gül ve Düşün']],
  ['2020-09-03', '4-4.pdf', ['Keloğlan Ak Ülkede']],
  ['2020-09-09', '4-5.pdf', ['Ben Bir Sihirbazım']],
  ['2020-11-22', '4-1.pdf', ['Bazı Günler', 'Evde ve Uzakta', 'Asi Kızlara Uyumadan Önce Hikayeler 2']],
  ['2021-01-03', '4-2.pdf', ['Ben De Okuyorum Öykü Dizisi 3 – Büyülü Gökkuşağı']],
  ['2021-02-26', '4-5.pdf', ['Makul Şüphe']],
  ['2021-06-24', '4-1.pdf', ['Onlar Ermiş Muradına – En Güzel Türk Masalları']],
  ['2021-09-08', '4-2.pdf', ['Kalp Çarpıntısı (Cilt 1, 2, 3)']],
  ['2021-09-09', '4-6.pdf', ['Kalp Çarpıntısı (Cilt 1, 2, 3)']],
  ['2021-11-10', '4-2.pdf', ['Kalp Çarpıntısı (Cilt 1, 2, 3)']],
  ['2021-11-19', '4-1.pdf', ['Kafasında Sonsuzluğu Taşıyan Çocuk', 'Mavi En Sıcak Renktir']],
  ['2021-12-10', '4-9.pdf', ['Şipşak Hikayeler – 1 Hayal Kurmak Yasak mı?']],
  ['2022-03-21', '4-5.pdf', ['Çürük Vişne III Viran']],
  ['2022-03-28', '4-2.pdf', ['Geçti Gitti']],
  ['2022-06-24', '4-3.pdf', ['Oğlanlar ve Kızlar', 'Aşk ve Dostluk', 'İyi ve Kötü', 'Küçükler ve Büyükler', 'Beden ve Akıl', 'Diktatörlük ve Demokrasi', 'Cesaret ve Korku']],
  ['2023-02-21', '4-6.pdf', ['Vişnenin Cinsiyeti']],
  ['2023-03-17', '4-6.pdf', ['Başkomser Nevzat Tapınak Fahişeleri']],
  ['2023-09-18', '4-2.pdf', ['Morris Micklewhite ve Turuncu Elbise']],
  ['2023-10-13', '4-12.pdf', ['Lisede Kan ve Cesaret']],
  ['2024-05-22', '4-4.pdf', ['Disney Esrarengiz Kasaba Günlük 3', 'Farklı Olmaya Cesaret Eden Erkek Çocuklarına Hikayeler', 'Yaramaz Evin Yeni Misafirleri']],
  ['2025-06-27', '4-3.pdf', ['Zamanın En Kısa Hali']],
]
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const fold = (s: string) => s.replace(/[İIı]/g, 'i').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
const english = (d: string) => `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`

async function main() {
  const pg = newPgClient()
  await pg.connect()
  const bans = (await pg.query(
    `select n.id, n.book_id, b.title, n.year_started, n.description from bans n join books b on b.id = n.book_id
     where n.country_code = 'TR' and n.action_type = 'restricted'`)).rows
  const miss: string[] = []
  let linked = 0
  const redated: string[] = []
  const done = new Set<string>()
  for (const [date, file, titles] of NOTICES) {
    const url = `${BASE}${date.slice(0, 4)}/${date.slice(5, 7)}/${date.replaceAll('-', '')}-${file}`
    for (const title of titles) {
      // The Kalp Çarpıntısı notices cover the series record and its first two volumes.
      const hits = title.startsWith('Kalp') ? bans.filter((x) => ['297', '1426', '1215'].includes(String(x.book_id)))
        : bans.filter((x) => fold(x.title) === fold(title) || (x.description ?? '').includes(`“${title}”`)
          || (title === 'Başkomser Nevzat Tapınak Fahişeleri' && String(x.book_id) === '16703') || (title === 'Vişnenin Cinsiyeti' && String(x.book_id) === '16704'))
      if (!hits.length) { miss.push(`${date} ${title}`); continue }
      for (const ban of hits) {
        linked++
        const sentence = `Turkey's Board for the Protection of Minors from Harmful Publications (Law 1117) classed the book as harmful to minors`
        // Only rewrite the generated sentence, once per ban (the earliest notice wins).
        const old: string = ban.description ?? ''
        const next = !done.has(ban.id) && old.startsWith(sentence) && ban.year_started === Number(date.slice(0, 4))
          ? old.replace(/harmful to minors (on|in) [^,]+,/, `harmful to minors on ${english(date)},`) : old
        if (next !== old) redated.push(`#${ban.id} ${ban.title}: ${old.match(/harmful to minors (?:on|in) ([^,]+),/)?.[1]} → ${english(date)}`)
        if (ban.year_started !== Number(date.slice(0, 4))) console.log(`  YEAR #${ban.id} ${ban.title}: ban ${ban.year_started}, notice ${date}`)
        done.add(ban.id)
        if (APPLY) {
          const id = (await pg.query(
            `insert into ban_sources (source_name, source_url, source_type, verification_status, accessed_at)
             values ($1, $2, 'government', 'unverified', now()) on conflict (source_url) do update set accessed_at = now() returning id`,
            [`Resmî Gazete (Official Gazette of Turkey), ${english(date)}`, url])).rows[0].id
          await pg.query('insert into ban_source_links (ban_id, source_id) values ($1, $2) on conflict do nothing', [ban.id, id])
          if (next !== old) await pg.query('update bans set description = $2 where id = $1', [ban.id, next])
        }
      }
    }
  }
  console.log(redated.join('\n'))
  console.log(APPLY ? 'APPLIED' : 'DRY-RUN', { notices: NOTICES.length, titleMentions: NOTICES.reduce((a, n) => a + n[2].length, 0), banLinks: linked, redated: redated.length, unmatched: miss })
  await pg.end()
}
main()
