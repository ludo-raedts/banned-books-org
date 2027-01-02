"""Stage-0 for the Turkey import (TYB Freedom to Publish reports 2013-2025 + Susma24).

Reads the deduplicated works.json produced from the extraction run and applies the
hand decisions below. Output: data/turkey-bans-2027-01-02.json (+ -held.json).
Run: python3 scripts/build-turkey-2027-stage0.py <works.json> <held.json>
"""
import json, re, sys

works = json.load(open(sys.argv[1])); held = json.load(open(sys.argv[2]))

MERGE = {76: 48, 97: 6, 67: 38, 33: 0, 66: 20, 171: 62, 78: 55, 79: 55, 80: 55, 107: 55}
HOLD = {14: 'copies destroyed on a prosecutor\'s instruction after a house raid, no court decision', 84: 'copies destroyed on a prosecutor\'s instruction after a house raid, no court decision', 32: 'police seizure at a book fair, no ban order', 96: 'police seizure at a book fair, no ban order', 119: 'police seizure at a book fair, no ban order', 149: 'corporate/collective author', 138: 'weak evidence: prosecution, no board decision'}
PIN = {55: 297, 117: 16704, 39: 16703, 120: 16697, 147: 16698}  # existing book ids (TR records)
# translated works: (catalogue title, original language)
FOREIGN = {
    1: ('Martyrs, Traitors and Patriots: Kurdistan after the Gulf War', 'en'),
    2: ('From the Ashes of Angels', 'en'), 4: ('The Daughters of Kobani', 'en'),
    5: ('Good Night Stories for Rebel Girls', 'en'), 34: ('Good Night Stories for Rebel Girls 2', 'en'),
    7: ('Stories for Boys Who Dare to Be Different', 'en'), 37: ('Morris Micklewhite and the Tangerine Dress', 'en'),
    40: ('Blood and Belief: The PKK and the Kurdish Fight for Independence', 'en'),
    46: ('Gravity Falls: Journal 3', 'en'), 53: ('Declaration of the Rights of Boys', 'fr'),
    61: ('Declaration of the Rights of Girls', 'fr'), 86: ('The Perks of Being a Wallflower', 'en'),
    88: (None, 'de'), 90: ('Blue Is the Warmest Color', 'fr'), 92: ('Blood and Guts in High School', 'en'),
    99: (None, 'fr'), 100: (None, 'en'), 158: (None, 'de'), 160: ('Reasonable Doubt', 'en'), 139: (None, 'de'),
    23: (None, 'fr'), 58: (None, 'en'), 113: (None, 'nl'), 77: (None, 'fr'), 103: (None, 'fr'),
    116: (None, 'fr'), 127: (None, 'fr'), 141: (None, 'fr'), 146: (None, 'fr'), 163: (None, 'fr'),
}
KURDISH = {74, 118, 144, 152, 153, 169, 172, 109, 49}
AUTHOR_FIX = {'Stephen Chbosk': 'Stephen Chbosky', 'Ergün Poyraz': 'Ergun Poyraz', 'Sıraç Bilgin': 'M. Sıraç Bilgin', 'Gurbeteli Ersöz': 'Gurbetelli Ersöz'}

def authors(a):
    return [AUTHOR_FIX.get(x.strip(), x.strip()) for x in re.split(r';| ve |&', a) if x.strip()]

for src, dst in MERGE.items():
    works[dst]['events'] += works[src]['events']
    works[dst]['alt_titles'] += [works[src]['title']]
if works[55]['title'].startswith('Kalp'):
    works[55]['title'] = 'Kalp Çarpıntısı (Cilt 1, 2, 3)'

# Kobani: two of three sources date the İzmir order to September 2024.
for e in works[4]['events']:
    if e['year'] == 2023: e['year'] = 2024; e['date'] = '2024-09'

def month(e):
    d = e['date'] or str(e['year'])
    return int(d[:4]) * 12 + (int(d[5:7]) if len(d) > 4 else 6)

BOARD = 'Muzır'
def reason(e):
    t = ' '.join(filter(None, [r.get('reason') for r in e['recs']])).lower()
    legal = ' '.join(filter(None, [r.get('legal_basis') for r in e['recs']]))
    if re.search(r'lgbt|homosex|same-sex|gender', t): return 'lgbtq'
    if re.search(r'sexual|sex ', t): return 'sexual'
    if re.search(r'obscen', t): return 'obscenity'
    if re.search(r'religio|islam|diyanet|blasph|quran', t): return 'religious'
    if re.search(r'terror|propaganda|organi[sz]ation|pkk|insult|state|president|atat|politic|separat', t + ' ' + legal.lower()) or '7/2' in legal: return 'political'
    if e['action'] == 'restricted' and re.search(r'minor|child|harmful|muz', t + legal.lower() + ' ' + (e['authority'] or '').lower()): return 'moral'
    return 'other'

MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
def when(e):
    d = e['date'] or str(e['year'])
    if len(d) >= 10: return f"on {int(d[8:10])} {MONTHS[int(d[5:7])-1]} {d[:4]}"
    if len(d) >= 7: return f"in {MONTHS[int(d[5:7])-1]} {d[:4]}"
    return f"in {d[:4]}"

def describe(e):
    a = (e['authority'] or '').strip()
    if 'Muzır' in a or 'Küçükleri' in a:
        return f"Turkey's Board for the Protection of Minors from Harmful Publications (Law 1117) classed the book as harmful to minors {when(e)}, restricting its sale and display."
    by = f" by {a}" if a else ''
    if e['scope'] == 'prison': return f"The book was refused to prisoners{by} {when(e)}."
    if e['action'] == 'restricted': return f"Access to the book was restricted{by} {when(e)}."
    if e['scope'] == 'local': return f"The book was banned locally{by} {when(e)}."
    return f"A ban on the book was ordered{by} {when(e)}."

def source(r):
    u = r['source_doc']
    if u.startswith('http'): return {'name': 'Susma24', 'url': u, 'type': 'news'}
    y = u[:4]
    base = 'https://turkyaybir.org.tr/wp-content/uploads/'
    paths = {'2013':'2021/03/Yayinlama-Ozgurlugu-Raporu-2013.pdf','2014':'2021/03/Yayinlama-Ozgurlugu-Raporu-2014.pdf',
      '2015':'2021/03/Yayinlama-Ozgurlugu-Raporu-2015.pdf','2016':'2021/03/Yayinlama-Ozgurlugu-Raporu-2016.pdf',
      '2017':'2021/03/Yayinlama-Ozgurlugu-Raporu-2017.pdf','2018':'2021/03/Yayinlama-Ozgurlugu-Raporu-2018.pdf',
      '2019':'2021/03/Yayinlama-Ozgurlugu-Raporu-2019-1.pdf','2020':'2021/03/Yayinlama-Ozgurlugu-Raporu-2020-1.pdf',
      '2021':'2021/03/Yayinlama-Ozgurlugu-Raporu-2021.pdf','2022':'2023/04/yayinlama_ozgurlugu_raporu_2022_WEB-Son.pdf',
      '2023':'2024/02/Yayinlama-Ozgurlugu-Raporu-2023.pdf','2024':'2025/02/YO%CC%88R-2024_Web-1.pdf',
      '2025':'2026/02/YOR-2025Raporu-WEB.pdf'}
    return {'name': f'Turkish Publishers Association, Freedom to Publish Report {y}', 'url': base + paths[y], 'type': 'ngo'}

rows = []
for i, w in enumerate(works):
    if i in MERGE: continue
    if i in HOLD: held.append({'title': w['title'], 'author': w['author'], 'why': HOLD[i]}); continue
    ev = [e for e in w['events'] if 'police' not in (e['authority'] or '').lower() or len(w['events']) == 1]
    ev.sort(key=month)
    out = []
    for e in ev:
        p = next((o for o in out if o['scope'] == e['scope'] and o['action'] == e['action'] and month(e) - month(o) <= 2), None)
        if p: p['recs'] += e['recs']; continue
        if i == 39 and e['year'] == 2007: continue  # publication year, not a measure
        out.append(e)
    if not out: continue
    events = []
    for e in out:
        srcs = []
        for r in e['recs']:
            for s in [source(r)] + ([{'name': 'Resmî Gazete', 'url': r['footnote_url'], 'type': 'government'}] if 'resmigazete' in (r.get('footnote_url') or '') else []):
                if s['url'] not in [x['url'] for x in srcs]: srcs.append(s)
        events.append({'year': e['year'], 'date': e['date'], 'action_type': e['action'],
            'scope_slug': {'prison':'prison','school':'school','library':'public_library'}.get(e['scope'], 'government'),
            'ban_status': 'historical' if (e.get('year_ended') or e['year'] < 2013) else 'active', 'year_ended': e.get('year_ended'),
            'reason_slug': reason(e), 'description': describe(e), 'year_conflict': bool(e.get('year_conflict')), 'sources': srcs})
    title, lang = w['title'], 'ku' if i in KURDISH else 'tr'
    native = None
    if i in FOREIGN:
        en, lang = FOREIGN[i]
        if en: title, native = en, None
    rows.append({'idx': i, 'title': title, 'printed_title': w['title'], 'original_language': lang, 'translated': i in FOREIGN,
                 'authors': authors(w['author']), 'pin_book_id': PIN.get(i), 'events': events})
json.dump({'rows': rows}, open('data/turkey-bans-2027-01-02.json', 'w'), ensure_ascii=False, indent=1)
json.dump(held, open('data/turkey-bans-held-2027-01-02.json', 'w'), ensure_ascii=False, indent=1)
print('works', len(rows), 'events', sum(len(r['events']) for r in rows), 'held', len(held))
