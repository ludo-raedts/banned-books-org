import type { MarkdownFrontmatter } from '@/lib/markdown-response'

export const frontmatter: MarkdownFrontmatter = {
  title: 'Methodology — Why the US dominates this data',
  url: 'https://www.banned-books.org/methodology',
  description:
    'Why the United States accounts for more than half of the ban records in this catalogue, what is counted, and where coverage is thin.',
  published_at: '2025-08-01',
}

export const body = `# Why the United States dominates this data

US records make up more than half of the ban records in this catalogue. Each school-district removal is recorded separately, and US removals are tracked systematically. Both raise the count.

## How US removals are tracked

PEN America and the American Library Association systematically count book bans in the United States. PEN America publishes an annual Index of School Book Bans, tracking recorded school-district removals across the country. The American Library Association's Office for Intellectual Freedom has maintained its list of challenged and banned books since the 1990s. These organisations work with local journalists, librarians, and parents to surface and verify individual cases.

The result is a large set of records that usually name a school district and a school year. We have not found a source of comparable detail for school removals in most other countries.

## School bans are structurally different

Most US bans are school bans: a school board in Florida removes [The Hate U Give](https://www.banned-books.org/books/the-hate-u-give) from its libraries, or a Texas district pulls [Gender Queer](https://www.banned-books.org/books/gender-queer) from its shelves. These are local administrative decisions, not national law. The book remains available in bookshops, public libraries in other cities, and online. The restriction is real — children in that district cannot access it through their school — but it is a different kind of restriction than a government banning a book nationwide.

In this catalogue, we document both. A school ban in Florida and a government ban in Iran are both recorded as bans, though we distinguish them by scope (for example school or government) and status (active, historical, rescinded or unclear). The US number is high partly because school-level decisions are included and tracked. We have few comparable school-level records for other countries. See our [challenged books page](https://www.banned-books.org/challenged-books) for an explanation of challenge and ban terminology.

## Where records are scarce

Iran, China, North Korea, Saudi Arabia and Belarus restrict publishing and access to books. Many decisions there are not published or are hard to trace, so this catalogue holds only part of them. We cannot estimate how large that part is.

Refusals to license or print a book may leave no public record. Such cases are largely missing here.

## What counts as a ban?

We record bans, restrictions and challenges. A ban removes a book from access. A restriction limits access, or removes a book while it is under review. A challenge is a request to remove or restrict a book. A record marked "challenged" does not mean the book was removed: some were kept, and for many the outcome is not known. Challenge records are far from complete.

We do not include books that are out of print or that a publisher chose not to distribute. Most records name a measure and who took it; some challenge records, such as those from anonymous library surveys, name neither the library nor the outcome.

High-profile US titles like [All Boys Aren't Blue](https://www.banned-books.org/books/all-boys-arent-blue) may appear dozens of times because each school-district removal is a separate event. In countries where a single national decision bans a book everywhere, it appears once.

## How to read the numbers

Country counts depend on how censorship is recorded, which sources we have imported, the period they cover and whether one decision or each local removal is counted. They are not estimates of total censorship or a ranking of freedom of expression.

The catalogue is most useful for comparisons within one category, such as US school bans and US library bans, or government bans across European democracies. The country pages include background on each country's censorship history.

## About this catalogue

Sources include official lists and decisions, data from PEN America and other organisations, academic indexes, news reports and Wikipedia. They differ in authority. Every ban record links to its source. The catalogue is a work in progress — if you know of a ban we've missed, or spot an error, [open an issue on GitHub](https://github.com/ludo-raedts/banned-books-org/issues) or use the contact form on the [About page](https://www.banned-books.org/about). The complete catalogue is also available as a [downloadable dataset](https://www.banned-books.org/dataset) for research and analysis.
`
