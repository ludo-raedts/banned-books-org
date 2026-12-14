# Dataset: licentie-aanvraag & maandelijkse updates — wat te doen

Laatst bijgewerkt 2026-12-14. Pagina: `/dataset` (sectie `#organisation-licence`).

## 1. Er komt een licentie-aanvraag binnen

Het formulier op `/dataset` gaat via Formspree (zelfde inbox als het contactformulier).
Herkenbaar aan het onderwerp **"Dataset licence request"**. Velden: organisatie, niveau
(Organisation $149 / Commercial $299), naam, e-mail, btw-nummer + factuuradres, gebruiksdoel.

Stappen:

1. **Lees het gebruiksdoel.** Past het bij het gekozen niveau?
   - Intern gebruik (onderzoek, collectie-analyse, redactie, onderwijs) → Organisation.
   - Gebruik in een product, app, site of dienst voor klanten → Commercial.
   - Doorverkoop/redistributie of meerdere organisaties → past niet in beide; zie de
     voorwaarden op de pagina, spreek een maatwerkprijs af per mail.
2. **Stuur de factuur** (bedrag in USD, btw waar van toepassing, op naam van de organisatie,
   naar het opgegeven adres). Antwoordtermijn op de pagina: binnen twee werkdagen.
3. **Wacht tot de factuur betaald is.** De licentie start bij betaling.
4. **Activeer de licentie** (dry-run eerst, dan `--apply`):

   ```bash
   npx tsx --env-file=.env.local scripts/grant-dataset-license.ts \
     --email=jane@lib.example --org="Example Library" --tier=organisation
   # tevreden met de dry-run? voeg --apply toe
   ```

   Opties: `--tier=organisation|commercial`, `--amount-usd=N` (standaard 149 / 299; zet het
   werkelijke bedrag bij korting of maatwerk).
5. Het script maakt een `dataset_orders`-rij (licentieniveau, organisatie, 12 maanden updates),
   en mailt de licentiebevestiging + downloadlink (30 dagen geldig). Bij een mailfout staat de
   token in de uitvoer: stuur de link dan handmatig.
6. De licentiehouder valt daarna onder de maandelijkse updatemail (zie §2) en telt mee in de
   admin-verkoopcijfers.

Het licentiedocument = de voorwaarden op `/dataset#licence-terms` + de factuur + de
bevestigingsmail. Wijzig je de voorwaarden, dan geldt dat voor nieuwe licenties.

## 2. Maandelijkse updatemail (automatisch)

- Cron `/api/cron/dataset-updates`, de 1e van de maand 09:00 UTC (vercel.json).
- Vergelijkt de tellingen met de vorige release (`dataset_releases`); alleen bij een wezenlijke
  verandering volgt er een mail aan elke koper binnen de 12 maanden (`updates_until`), met
  changelog en een vernieuwde downloadlink. Niets gewijzigd = geen mail.
- Jijzelf ontvangt hem ook: testorder `internal-monitor-2026-12-14` (info@banned-books.org).
- Handmatig draaien / controleren: `pnpm tsx scripts/send-dataset-updates.ts` (dry-run) of
  `--apply`. Code: `src/lib/dataset-updates.ts`.

## 3. Veelvoorkomende vragen

- **Koper kwijt de link / verlopen:** `scripts/renew-dataset-download-tokens.ts --email=…`
  (dry-run, dan `--apply`) en plak de link in een mail; of wacht op de volgende maandmail.
- **Koper wil geen updatemails meer:** afmeldlink in elke mail; of zet
  `dataset_orders.updates_unsubscribed_at` zelf.
- **Updates verlengen na 12 maanden:** niet geautomatiseerd. Zet `updates_until` van de
  order handmatig later, of verkoop een nieuwe licentie.
