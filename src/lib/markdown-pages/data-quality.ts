import type { MarkdownFrontmatter } from '@/lib/markdown-response'

export const frontmatter: MarkdownFrontmatter = {
  title: 'Data quality — how we classify records',
  url: 'https://www.banned-books.org/data-quality',
  description:
    'How the labels confident, default and limited are computed from automated checks of how complete each book and author record is.',
  published_at: '2026-05-18',
}

export const body = `# How we classify what we know

This catalogue is built mostly by automated import and enrichment. Each book and author has a label based on automated checks of how complete the record is. The label does not say that the facts have been checked.

## Three levels

Every book and author entry falls into one of three buckets, computed from the data we hold:

**Complete record.** The book has an external identifier (Open Library, a checked ISBN or Project Gutenberg), a description of the book and of the ban, and at least one of: an author with a known birth year, several ban records or countries, or two source links (or one link we have archived). Descriptions may be AI-generated. No person has necessarily checked the record. Authors have their own rule: a birth year, a birth country, a biography and at least one book with this label. *1984*, *Animal Farm* and *The Satanic Verses* currently have it.

**Automated import — not individually verified.** No automated check raised a problem, but the record is not complete enough for the label above. Nobody has necessarily checked the facts. Follow the source links before relying on any detail.

**Limited verification.** At least one automated check failed, such as a missing author, a placeholder cover or bans that are all marked unverified. Check the sources before relying on the record.

## The signals we use

We do not check each of these books by hand. The label is computed from data we already hold. For books, the signals are:

- **Identifier**: an Open Library work ID, an ISBN-13 confirmed via Bookshop.org, or a Project Gutenberg ID. An identifier helps match the record to a work. A wrong match is possible.
- **Descriptions**: both the book description and the ban description are longer than 100 characters. Their accuracy is not tested. Unsourced AI summaries of the book do not count.
- **Ban records**: bans in three or more countries, five or more ban records, or two or more bans marked verified.
- **Source links**: at least two source links, or one whose address we have checked and archived. This does not test what the source says.
- **Author**: at least one named author with a known birth year. Placeholders such as *Anonymous* or *Various Authors* do not count.

## What triggers limited verification

A record is flagged when any of the following holds:

- The book cover is a known placeholder (we could not find a real cover image).
- The record was drafted by AI and has no book description.
- The book has no ban records, or none of them has a source link.
- All of its bans are marked unverified.
- The book has no author.
- The book has only placeholder authors and no external identifier. Anonymous works with an identifier are not flagged for this.
- The publication year is before 3000 BCE or after 2030.

An author is flagged when the entry is a placeholder or has no books, or when the birth and death years are impossible.

## How often this is recomputed

The classifier is run from time to time against the full catalogue. A label changes only when a run finds that the underlying data has changed. The date in the page footer is when the label was last written, normally when it last changed. It is not a date on which anyone checked the record. Some records have no date.

## Why we publish this at all

We publish the label so readers can see which records are incomplete. It is not a fact check.

If you spot a record that looks misclassified — either a flagged record that's clearly fine, or a confident record with a real problem — [open an issue on GitHub](https://github.com/ludo-raedts/banned-books-org/issues) or use the contact form on the [About page](https://www.banned-books.org/about).

## Related reading

For context on the catalogue as a whole, the country rankings, and how we treat school bans vs. national bans, see the [methodology page](https://www.banned-books.org/methodology). For the policy on which works we include and why, see [What we document — and why that is a choice](https://www.banned-books.org/essays/what-we-document).
`
