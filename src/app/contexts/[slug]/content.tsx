import Image from 'next/image'
import Link from '@/components/link'
import type { ReactNode } from 'react'

// Long-form bodies for the /contexts hub pages, keyed by registry slug. Only
// slugs whose registry entry has `hasHub: true` need an entry here. The route
// supplies the title/badge (from the registry) and the data-driven book list;
// this module supplies the prose, hero, attribution sources, and any
// page-specific JSON-LD `about` node.

type Hero = { src: string; alt: string; caption?: ReactNode; credit?: ReactNode }

export type ContextContent = {
  /** Lead paragraph under the H1 (also used as the meta description). */
  dek: string
  hero?: Hero
  /** Main article body (one or more <h2> sections + <p>). */
  body: ReactNode
  /** Hide the data-driven book list (for a hub about a single book). */
  hideList?: boolean
  /** Heading + blurb shown above the data-driven list of matching books. */
  listHeading: string
  listIntro: string
  /** Source citations for the prose. */
  sources: ReactNode
  /** Back-link target (e.g. the relevant country page). */
  backLink: { href: string; label: string }
  /** Optional schema.org node for the article's primary subject. */
  jsonLdAbout?: Record<string, unknown>
  /** Optional publication/modification dates for JSON-LD + citation meta. */
  datePublished?: string
  dateModified?: string
}

export const CONTEXT_CONTENT: Record<string, ContextContent> = {
  'liste-otto': {
    dek:
      'The Liste Otto was the list of books the German occupation authorities ordered withdrawn from sale in occupied France during the Second World War. Drawn up with the agreement of French publishers, it named some 1,060 titles in 1940 and grew to several thousand by 1943 — the works of Jewish, anti-Nazi, communist and émigré authors. The books in this archive that appear on it are victims of that censorship, not its instruments.',
    body: (
      <>
        <h2>What it was</h2>
        <p>
          On <strong>28 September 1940</strong>, three months into the German occupation of
          northern France, the occupation authorities issued a list of roughly{' '}
          <strong>1,060 book titles</strong> that were to be pulled from bookshops and
          publishers’ stocks and destroyed. It became known as the <strong>Liste Otto</strong>,
          after <strong>Otto Abetz</strong>, the German ambassador in Paris. The list named
          <em> &ldquo;ouvrages littéraires français non désirables&rdquo;</em> — French literary
          works deemed undesirable.
        </p>
        <p>
          On the same day the German authorities concluded a{' '}
          <strong>&ldquo;convention de censure&rdquo;</strong> with the French publishers’
          syndicate (the <em>Syndicat des éditeurs</em>). Under it, publishers agreed to censor
          themselves — to stop printing and selling the listed works — in exchange for being
          allowed to keep operating. The Liste Otto is therefore not only an act of occupation;
          it is also a notorious episode of <strong>collaborationist self-censorship</strong>.
        </p>

        <h2>Who was on it</h2>
        <p>
          The list targeted the works of <strong>Jewish authors</strong>, communists, anti-Nazi
          essayists, émigrés, and translations from English and Polish. Among the names were
          Thomas Mann, Stefan Zweig, Heinrich Heine, Léon Blum, Sigmund Freud and Louis Aragon.
          A later supplement to the 1943 edition listed hundreds of{' '}
          <em>&ldquo;écrivains juifs de langue française&rdquo;</em> — Jewish writers in French —
          whose entire output was banned regardless of subject.
        </p>

        <h2>How it grew</h2>
        <p>
          The September 1940 list replaced an earlier, smaller <strong>&ldquo;liste
          Bernhard&rdquo;</strong> of about 143 political titles, drawn up in Berlin and applied
          in Paris that August. A second edition of the Liste Otto followed on{' '}
          <strong>8 July 1942</strong> (around 1,170 titles), and a third on{' '}
          <strong>10 May 1943</strong>, by which point the cumulative lists ran to several
          thousand works and reached deep into British, American and Russian literature.
        </p>

        <h2>How to read these entries</h2>
        <p>
          A book’s presence on the Liste Otto means the Nazi occupation tried to erase it. These
          titles are recorded here as <strong>targets of censorship</strong>: appearing on this
          list is a mark against the regime that banned the book, not against the book or its
          author. Where an author’s complete works were swept up — the &ldquo;Toutes ses
          œuvres&rdquo; entries — we isolate those blanket bans rather than invent individual
          titles for them.
        </p>
      </>
    ),
    listHeading: 'Books in this archive on the Liste Otto',
    listIntro:
      'Titles documented here that appear on the Liste Otto and its supplements. Each was withdrawn from sale in occupied France.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          <em>Liste Otto, 3e édition (1943): Ouvrages littéraires non désirables en France</em> —
          transcription on{' '}
          <a
            href="https://fr.wikisource.org/wiki/Ouvrages_litt%C3%A9raires_non_d%C3%A9sirables_en_France"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Wikisource
          </a>
          .
        </li>
        <li>
          Natalie Zemon Davis (preface), <em>Liste Otto: The Official List of French Books Banned
          under the German Occupation, 1940</em> (Harvard College Library, 1992).
        </li>
        <li>
          &ldquo;Liste Otto&rdquo; — overview on{' '}
          <a
            href="https://fr.wikipedia.org/wiki/Liste_Otto"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Wikipédia (FR)
          </a>
          .
        </li>
      </ul>
    ),
    backLink: { href: '/countries/fr', label: 'Books banned in France' },
    jsonLdAbout: { '@type': 'CreativeWork', name: 'Liste Otto (1940)' },
    datePublished: '2026-06-18',
    dateModified: '2026-06-18',
  },

  'berlin-1938-verbannte-buecher': {
    dek:
      'From 1933 the Nazi state compiled a master register of forbidden books — the “Liste des schädlichen und unerwünschten Schrifttums” (List of harmful and undesirable writing). The version as of 31 December 1938 ran to more than 4,500 entries, often sweeping up an author’s entire output. The books in this archive that appear on it are victims of that censorship.',
    body: (
      <>
        <h2>What it was</h2>
        <p>
          The <strong>Liste des schädlichen und unerwünschten Schrifttums</strong> — the “List of
          harmful and undesirable writing” — was the Nazi regime’s central index of banned books.
          The edition reproduced here is the one current as of{' '}
          <strong>31 December 1938</strong>, with <strong>more than 4,500 entries</strong>; many
          were not single titles but an author’s complete works or a whole publisher’s catalogue.
          Listed books were to be removed from bookshops, libraries and publishers’ stocks.
        </p>

        <h2>Who drew it up</h2>
        <p>
          The first &ldquo;black lists&rdquo; were assembled in the spring of 1933 by the Berlin
          librarian <strong>Dr Wolfgang Herrmann</strong> — the lists that guided the public{' '}
          <strong>book burnings of 10 May 1933</strong>. From there the{' '}
          <strong>Reichsschrifttumskammer</strong> (the Reich Chamber of Literature, established
          1 November 1933 under Goebbels’s Ministry for Public Enlightenment and Propaganda) took
          over and systematically expanded the register. A directive of 25 April 1935 formally
          charged the chamber with listing books that &ldquo;endanger National Socialist cultural
          objectives.&rdquo; A first secret draft circulated in late 1935; supplementary lists
          were issued roughly annually through 1941.
        </p>

        <h2>The source</h2>
        <p>
          The entries here are drawn from <strong>Berlin.de’s “Verbannte Bücher”</strong> (Banned
          Books) project, which digitised and made the 1938 list publicly searchable — published
          75 years after the 1933 burnings &ldquo;to reveal this theft of cultural property.&rdquo;
        </p>

        <h2>How to read these entries</h2>
        <p>
          A book’s presence on this list means the Nazi state tried to erase it. These titles are
          recorded here as <strong>targets of censorship</strong> — the mark is against the regime
          that banned them, not against the books or their authors. Where an author’s entire
          output was condemned, we isolate those blanket bans rather than fabricate individual
          titles.
        </p>
      </>
    ),
    listHeading: 'Books in this archive on the 1938 Nazi list',
    listIntro:
      'Titles documented here that appear on the “Liste des schädlichen und unerwünschten Schrifttums” as it stood at the end of 1938.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          Berlin.de — <em>Verbannte Bücher</em> (“Liste des schädlichen und unerwünschten
          Schrifttums”, Stand 31.12.1938):{' '}
          <a
            href="https://www.berlin.de/verbannte-buecher/"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            berlin.de/verbannte-buecher
          </a>
          .
        </li>
        <li>
          Berlin.de — <em>About this project</em>, on the list’s origins and the
          Reichsschrifttumskammer.
        </li>
      </ul>
    ),
    backLink: { href: '/countries/de', label: 'Books banned in Germany' },
    jsonLdAbout: {
      '@type': 'CreativeWork',
      name: 'Liste des schädlichen und unerwünschten Schrifttums (1938)',
    },
    datePublished: '2026-06-18',
    dateModified: '2026-06-18',
  },

  'russia-federal-extremist-list': {
    dek:
      'Russia’s Federal List of Extremist Materials is the state register of works that courts have ruled “extremist.” Maintained by the Ministry of Justice since 2007, it had grown past 5,300 entries — books, leaflets, websites, songs and videos — and ranges from genuine hate literature to peaceful religious and political texts. Distributing a listed work, or producing or storing it for distribution, is prohibited in Russia.',
    body: (
      <>
        <h2>What it is</h2>
        <p>
          The <strong>Federal List of Extremist Materials</strong> (
          <em>Федеральный список экстремистских материалов</em>) is Russia’s official register of
          banned material, compiled and published by the{' '}
          <strong>Ministry of Justice of the Russian Federation</strong>. By January 2023 it
          contained roughly <strong>5,300 entries</strong> — not only books but pamphlets,
          websites, songs, videos, artwork and poetry.
        </p>

        <h2>The legal basis</h2>
        <p>
          The list rests on <strong>Federal Law No. 114-FZ, “On Countering Extremist
          Activity,”</strong> enacted on <strong>25 July 2002</strong>. Article 13 of that law
          directs the Ministry of Justice to maintain a single federal list; the ministry has
          published it since <strong>14 July 2007</strong>. Once a work is listed, its distribution, and its
          production or storage for distribution, are prohibited; mass distribution, or production or
          storage for that purpose, is an administrative offence (Code of Administrative Offences,
          Article 20.29).
        </p>

        <h2>How material is added</h2>
        <p>
          The ministry does not decide what is extremist. A <strong>Russian court</strong> makes
          that ruling — usually on a prosecutor’s submission, often prompted by the security
          services — at the place where the material was found or distributed. The decision can be
          appealed, but in practice the list has expanded steadily and unevenly.
        </p>

        <h2>What is on it — and why it is contested</h2>
        <p>
          The register mixes genuine hate material — <em>Mein Kampf</em>, fascist tracts — with a
          great deal of peaceful religious and political writing: Jehovah’s Witnesses
          publications, Said Nursî’s <em>Risale-i Nur</em> Islamic commentaries, Falun Gong
          literature, Scientology works, and material by Kremlin critics. Human-rights monitors
          have long argued that the law’s vague definition of &ldquo;extremism&rdquo; makes the
          list a tool for suppressing religious minorities and dissent.
        </p>

        <h2>How to read these entries</h2>
        <p>
          Listing here means the Russian state has declared the work illegal — a censorship event
          worth recording. It is not our endorsement of a book’s contents, nor (for the genuine
          hate material on the register) a defence of them; we document the <em>act of banning</em>
          and leave the reader to weigh the work.
        </p>
      </>
    ),
    listHeading: 'Books in this archive on the Federal List',
    listIntro:
      'Titles documented here that appear on Russia’s Federal List of Extremist Materials. The full register also covers non-book material we do not catalogue.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          Ministry of Justice of the Russian Federation — Federal List of Extremist Materials:{' '}
          <a
            href="https://minjust.gov.ru/ru/extremist-materials/"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            minjust.gov.ru
          </a>
          .
        </li>
        <li>
          Federal Law No. 114-FZ of 25 July 2002, “On Countering Extremist Activity” (Article 13).
        </li>
        <li>
          &ldquo;Federal List of Extremist Materials&rdquo; — overview on{' '}
          <a
            href="https://en.wikipedia.org/wiki/Federal_List_of_Extremist_Materials"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Wikipedia
          </a>
          .
        </li>
      </ul>
    ),
    backLink: { href: '/countries/ru', label: 'Books banned in Russia' },
    jsonLdAbout: {
      '@type': 'Legislation',
      name: 'Federal Law No. 114-FZ “On Countering Extremist Activity” (2002)',
    },
    datePublished: '2026-06-18',
    dateModified: '2026-06-18',
  },

  'malaysia-banned-publications': {
    dek:
      'In Malaysia the Minister of Home Affairs can ban a book outright by gazette order, since 1984 under the Printing Presses and Publications Act. The ministry’s register reaches back to the 1950s and holds religious works, political writing and literature, most of them obscure outside the country. The books here are those caught by that register.',
    body: (
      <>
        <h2>The law</h2>
        <p>
          The <strong>Printing Presses and Publications Act 1984</strong> (Act 301) gives
          Malaysia’s <strong>Minister of Home Affairs</strong> (the{' '}
          <em>Kementerian Dalam Negeri</em>, KDN) broad power to prohibit publications considered
          likely to be prejudicial to public order, morality or national security. A banned title
          is named in a gazette order and its printing, sale, distribution or possession becomes
          an offence. The Act replaced the colonial-era Printing Presses Act 1948 and the Control
          of Imported Publications Act 1958. The ministry’s register also holds older orders, made before 1984.
        </p>

        <h2>How far the minister’s discretion reaches</h2>
        <p>
          A 1987 amendment inserted an <strong>ouster clause</strong> (section 13A) stopping the courts
          from questioning the minister’s decisions to refuse, revoke or suspend printing licences
          and permits. Book bans could still be challenged: in 2010 the High Court quashed a ban on a
          book published by Sisters in Islam. A 2012 amendment deleted the ouster wording and, for
          licences and newspaper permits, the words &ldquo;absolute discretion&rdquo;. The power to prohibit
          publications, however, remains.
        </p>

        <h2>What gets banned</h2>
        <p>
          The gazetted list ranges widely: religious works (including Christian material and texts
          associated with Shia or liberal-reformist Islam), political writing, and general
          literature. Many entries are pamphlets or single editions with little presence in
          international catalogues — which is why, in this archive, the fact of the ban is often
          all that is known about them.
        </p>

        <h2>The source</h2>
        <p>
          Entries here are drawn from the Malaysian Ministry of Home Affairs’ own{' '}
          <strong>e-PQ register</strong> of prohibited publications.
        </p>
      </>
    ),
    listHeading: 'Books in this archive banned in Malaysia',
    listIntro:
      'Titles documented here that appear on the Malaysian Ministry of Home Affairs’ register of prohibited publications.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          Ministry of Home Affairs (KDN) — e-PQ register of prohibited publications:{' '}
          <a
            href="https://epq.kdn.gov.my/"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            epq.kdn.gov.my
          </a>
          .
        </li>
        <li>
          Printing Presses and Publications Act 1984 (Act 301) — overview on{' '}
          <a
            href="https://en.wikipedia.org/wiki/Printing_Presses_and_Publications_Act_1984"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Wikipedia
          </a>
          .
        </li>
      </ul>
    ),
    backLink: { href: '/countries/my', label: 'Books banned in Malaysia' },
    jsonLdAbout: {
      '@type': 'Legislation',
      name: 'Printing Presses and Publications Act 1984 (Malaysia)',
    },
    datePublished: '2026-06-19',
    dateModified: '2026-06-19',
  },

  'argentina-dictatorship-censorship': {
    dek:
      'Argentina’s last military dictatorship (1976–1983) banned books by decree and, in 1980, burned a million and a half of them in a single operation. It branded as “subversive” not only political texts but children’s stories and literary fiction. The books here are among those it tried to suppress.',
    body: (
      <>
        <h2>The “Proceso”</h2>
        <p>
          The military junta that seized power on 24 March 1976 called its regime the{' '}
          <strong>Proceso de Reorganización Nacional</strong>. Alongside the forced
          disappearance of tens of thousands of people, it ran a sweeping cultural censorship:
          books were prohibited by government decree, removed from shops and libraries, and their
          authors and publishers placed at risk.
        </p>

        <h2>Banning by decree</h2>
        <p>
          A notorious example is <strong>Decree 3155/77</strong>, which banned Elsa Bornemann’s
          children’s book <em>Un elefante ocupa mucho espacio</em> — a story in which circus
          animals organise a strike — on the grounds that it pursued “indoctrination” for
          “subversive” ends and offended morality and the family. Other prohibited works included
          Griselda Gambaro’s <em>Ganarse la muerte</em> (1976), titles by Julio Cortázar, and the
          Spanish edition of Paulo Freire’s writing on education.
        </p>

        <h2>The 1980 book burning</h2>
        <p>
          On <strong>26 June 1980</strong>, in a vacant lot in <strong>Sarandí</strong>
          (Avellaneda), roughly <strong>1.5 million books</strong> — some twenty-four tons — from
          the publisher <strong>Centro Editor de América Latina</strong> were burned on the order
          of a military judge who deemed them “dangerous” and “subversive.” It remains the largest
          single act of book destruction of the dictatorship.
        </p>

        <h2>The sources</h2>
        <p>
          Entries here draw on Argentine memory archives — <strong>Memoria Abierta</strong> and
          the <strong>Archivo Provincial de la Memoria</strong> (Comisión Provincial de la
          Memoria, Córdoba) — which document the dictatorship’s censorship and its victims.
        </p>
      </>
    ),
    listHeading: 'Books in this archive banned under the dictatorship',
    listIntro:
      'Titles documented here that were censored in Argentina during the 1976–1983 military dictatorship.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          Memoria Abierta — Argentine human-rights memory archive:{' '}
          <a
            href="https://memoriaabierta.org.ar/"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            memoriaabierta.org.ar
          </a>
          .
        </li>
        <li>
          Comisión Provincial de la Memoria — Archivo Provincial de la Memoria, Córdoba (
          <a
            href="https://apm.gov.ar/"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            apm.gov.ar
          </a>
          ).
        </li>
        <li>
          On the 26 June 1980 Centro Editor de América Latina book burning at Sarandí (~1.5
          million volumes).
        </li>
      </ul>
    ),
    backLink: { href: '/countries/ar', label: 'Books banned in Argentina' },
    jsonLdAbout: {
      '@type': 'Event',
      name: 'Censorship under the Argentine military dictatorship (1976–1983)',
    },
    datePublished: '2026-06-19',
    dateModified: '2026-06-19',
  },

  'index-librorum-prohibitorum': {
    dek:
      'For more than four centuries the Catholic Church maintained the Index Librorum Prohibitorum, a list of books the faithful were forbidden to read without permission. It took in authors from Galileo in the 17th century to Sartre in the 20th, and its final edition listed some 4,000 works; it lost the force of Church law in 1966. The books here are among those it once condemned.',
    body: (
      <>
        <h2>What it was</h2>
        <p>
          The <strong>Index Librorum Prohibitorum</strong> (“List of Prohibited Books”) was the
          Catholic Church’s official register of publications it judged heretical, anti-clerical
          or morally corrupting. Catholics were forbidden to print, sell or read a listed work
          without authorisation. Its purpose was to shield the faithful from books held to be
          theologically erroneous or immoral.
        </p>

        <h2>Origins</h2>
        <p>
          The first Roman Index was issued in <strong>1559 under Pope Paul IV</strong>, condemning
          the entire output of some 550 authors. After the Council of Trent, the milder{' '}
          <strong>Tridentine Index</strong> followed in <strong>1564</strong> under Pius IV and
          set the pattern for later lists. A dedicated <strong>Sacred Congregation of the
          Index</strong> was created in 1571 to maintain it; in 1917 its work passed to the Holy
          Office.
        </p>

        <h2>Who was on it</h2>
        <p>
          Over its history the Index ran to roughly <strong>4,000 titles</strong> by its final
          (20th) edition in 1948. Condemned authors included <strong>Galileo</strong>, Giordano
          Bruno, René Descartes, David Hume, Immanuel Kant, Voltaire, Rousseau, Victor Hugo, Émile
          Zola, Jean-Paul Sartre and Simone de Beauvoir. (Notably, Darwin’s works were never
          listed.)
        </p>

        <h2>Abolition</h2>
        <p>
          On <strong>14 June 1966</strong> the Congregation for the Doctrine of the Faith declared
          that the Index no longer carried the force of Church law, ending more than four
          centuries of formal prohibition — though the Church framed it as retaining moral weight
          as a guide to conscience.
        </p>
      </>
    ),
    listHeading: 'Books in this archive on the Catholic Index',
    listIntro:
      'Titles documented here that were placed on the Index Librorum Prohibitorum during its centuries in force.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          “Index Librorum Prohibitorum” — overview and edition history on{' '}
          <a
            href="https://en.wikipedia.org/wiki/Index_Librorum_Prohibitorum"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Wikipedia
          </a>
          .
        </li>
        <li>
          Congregation for the Doctrine of the Faith, notification of 14 June 1966 (abolition of
          the Index).
        </li>
      </ul>
    ),
    backLink: { href: '/countries/va', label: 'Books banned by the Holy See' },
    jsonLdAbout: {
      '@type': 'CreativeWork',
      name: 'Index Librorum Prohibitorum (1559–1966)',
    },
    datePublished: '2026-06-19',
    dateModified: '2026-06-19',
  },

  'loi-gayssot': {
    dek:
      'France’s 1990 Gayssot Act made it a crime to deny the Nazi crimes against humanity established at Nuremberg. The denial works listed here were banned by ministerial order under Article 14 of the 1881 press law, which then let the Interior Minister ban foreign publications (repealed in 2004), not under this Act.',
    hero: {
      src: '/laws/oradour.jpg',
      alt: 'The preserved ruins of Oradour-sur-Glane, the French village destroyed in the 1944 SS massacre.',
      caption:
        'The ruins of Oradour-sur-Glane, kept as a memorial to the 642 civilians killed by the Waffen-SS in June 1944. Vincent Reynouard’s book attempting to recast that massacre was banned by ministerial order in 1997; a court annulled the ban in 2002.',
      credit: '© L. Raedts',
    },
    body: (
      <>
        <h2>What the law says</h2>
        <p>
          The <strong>loi Gayssot</strong> (Law n° 90-615 of 13 July 1990) added{' '}
          <em>article 24 bis</em> to France’s 1881 Law on the Freedom of the Press. It makes it a
          criminal offence to publicly dispute the existence of one or more of the{' '}
          <strong>crimes against humanity</strong> as defined by the Charter of the International
          Military Tribunal annexed to the London Agreement of 8 August 1945, and committed
          either by members of an organisation declared criminal at Nuremberg or by a person
          found guilty of such crimes by a French or international court. In practice the statute
          targets <strong>Holocaust denial</strong> (<em>négationnisme</em>).
        </p>
        <p>
          It is named after <strong>Jean-Claude Gayssot</strong>, the Communist deputy who
          introduced the bill. Conviction carries up to one year’s imprisonment and a fine of up
          to €45,000.
        </p>

        <h2>Why it was passed</h2>
        <p>
          The law was adopted amid a rise of organised Holocaust denial in France — most
          prominently the long campaign of the literature professor Robert Faurisson — and in the
          immediate aftermath of the May 1990 desecration of the Jewish cemetery at Carpentras,
          which provoked national revulsion. Parliament chose to place denial of the Nazi
          genocide outside the protection ordinarily given to historical and political speech.
        </p>

        <h2>How it has been applied</h2>
        <p>
          Faurisson was among the first convicted under the new statute. The philosopher Roger
          Garaudy was convicted in 1998 for <em>Les Mythes fondateurs de la politique
          israélienne</em>. Vincent Reynouard has been convicted repeatedly and has spent years
          as a fugitive across Europe. The denial works listed here, however, were
          banned by ministerial order under a different law, not under this Act.
        </p>

        <h2>It remains contested</h2>
        <p>
          The Gayssot Act is debated even by people who despise what it punishes. Critics —
          including historians associated with the 2005 <em>Liberté pour l’histoire</em> appeal
          led by Pierre Nora — argue that the state should not legislate historical truth, and
          that &ldquo;memory laws&rdquo; risk turning the courtroom into an arbiter of the past.
          Its defenders answer that organised denial is not historical inquiry but a vehicle for
          antisemitism, and that a society has the right to refuse it a platform. That tension —
          between free expression and the protection of a documented historical record — is
          exactly why these cases belong in a censorship archive.
        </p>

        <h2>Why these books appear here — and how to read them</h2>
        <p>
          We document a book because the <em>act of banning or prosecuting it</em> is a
          censorship event worth recording — not because the book has any merit. For denial
          works this distinction matters more than usual. Our editorial notes
          describe what each author <em>claims</em> or <em>argues</em>; they never restate
          denialist assertions as fact. The historical record is not in doubt: the Nazi genocide
          of roughly six million Jews, the operation of the extermination camps, and massacres
          such as Oradour-sur-Glane are among the most thoroughly documented facts of the
          twentieth century. Documenting how France has confronted those who deny them is not
          endorsement of the denial.
        </p>
      </>
    ),
    listHeading: 'Holocaust-denial works in this archive banned in France',
    listIntro:
      'Denial works banned by ministerial order under Article 14 of the 1881 press law, on foreign publications. Each carries an editorial note; commercial links are suppressed.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          Loi n° 90-615 du 13 juillet 1990 (loi Gayssot) — full text on{' '}
          <a
            href="https://www.legifrance.gouv.fr/loda/id/JORFTEXT000000532990/"
            className="underline hover:no-underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Légifrance
          </a>
          .
        </li>
        <li>Article 24 bis, Loi du 29 juillet 1881 sur la liberté de la presse.</li>
        <li>
          See also our essay{' '}
          <Link href="/essays/what-we-document" className="underline hover:no-underline">
            What we document — and why that is a choice
          </Link>
          .
        </li>
      </ul>
    ),
    backLink: { href: '/countries/fr', label: 'Books banned in France' },
    jsonLdAbout: {
      '@type': 'Legislation',
      name: 'Loi n° 90-615 du 13 juillet 1990 (loi Gayssot)',
    },
    datePublished: '2026-05-30',
    dateModified: '2026-06-18',
  },

  'portugal-estado-novo': {
    dek:
      'For four decades Portugal’s authoritarian Estado Novo censored the printed word. From 1933 until the Carnation Revolution of 25 April 1974, the regime of António de Oliveira Salazar — and, after 1968, Marcelo Caetano — decided what could be published, cutting and banning books it judged a threat to the regime, the Church, the colonies or public morals. The Portuguese-edition titles in this archive are drawn from the inventory of works it suppressed.',
    body: (
      <>
        <h2>What it was</h2>
        <p>
          The <strong>Estado Novo</strong> (“New State”) was the authoritarian, corporatist regime
          that governed Portugal from <strong>1933 to 1974</strong>, founded on the 1933
          Constitution and led for most of its life by{' '}
          <strong>António de Oliveira Salazar</strong>, and after 1968 by{' '}
          <strong>Marcelo Caetano</strong>. It fell in the{' '}
          <strong>Carnation Revolution of 25 April 1974</strong>. The press was subject to <em>censura prévia</em> — prior censorship — administered by the
          censorship services; books were also seized and banned after publication, with the
          political police (PIDE/DGS) enforcing.
        </p>

        <h2>How books were censored</h2>
        <p>
          Brandão dates the censorship of books to{' '}
          <strong>Decreto n.º 22 469 of 11 April 1933</strong>, which in his account extended prior
          censorship to books. The decree’s article 2, however, keeps prior censorship for
          periodicals and for leaflets, pamphlets, posters and other publications on political or
          social matters without naming books, and the Gulbenkian art library notes that literary
          works were generally censored after publication, by seizing the edition. The censors’ blue pencil — the <em>lápis azul</em> — cut
          and suppressed works throughout the regime’s life. Targets included communist and
          socialist texts, the <strong>neo-realist</strong> writers (Alves Redol, Soeiro Pereira
          Gomes), best-selling novelists such as <strong>Jorge Amado</strong> and{' '}
          <strong>Aquilino Ribeiro</strong>, anti-colonial writing as Portugal fought its colonial
          wars from 1961, and books judged immoral. Some titles carried a special prohibition that
          differed between the Metrópole and the overseas colonies.
        </p>

        <h2>The source</h2>
        <p>
          The entries here follow <strong>José Brandão’s</strong> compilation{' '}
          <em>Livros Proibidos nos Anos da Ditadura de 1933 a 1974</em> — at some{' '}
          <strong>900 Portuguese-edition titles</strong>, the largest single catalogue of books
          banned under the regime. It traces back to the official inventory assembled after the
          revolution by the <strong>Comissão do Livro Negro sobre o Regime Fascista</strong> (the
          Black Book Commission on the Fascist Regime), drawing on the censorship services’ own
          records.
        </p>

        <h2>How to read these entries</h2>
        <p>
          A book’s presence here means the Estado Novo tried to suppress it: these titles are
          recorded as <strong>targets of censorship</strong> — the mark is against the regime that
          banned them, not against the works or their authors. The year shown is Brandão’s recorded{' '}
          <em>data da edição ou da proibição</em> — the edition or prohibition year — which we are
          verifying title by title against the Portuguese national bibliography (PORBASE/BNP) before
          asserting it as a publication date.
        </p>
      </>
    ),
    listHeading: 'Books in this archive banned under the Estado Novo',
    listIntro:
      'Portuguese-edition titles documented here that appear in José Brandão’s catalogue of books prohibited in Portugal between 1933 and 1974.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          José Brandão, <em>Livros Proibidos nos Anos da Ditadura de 1933 a 1974</em> — compilation
          of some 900 Portuguese-edition titles.
        </li>
        <li>
          Comissão do Livro Negro sobre o Regime Fascista,{' '}
          <em>Livros Proibidos no Regime Fascista</em> (Presidência do Conselho de Ministros, 1981)
          — the official inventory the compilation derives from.
        </li>
        <li>
          Maria Luísa Alvim, <em>Livros Portugueses Proibidos no Regime Fascista: Bibliografia</em>{' '}
          (Braga, 1992), and the BNP catalogue (PORBASE) — academic and bibliographic cross-reference.
        </li>
      </ul>
    ),
    backLink: { href: '/countries/pt', label: 'Books banned in Portugal' },
    jsonLdAbout: {
      '@type': 'Event',
      name: 'Censorship under the Estado Novo (Portugal, 1933–1974)',
    },
    datePublished: '2026-06-28',
  },

  'irish-censorship-board': {
    dek:
      'For most of the twentieth century the Irish state ran one of the most sweeping book-censorship regimes in the democratic world. Between 1930 and 2016 the Censorship of Publications Board prohibited more than 12,000 books and periodicals as “indecent or obscene” — catching almost every major Irish writer of the era, from Beckett and Kate O’Brien to McGahern and Edna O’Brien. Because book-ban orders lapsed automatically after twelve years, the great majority of those prohibitions have quietly expired.',
    body: (
      <>
        <h2>What it was</h2>
        <p>
          The <strong>Censorship of Publications Act 1929</strong> created a five-member{' '}
          <strong>Censorship of Publications Board</strong>, empowered to prohibit the sale and
          distribution of any book it judged <em>“indecent or obscene”</em>. It grew out of the{' '}
          <strong>Committee on Evil Literature</strong> (1926) and the close alignment of the new
          Irish state with the moral teaching of the Catholic Church. A separate ground was later
          added for works that <em>“advocated the unnatural prevention of conception”</em> or the
          procurement of abortion.
        </p>
        <p>
          The Board banned works on the strength of complaints and its own reading, publishing each
          prohibition in the state gazette, <em>Iris Oifigiúil</em>, and entering it in the{' '}
          <strong>Register of Prohibited Publications</strong>. Between 1930 and 2016 it prohibited
          more than <strong>12,000</strong> titles.
        </p>

        <h2>Who was banned</h2>
        <p>
          The regime fell hardest on Irish writers themselves. Samuel Beckett, Kate O’Brien, Seán
          Ó Faoláin, Liam O’Flaherty, Frank O’Connor, Seán O’Casey, Brendan Behan, Benedict Kiely,
          Brian Moore, Maura Laverty, John McGahern and Edna O’Brien all had work banned — often
          book after book. International authors were swept up too: Aldous Huxley’s{' '}
          <em>Brave New World</em>, Ernest Hemingway’s <em>A Farewell to Arms</em>, John Steinbeck’s{' '}
          <em>East of Eden</em> and J. D. Salinger’s <em>The Catcher in the Rye</em> were all
          prohibited. The 1942 banning of Eric Cross’s <em>The Tailor and Ansty</em> provoked a
          famous four-day debate in the Seanad.
        </p>

        <h2>The twelve-year lapse</h2>
        <p>
          The <strong>Censorship of Publications Act 1967</strong> introduced a decisive reform:
          prohibition orders on <em>books</em> would lapse automatically <strong>twelve years</strong>{' '}
          after they were made. At a stroke, thousands of banned literary works — including most of
          the Irish canon listed here — ceased to be prohibited, without any need for appeal. The
          Board continued to sit, but its book bans dwindled; the last book was prohibited in{' '}
          <strong>2016</strong>. A book ban made under the 1967 Act runs for twelve years unless the Board renews it,
          so the 2016 prohibition is still within its term.
        </p>

        <h2>How to read these entries</h2>
        <p>
          A book’s appearance here means the Irish state once prohibited its sale — not that it is
          banned today. These are recorded as <strong>historical bans</strong>: the ban year is the
          year the prohibition order was made, and for almost every literary title that order has
          since lapsed. The books are catalogued as targets of a censorship regime, not as anything
          objectionable in themselves.
        </p>
      </>
    ),
    listHeading: 'Books in this archive banned by the Censorship of Publications Board',
    listIntro:
      'Titles documented here that were prohibited in Ireland under the Censorship of Publications Acts, with the year each ban was made.',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>
          Donal Ó Drisceoil, catalogue of books banned by the Censorship of Publications Board,
          published in <em>The Oxford History of the Irish Book, Volume V</em> — reproduced by the{' '}
          University of Notre Dame’s Irish Studies research guide (Hesburgh Library).
        </li>
        <li>
          Wikipedia, <em>Book censorship in the Republic of Ireland</em> and{' '}
          <em>Censorship of Publications Act 1929</em> — statutory background and internationally
          famous titles.
        </li>
        <li>
          Houses of the Oireachtas debates and the Department of Justice{' '}
          <em>Register of Prohibited Publications</em> — for the current register and the
          twelve-year lapse rule.
        </li>
      </ul>
    ),
    backLink: { href: '/countries/ie', label: 'Books banned in Ireland' },
    jsonLdAbout: {
      '@type': 'Organization',
      name: 'Censorship of Publications Board (Ireland)',
    },
    datePublished: '2026-08-04',
  },
  'mein-kampf': {
    dek:
      'Hitler’s Mein Kampf is one of the most visited books in this archive, and one of the most unevenly handled. Countries have banned it, blocked it through copyright, prosecuted its publishers, allowed it with annotation, or left it on sale. Behind those choices is one question: when does spreading knowledge about a propaganda text become spreading the propaganda itself?',
    hideList: true,
    body: (
      <>
        <h2>Why this book is different</h2>
        <p>
          Most banned books are banned because of what they say. <em>Mein Kampf</em> is the rare
          case where almost nobody disputes that the text is dangerous, and where the real argument
          is about <strong>what to do with it</strong>. Historians say it cannot be understood
          without reading it. Survivors’ organisations and governments have repeatedly asked that
          it not circulate. Both positions are held in good faith, and different countries have
          landed in different places.
        </p>
        <p>
          The book’s ban records on its{' '}
          <Link href="/books/mein-kampf">own page</Link> only capture part of this. Many
          episodes below were copyright actions, prosecutions of publishers or decisions by
          companies rather than bans, so they are told here and not counted as bans. Where we
          could not confirm something against a source, we say so.
        </p>

        <h2>The main tool was copyright, not censorship law</h2>
        <p>
          After 1945 the Allies transferred the rights to the book to the Free State of Bavaria,
          which then used that copyright to stop any new printing of the work in Germany. The
          copyright expired on 31 December 2015. In January 2016 the Institute for Contemporary
          History in Munich published a scholarly, heavily annotated critical edition.
        </p>
        <p>
          Bavaria also pursued publishers abroad, with mixed results. In Poland, the first
          translation in 1992 led to police searches of bookshops, and the investigation was
          about Bavaria’s copyright, not about hatred. In 2005 Bavaria sued a Polish publisher in
          Wrocław. In Turkey, courts banned publication and sale in 2007 after a Bavarian suit;
          by 2016 the book was back on sale. But in Sweden the Supreme Court in 1998 upheld a
          copyright conviction while refusing to grant Bavaria’s injunction, and in Croatia in
          2007 a court refused to block distribution. In Israel, Bavaria’s rights holder accepted
          a Hebrew University edition as an exception.
        </p>

        <h2>Early bans, while Hitler was in power</h2>
        <p>
          The first state bans came from governments that feared the book’s reach while its author
          ruled Germany. Lithuania’s State Security Department prohibited distribution on 5 March
          1934, and a news report said the government banned its sale later that month. Romania
          reportedly banned the import and translation of Nazi anti-Jewish literature from 1933 or
          1934 and lifted the ban in October 1935. In June 1934 a Paris court sided with Hitler’s
          own publisher against a French publisher who had issued an unauthorised translation, and
          ordered the stock destroyed. A few years later the book was also on the
          other side of censorship: in occupied France the German authorities listed the French
          translation, <em>Mon combat</em>, on the 1943 edition of the{' '}
          <Link href="/contexts/liste-otto">Liste Otto</Link>, their own register of books
          withdrawn from sale.
        </p>

        <h2>After communism: courts weigh in</h2>
        <p>
          When the book reappeared in Central and Eastern Europe after 1989, prosecutors and judges
          reached different answers.
        </p>
        <ul>
          <li>
            <strong>Romania, 1993.</strong> Distribution of the first Romanian edition was stopped
            by a local prosecutor; the Prosecutor General ruled that publication was not a breach of
            the law, because the aim was to inform the public.
          </li>
          <li>
            <strong>Hungary, 1996.</strong> Prosecutors suspended sales of the first translation
            after a complaint from the Jewish community, citing the law against incitement to
            racial hatred.
          </li>
          <li>
            <strong>Czech Republic, 2000–2005.</strong> The publisher of the Czech edition was
            convicted, the verdict was set aside, he was convicted again, and on 10 March 2005 the
            Supreme Court acquitted him, finding that he had not aimed to propagate racist ideas.
          </li>
          <li>
            <strong>Latvia, 1995.</strong> Authorities seized about 2,000 copies and charged the
            publisher under anti-racism law.
          </li>
          <li>
            <strong>Russia, 2010.</strong> A district court in Ufa declared the book extremist
            material, which put it on the federal list of extremist materials.
          </li>
        </ul>

        <h2>A patchwork today</h2>
        <p>
          <strong>Germany</strong> allows the critical edition and the ownership and trade of old
          copies, but treats an unannotated reprint as potential incitement. A court in Forchheim
          ruled in 2016 that distributing an unannotated edition was incitement, and in 2018 the federal media review board put one
          specific 1943-edition reprint on its index of media harmful to young people. The decision
          covers that reprint, not the book as such.
        </p>
        <p>
          In the <strong>Netherlands</strong>, sale of the unannotated text has been reported as
          prohibited since the 1970s, but on 14 February 2017 the Supreme Court finally discharged
          an antiquarian bookseller who had sold it, weighing freedom of expression, and an
          annotated Dutch edition appeared in 2018. <strong>Switzerland</strong> has no list of
          banned books; its anti-racism commission says public distribution of uncritical editions
          can fall under the anti-racism article of the criminal code while critical and
          educational editions are treated differently. <strong>Brazil</strong> banned the book
          nationally by ministerial order in 1971, and local laws in Rio de Janeiro and Porto Alegre
          have since been reported to prohibit it again (we could not yet verify their texts).
          <strong> Poland</strong> published a scholarly edition in 2021, and a Lithuanian publisher has announced a critical edition for the end of
          2026.
        </p>
        <p>
          In <strong>Austria</strong> we found no source saying the book as such is banned. The
          Prohibition Act forbids Nazi revival, and the book has been seized in investigations
          under it. We found no title-specific bans in Israel, India, Egypt, Italy, Spain, Australia
          or New Zealand. Press claims that other countries ban it often cite no law or date; we
          list none of them as bans.
        </p>

        <h2>When companies decided</h2>
        <p>
          In 1999, after German government intervention, Amazon and Barnes &amp; Noble stopped
          shipping the book to German customers. In March 2020 Amazon removed most editions. A Moscow court has fined Apple 800,000 rubles for not removing the book from its Books store.
          These are decisions about distribution, not laws, and we keep them apart from the ban
          records.
        </p>

        <h2>The argument underneath</h2>
        <p>
          Look across these episodes and the same trade-off keeps surfacing. Critical editions,
          annotated translations and court rulings that protect historians and sellers rest on the
          belief that readers are better protected by understanding the book than by being kept
          from it. Bans, seizures and prosecutions rest on the belief that a text of this kind does
          harm whatever the intention of the person distributing it, and that a society may refuse
          to be its distributor. Over time many countries have moved from outright suppression
          towards <em>contextualised</em> access, but the line is drawn differently everywhere, and
          some still draw it at the book itself.
        </p>
        <p>
          We document these decisions because the act of banning or allowing is itself part of the
          historical record. Documenting them is not endorsement of the book. See{' '}
          <Link href="/essays/what-we-document">what we document, and why that is a choice</Link>.
        </p>
      </>
    ),
    listHeading: '',
    listIntro: '',
    sources: (
      <ul className="list-disc pl-5 space-y-1">
        <li>Institut für Zeitgeschichte, <em>Edition Mein Kampf</em>; US Holocaust Memorial Museum, Holocaust Encyclopedia, “Mein Kampf”.</li>
        <li>JTA archive: Lithuania (22 Mar 1934), Romania (6 Sep 1934, 10 Oct 1935), Brazil (23 Jul 1971), Hungary (17 Dec 1996).</li>
        <li>Riaubienė, “Censorship of foreign publications in Lithuania of the interwar period”, <em>Knygotyra</em> 75 (2020).</li>
        <li>Hoge Raad (Netherlands), ECLI:NL:HR:2017:220, 14 February 2017.</li>
        <li>Bundesprüfstelle für jugendgefährdende Medien, decision G 1/18 of 5 February 2018 (obtained via FragDenStaat).</li>
        <li>Radio Prague, 10 March 2005; RFE/RL, 21 March 2001 (Romania); Swiss Federal Commission against Racism, statement of 3 March 2016 and case 2018-031N.</li>
        <li>Swedish Supreme Court, NJA 1998 s. 838; Spiegel on Poland (1992); Bundestag printed paper 14/9519, p. 33; Times of Israel/JTA on Amazon (March 2020); TASS on the Apple fine.</li>
      </ul>
    ),
    backLink: { href: '/books/mein-kampf', label: 'Mein Kampf' },
    jsonLdAbout: { '@type': 'Book', name: 'Mein Kampf', author: { '@type': 'Person', name: 'Adolf Hitler' } },
    datePublished: '2026-12-14',
    dateModified: '2026-12-14',
  },
}

// Re-exported here so the route can render the hero without re-deriving the type.
export function ContextHero({ hero }: { hero: Hero }) {
  return (
    <figure className="my-10 -mx-4 sm:mx-0">
      <Image
        src={hero.src}
        alt={hero.alt}
        width={1600}
        height={1066}
        priority
        sizes="(min-width: 768px) 720px, 100vw"
        className="w-full h-auto sm:rounded-xl"
      />
      {(hero.caption || hero.credit) && (
        <figcaption className="text-xs text-neutral-400 mt-2 px-4 sm:px-0">
          {hero.caption} {hero.credit && <span className="text-neutral-400">{hero.credit}</span>}
        </figcaption>
      )}
    </figure>
  )
}
