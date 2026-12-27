# Controle van institutionele claims: About, Methodology, Press, Data quality

Datum: 25 december 2026. Alleen voorstellen: geen code gewijzigd, niets in de database geschreven.
Aanleiding: contentaudit van 25 december (secties 3C, 3D, 3E, 3J). Paden zijn relatief aan `src/`. Regelnummers gelden voor de werkmap van vandaag.

Sommige pagina's hebben een markdown-kopie in `lib/markdown-pages/`. Elke wijziging moet daar ook in.

## Gemeten cijfers (read-only, 25-12)

| Wat | Aantal |
|---|---:|
| Boeken / ban-rijen | 37.458 / 58.088 |
| Ban-rijen zonder bronkoppeling | 0 |
| `action_type`: banned / restricted / challenged | 42.936 / 14.822 / 330 |
| `status`: active / historical / rescinded / unclear | 35.729 / 21.069 / 1.253 / 37 |
| `confidence`: reported / verified / unverified | 57.746 / 201 / 141 |
| Bronkoppelingen: URL `unverified` / `verified` / leeg of pending | 66.211 / 1.604 / 390 |
| Ban-rijen met alleen Wikipedia als bron | 2.157 |
| Amerikaanse ban-rijen (aandeel) / Amerikaanse boeken | 31.733 (54,6%) / 12.472 van 37.458 |
| Rijen voor CN / RU / IR / KP / SA / BY | 62 / 565 / 79 / 13 / 27 / 422 |
| Boeken `confident` / `default` / `flagged` | 5.810 / 27.318 / 4.330 |
| Boeken zonder `description_ban` | 21.120 |

### Niet-geslaagde challenges in de data (330 `challenged`-rijen)

De indeling komt van tekstpatronen plus handmatige lezing van de treffers; de eerste drie regels zijn daarom ondergrenzen of benaderingen.

| Groep | Aantal |
|---|---:|
| Tekst zegt uitdrukkelijk: behouden, ingetrokken, afgewezen of vrijgesproken | minimaal 18 |
| CFLA Canada, anonieme enquête, uitkomst onbekend ("does not mean the title was removed") | 106 |
| Geen uitkomst vermeld | circa 145 |
| Geen tekst | 54 |
| Overig (o.a. later teruggedraaid of geschikt) | rest |

Voorbeelden van behouden boeken: ban-id 56, 29818, 29820, 29823, 29829, 62245, 13066.

- *And Tango Makes Three*: rijen 58390 en 58398 (CA, `challenged`, uitkomst onbekend). De audit klopt.
- *Maus*: er is **geen** ban-rij voor Nixa. Het behoud staat alleen in `censorship_context` van boek 122 ("voted to keep it on shelves"). De 24 Nixa-rijen in de database gaan over andere boeken.

---

## 1. "First international database"

**`app/press/page.tsx:259`**
Nu: "Banned Books is the first international database of book censorship covering governments, schools, and libraries across {n} countries with {n} citation-backed records."

**Audit klopt: ja.** Er is geen onderzoek dat dit draagt. [Beacon for Freedom of Expression](https://www.nb.no/forskning/beacon-for-freedom-of-expression/) (Nationale Bibliotheek van Noorwegen) is een internationale bibliografische database over censuur, in 2003 aan de Bibliotheek van Alexandrië aangeboden. Die richt zich op censuur door staten; of het "first" met de toevoeging scholen en bibliotheken wel zou kloppen is niet aantoonbaar. Of Beacon nu nog bijgewerkt wordt heb ik niet vastgesteld.

Voorstel:
> Banned Books is an independent international catalogue of book censorship by governments, schools and libraries, with {bans} records across {countries} countries and territories. Each record links to at least one source.

**`app/llms.txt/route.ts:56`** heeft "A free, international database … Every entry citation-backed." Voorstel: "… Every ban record links to at least one source."

Ook **`app/about/page.tsx:123`** ("Frustrated by the lack of a single, structured, international reference") en **`app/press/page.tsx:398`** ("after finding no single structured international reference"): dit is een persoonlijke ervaring. Voorstel: "after not finding a single structured, international reference that met his needs" (of laten staan; zie beslissingen).

## 2. "Ban more, document less" en landvergelijkingen

**Audit klopt: ja.** De data laten zien wat is vastgelegd, niet wie meer verbiedt. Voor CN staan er 62 rijen en voor KP 13; daaruit volgt geen vergelijking in beide richtingen.

| Plaats | Nu | Voorstel |
|---|---|---|
| `app/press/page.tsx:262` | "…because the United States counts. Countries that ban more — Iran, China, Russia, North Korea — document less." | "US records make up more than half of the ban records in Banned Books. This largely reflects how systematically school removals are documented there, so country counts should not be read as a ranking of censorship." |
| `app/methodology/page.tsx:49` | "The US accounts for the overwhelming majority of bans … it is because America counts them." | "US records make up more than half of the ban records in this catalogue. Each school-district removal is recorded separately, and US removals are tracked systematically. Both raise the count." |
| `app/methodology/page.tsx:63` | "No comparable infrastructure exists anywhere else on Earth." | "We have not found a source of comparable detail for school removals in most other countries." |
| `app/methodology/page.tsx:73` | "…status ('active' vs. 'historical'). … Most countries' equivalents are never reported." | "…scope (for example school or government) and status (active, historical, rescinded or unclear). … We have few comparable school-level records for other countries." |
| `app/methodology/page.tsx:79` (pull quote) | "The United States doesn't ban more books than authoritarian states — it just records the ones it does ban." | Schrappen. |
| `app/methodology/page.tsx:82` (kop) | "Authoritarian states ban more, document less" | "Where records are scarce" |
| `app/methodology/page.tsx:84` | "…all maintain comprehensive censorship regimes … these bans rarely appear in any accessible database." | "Iran, China, North Korea, Saudi Arabia and Belarus restrict publishing and access to books. Many decisions there are not published or are hard to trace, so this catalogue holds only part of them. We cannot estimate how large that part is." |
| `app/methodology/page.tsx:87` | "no librarian files a report … The bans exist, but they are invisible to the data. … only a fraction of what likely occurs" | "Refusals to license or print a book may leave no public record. Such cases are largely missing here." |
| `app/methodology/page.tsx:104` | "…proxy for documentation quality … A low count for Belarus reflects the absence of one." | "Country counts depend on how censorship is recorded, which sources we have imported, the period they cover and whether one decision or each local removal is counted. They are not estimates of total censorship or a ranking of freedom of expression." |
| `app/about/page.tsx:163` | "…skewed toward the US, the UK, Canada, and Western Europe … Bans in authoritarian states … are far more common but far less documented." | "Coverage is uneven. More than half of all ban records are from the United States. Other large blocks come from specific lists, such as the Vatican Index, Nazi-era German lists, South Africa and Malaysia. For many countries, including China, Iran, North Korea and Saudi Arabia, we hold only a small number of records. A low number does not mean little censorship." |
| `app/about/page.tsx:165` | "A book banned in Uzbekistan in 2019 is unlikely to appear … unless it generated coverage in an English-language source we index." | **Feitelijk onjuist**: we importeren ook Duitse, Finse, Japanse, Franse en Spaanstalige bronnen. Voorstel: "Non-English sources are covered unevenly. Some official lists in other languages have been imported; many countries have no imported source at all." |
| `app/about/page.tsx:259` | "Coverage is strongest for the United States, Western Europe, and prominent historical cases." | "Coverage is strongest for the United States and for countries and periods where we have imported a complete list." |
| `app/countries/page.tsx:87` | "Bans in authoritarian states are far more common but often undocumented." | "Where few records exist, that does not mean there is little censorship." |
| `app/countries/page.tsx:111` | "…democracies … appear to have more bans because…" | "Coverage is uneven. Counts reflect which decisions are recorded and which sources we have imported." |
| `app/sources/page.tsx:1671` | "weakest for closed authoritarian states, where censorship is pervasive but rarely reported" | "It is weakest where decisions are not published or we have not imported a source." |
| `lib/homepage-faq.ts:38` | "The real total is higher — closed societies systematically under-report…" | "The real total is higher: many decisions are never published, and many historical ones are not yet in the catalogue. Every ban record links to a source." |
| `lib/homepage-faq.ts:43` | "national-government bans dominate the data from authoritarian states" | "Outside the US, most records are national-level measures." **Vóór gebruik met een telling per scope controleren** (niet gedaan). |
| `lib/homepage-faq.ts:65` | "We don't claim the US bans more books than China or Iran; we claim the US data is more visible." | "These counts cannot show whether one country censors more than another." Ook "unprecedented surge" vraagt een bron (PEN America) of schrappen. |

Niet aangepast, wel zelfde strekking: `app/essays/forbidden-library/page.tsx:156` citeert de methodologie ("does not ban more books than authoritarian states"). Als de methodologie verandert, klopt die verwijzing niet meer.

## 3. Motieven en oordelen over anderen

**Audit klopt: ja** voor de opvolgerstaten; er is geen bron voor een motief.

| Plaats | Nu | Voorstel |
|---|---|---|
| `app/press/page.tsx:252` | "…to preserve censorship history that successor regimes have an incentive to forget." | "It includes records from states that no longer exist, such as the Soviet Union, East Germany, Czechoslovakia and Yugoslavia." |
| `app/press/page.tsx:260` | "…to document censorship that history has hidden." | "The catalogue includes records from states that no longer exist." |
| `app/press/page.tsx:100` | "…how their successor states have inherited (or abandoned) those prohibitions." | "What these states banned. Whether a measure was later lifted is recorded only where a source says so." |
| `app/press/page.tsx:105-106` | "…why that's misleading … not exceptional repression." | "…and how to read it" / "More than half of the ban records are from the US. Documentation and the way school removals are counted explain much of this." |
| `app/about/page.tsx:126` | "A ban that is not recorded is a ban that can be denied. Every entry … represents a documented act of suppression — … decided a book was too dangerous for its citizens or students to read." | "The aim is to make censorship visible. Each record describes a ban, restriction or challenge reported by the linked source. Reasons differ, and are not always stated." |

`app/about/page.tsx:233-236` ("Facts are routinely reframed as opinions…") is herkenbaar een persoonlijke mening onder "Why I built this". Geen wijziging voorgesteld.

`app/about/page.tsx:199` (Amazon "has itself been involved in book removal decisions"): onderbouwing staat op `/why-not-amazon`. Voorstel: daarheen linken.

`app/press/page.tsx:130` ("overlap less than headlines suggest"): niet gemeten. Voorstel: "School-board removals and national prohibitions are different measures. Compare which titles appear under each."

## 4. "Unsuccessful challenges are not recorded"

**Audit klopt: ja.** De claim is aantoonbaar onjuist (zie de tabel hierboven).

| Plaats | Nu |
|---|---|
| `app/about/page.tsx:142` | "A challenge is a documented formal complaint that resulted in removal or restriction" |
| `app/about/page.tsx:145` | "We do not record unsuccessful challenges (complaints that were rejected)…" |
| `app/press/page.tsx:253` | "…documented challenges that resulted in removal. … Unsuccessful challenges and informal social pressure are not recorded." |
| `app/methodology/page.tsx:92` | "…or sustained challenge resulting in a book becoming unavailable through an official channel. … as long as there is a documented decision." |
| `app/methodology/page.tsx:96` | "The restriction must have an institutional actor and a documented decision." |

`app/challenged-books/page.tsx:40` en `:226-235` zeggen al het juiste ("many challenges are rejected … We record both"). Alleen `:202` ("formally challenged and removed or restricted") spreekt dat weer tegen.

Voorstel A (beschrijft de data zoals ze nu zijn):
> We record bans, restrictions and challenges. A ban removes a book from access. A restriction limits access, or removes a book while it is under review. A challenge is a request to remove or restrict a book. A record marked "challenged" does not mean the book was removed: some were kept, and for many the outcome is not known. Challenge records are far from complete.

Voor de methodologie, ter vervanging van :96:
> We do not include books that are out of print or that a publisher chose not to distribute. Most records name a measure and who took it; some challenge records, such as those from anonymous library surveys, name neither the library nor the outcome.

Voor de press-boilerplate (:253):
> Each record is marked as a ban, a restriction or a challenge, and links to at least one source. A challenge record does not mean the book was removed.

Let op: alle getoonde totalen ("bans") tellen de 330 challenged-rijen mee, ook de behouden boeken.

## 5. "Citation-backed", "verifiable"

**Audit klopt: deels.** "Elke ban-rij heeft een bronlink" klopt (0 zonder). "Verified/verifiable source on every record" belooft meer: het link-veld is bij 66.211 koppelingen nooit gecontroleerd, 2.157 rijen steunen alleen op Wikipedia, en de opsomming van brontypen is onvolledig (ook academische indexen, gearchiveerde lijsten, blogs).

| Plaats | Nu | Voorstel |
|---|---|---|
| `app/press/page.tsx:242` | "citation-backed database … with verifiable sources on every record" | "…catalogue … with at least one source linked to every ban record" |
| `app/press/page.tsx:245, 247, 251` | "citation-backed", "Every record cites a verifiable source" | "Every ban record links to a source." |
| `app/press/page.tsx:253` | "Every entry carries a verifiable source: a court judgment, a government decree, …" | "Sources include official lists and decisions, data from PEN America and other organisations, academic indexes, news reports and Wikipedia. They differ in authority." |
| `app/press/page.tsx:263` | "…links to a verifiable source citation." | "Every ban record on banned-books.org links to at least one source." |
| `app/about/page.tsx:145` | "Every entry requires a verifiable source … Entries without sources are not published." | "Every ban record links to at least one source. A link shows where the information comes from; it does not mean we have checked each detail against an original document." |
| `app/about/page.tsx:158` | "drawn primarily from PEN America, the American Library Association, Index on Censorship, Freedom to Read Canada, and Wikipedia's lists" | Onjuist als rangorde (ALA-bronnen: 44 rijen, Index-domein: 92). Voorstel: "Large sources include PEN America, the Texas Freedom to Read Project, official and historical ban lists, and Wikipedia's lists of banned books. See the full list of sources." |
| `app/methodology/page.tsx:119` | "Data is drawn from PEN America, the ALA, Wikipedia, Reporters Without Borders, and Index on Censorship." | Zelfde zin als hierboven (RSF: 1 rij). |
| `app/about/page.tsx:73` | "PEN America, ALA, … every ban traces back to a source." | "Each ban record links to the source we took it from." |
| `lib/homepage-faq.ts:70` | "verifiable source: court records, school-board minutes…" | Zelfde lijn als press:253. |
| `app/press/page.tsx:312-353` | "live stats" | Kan blijven. |

Twee andere onjuiste claims die ik op dezelfde pagina's tegenkwam:

- **`app/about/page.tsx:70`**: "Each title has a 'Why it was banned' section explaining who banned it, why, and what happened next." 21.120 van 37.458 boeken hebben geen `description_ban`; `censorship_context` staat op 2.612. Voorstel: "Many titles have a short account of the ban. Where we have no reliable account, we show the recorded facts and sources only."
- **`app/about/page.tsx:129` en `app/press/page.tsx:256`**: "free, non-commercial". De site is gratis te lezen, maar heeft affiliatelinks en betaalde datalicenties (`app/dataset/page.tsx:560`). Voorstel: "The site is free to read. It is funded in part by affiliate links and paid data licences."
- `app/about/page.tsx:129` "to school board removals in 2025": er zijn recentere jaren. Voorstel: "to recent school board removals".
- `app/methodology/page.tsx:11` en `lib/markdown-pages/methodology.ts:8`: publicatiedatum 2025-08-01, terwijl About zegt dat het project in april 2026 begon. Deze datum gaat mee in de citatiemetadata.

## 6. Data quality: wat de labels echt betekenen

**Audit klopt: ja, en het verschil is groter dan de audit beschrijft.** Bron: `scripts/score-data-quality.ts:57-170`.

Wat de code doet (boeken):
- `flagged`: placeholder-cover, AI-concept zonder beschrijving, geen bans, geen enkele bronlink, alle bans `unverified`, onmogelijk publicatiejaar, geen auteur, of alleen placeholder-auteurs zonder canonieke ID.
- `confident`: geen vlag, canonieke ID, `description_book` én `description_ban` langer dan 100 tekens (niet `ai_consensus`, geen wiki-markup) en nog minstens één signaal: auteur met geboortejaar, ban-spreiding (≥3 landen, ≥5 rijen of ≥2 `verified`), of bronnen (≥1 link met gecontroleerde URL of ≥2 links).
- `default`: al het andere.
- Auteurs hebben **andere regels** (`:197-237`): `confident` = geboortejaar, bio >200 tekens, geboorteland en minstens één `confident` boek.

Geen van de regels controleert of een beschrijving, jaartal of ban klopt, en er komt geen mens aan te pas. Gevolg: van 5.810 `confident` boeken hebben er 5.228 geen enkele bron met gecontroleerde URL en 2.386 maar één bronkoppeling; 2.557 hebben een als AI-concept gemarkeerde beschrijving (`ai_drafted`). *Damaged Goods* staat op `confident` met één Wikipedia-bron (`unverified`); het jaartal staat inmiddels op 1917. `verification_status = verified` betekent volgens `scripts/build-dataset.ts:425` alleen dat de URL werkt en gearchiveerd is.

| Plaats (`app/data-quality/page.tsx`) | Nu | Probleem | Voorstel |
|---|---|---|---|
| :9, :36 | "rated for data quality … how much weight to put on it" | Meet volledigheid, niet juistheid | "This catalogue is built mostly by automated import and enrichment. Each book and author has a label based on automated checks of how complete the record is. The label does not say that the facts have been checked." |
| :67-75 | "High-confidence record. The work is well-attested … full editorial descriptions … a documented author, multiple ban records, or source citations." | "editorial" = lengtecontrole; drempels onjuist weergegeven | Label: "Complete record". Tekst: "The book has an external identifier (Open Library, a checked ISBN or Project Gutenberg), a description of the book and of the ban, and at least one of: an author with a known birth year, several ban records or countries, or two source links (or one link we have archived). Descriptions may be AI-generated. No person has necessarily checked the record." |
| :87-89 | "nothing … raised a problem … Treat broad strokes (title, author, ban country) as reliable" | Geen grond voor "reliable" | "No automated check raised a problem, but the record is not complete enough for the label above. Nobody has necessarily checked the facts. Follow the source links before relying on any detail." |
| :98-103 | "…they document a real ban … specifics are unconfirmed." | "real ban" is niet vastgesteld; lijst onvolledig | "At least one automated check failed, such as a missing author, a placeholder cover or bans that are all marked unverified. Check the sources before relying on the record." |
| :110 | "five thousand books" | 37.458 | "We do not check each of these books by hand." |
| :116-119 | "Any of these means we know exactly which work we're talking about." | Identificatie kan fout zijn | "An identifier helps match the record to a work. A wrong match is possible." |
| :122-125 | "an enrichment pass has actually produced usable copy" | Alleen lengte | "Both descriptions are longer than 100 characters. Their accuracy is not tested." |
| :129-133 | "…five or more total ban records, or any ban marked as verified" | Code vereist ≥2 `verified` | "…or two or more bans marked verified." |
| :137-138 | "bans linked to at least one ban-source record" | Code: ≥2 links of ≥1 gecontroleerde URL | "At least two source links, or one whose address we have checked and archived. This does not test what the source says." |
| :146 | "because they have other evidence" | Klopt niet als uitleg: het ontbreken van een geboortejaar kost alleen een punt; anonieme werken worden niet geflagd als ze een ID hebben | "Anonymous works are not flagged for this if they have an external identifier." |
| :155-175 | triggers | Ontbreekt: geen bans, alle bans `unverified`, geen auteur zonder uitzondering (code vlagt `no-author` altijd; pagina zegt "no author … and no identifier") | Lijst gelijktrekken met de code, plus een aparte regel voor auteurs (placeholder, geen boeken, onmogelijke jaren). |
| :181-183 | "evaluated 18 May 2026 … the date the rules were last applied to that specific record" | Onjuist: `writeVerdicts` (`:587-595`) schrijft alleen bij een statuswijziging. 9.967 boeken hebben geen datum | "The date in the footer is when the label last changed. Records without a date have not had a label change." |
| :194-197 | "which records have been cross-checked … confident about the strong ones" | Er is geen kruiscontrole | "We publish the label so readers can see which records are incomplete. It is not a fact check." |

Ook aanpassen:
- `components/data-quality.tsx:16-17, 93`: "High-confidence record" → "Complete record"; `:97` "Automated import — not individually verified" kan blijven.
- `app/llms.txt/route.ts:58`: "`confident` (canonical IDs + multiple sources)" is onjuist. Voorstel: "`confident` (complete record: identifier and descriptions; not a fact check)".
- `lib/markdown-pages/data-quality.ts:19-47` (zelfde teksten).
- Boekpagina's publiceren het label ook in JSON-LD (`app/books/[slug]/page.tsx:1501-1507`); de waarde `confident` staat ook in de dataset.

## 7. Markdown-kopieën

`lib/markdown-pages/about.ts`: :41, :54-60, :66-70, :75, :78.
`lib/markdown-pages/methodology.ts`: :13, :19, :27, :29-33, :37-39, :45, :51.
`lib/markdown-pages/data-quality.ts`: :13, :19-23, :27-32, :35-47.

## Beslissingen voor de eigenaar

1. **"First"**: schrappen (advies) of eerst vergelijkend onderzoek doen.
2. **Challenges**: (a) tekst aanpassen aan de data, voorstel A (advies, snel); (b) later een apart uitkomstveld (removed / kept / unknown / pending) en in totalen uitsplitsen; (c) behouden en onbekende zaken uit "bans"-tellingen halen. (c) verandert alle publieke cijfers.
3. **Label `confident`**: alleen hernoemen en eerlijk uitleggen (advies), of ook de regels aanscherpen, bijvoorbeeld `confident` alleen met een gecontroleerde bron. Dat laatste haalt tot circa 5.200 boeken uit `confident`.
4. **Methodologie**: pull quote en de essayachtige toon schrappen (advies), of als uitdrukkelijk persoonlijk standpunt houden. Dit raakt ook de titel "Why the United States dominates this data" en het essay *forbidden library*.
5. **"Non-commercial"**: schrappen (advies) of definiëren.
6. **Publicatiedatum methodologie** (2025-08-01): welke datum klopt?
7. **Persoonlijke zin** over het ontbreken van een internationaal naslagwerk (About :123, Press :398): laten of afzwakken.

## Niet gecontroleerd

- Telling per scope voor de FAQ-zin over nationale maatregelen.
- Of de circa 145 challenged-rijen zonder uitkomst elders een uitkomst hebben.
- Boekpagina's en landenteksten uit de audit (secties A, B, F, G en H vallen buiten deze opdracht).
- De gerenderde productiepagina's; alles is tegen de code en de database gecontroleerd.
