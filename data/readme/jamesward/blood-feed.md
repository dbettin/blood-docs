# blood-feed

RSS and Atom feeds for [Blood](https://github.com/anomalyco/blood): RSS 0.9x, 1.0 (RDF) and
2.0, Atom 1.0 and 0.3, read into items with plain-text fields. Package and namespace `feed`.

> Blood is pre-alpha, and so is this library.

```blood
let f = feed.parse(bytes, "https://example.com/feed.xml")?
for item in f.items {
    let when = item.date()      // published, else updated (ms since 1970)
    let key = item.key()        // the guid or id, else the link
    let text = item.summary     // plain text; item.summary_html has the markup
}
```

## Reading

`feed.parse(bytes, url)` answers a `feed.Feed`: its `kind` (`Rss`, `Rdf`, `Atom`), `title`,
`link` and `items`, in document order. Each `feed.Item` has:

| Field | From |
|---|---|
| `id` | RSS `guid`, Atom `id` |
| `title` | `title`, as text |
| `link` | Atom `link` with `rel="alternate"` (or none), RSS `link`, else a `guid` without `isPermaLink="false"` |
| `published` | `pubDate`, `dc:date`, Atom `published` (0.3: `issued`) |
| `updated` | Atom `updated` (0.3: `modified`) |
| `author` | RSS `author`, `dc:creator`, Atom `author/name`: the first |
| `categories` | RSS `category`, Atom `category/@term` |
| `summary`, `summary_html` | RSS `description`, Atom `summary` |
| `content`, `content_html` | `content:encoded`, Atom `content` (xhtml too), several joined by a blank line |

- Text fields are plain text, read with [blood-html](https://github.com/jamesward/blood-html).
  `title` and `author` are their words on one line. `content` is `html.text`, the HTML
  `innerText`: paragraphs, line breaks and table cells laid out, and what a browser doesn't show
  (a `hidden` element, a closed `<details>`, a `<video>`'s fallback) left out. `summary` is that
  text on one line (`html.line`). `summary_html` and `content_html` keep the markup as the feed
  wrote it.
- Elements of other namespaces aren't the item's own: `media:content` isn't its content, and
  `media:category` isn't a category.
- Dates are milliseconds since 1970: RFC 822 (`Thu, 01 Jan 2026 00:00:00 GMT`, with
  two-digit years, US zone names, numeric zones or none) and RFC 3339, also without a zone (UTC)
  or as a date alone. `feed.parse_date(text)` reads one.
- Documents declared ISO-8859-1, Windows-1252 or US-ASCII are transcoded; others are read as
  UTF-8, without a BOM.

## Safety

Feeds are read with Blood's `pkg/xml`, which loads no DTD and no external entity. A `DOCTYPE`
is skipped (RSS 0.91 feeds declare one), and a reference to an entity a DTD would declare
(`&xxe;`) stands for nothing.

## When it isn't a feed

`feed.Error` is `Malformed { detail }` (not well-formed XML), `NotAFeed { root }`, or
`Html { feeds }` for an HTML page, with the feeds it links to (`<link rel="alternate"
type="application/rss+xml">` and Atom), read against the URL it came from.
`feed.discover(page, url)` finds those links in any page, and `e.message()` says what's wrong
in a sentence.

## Testing

```sh
blood test     # unit tests, the corpus, and Rome in Docker when a daemon answers
blood check && blood lint
```

| File | Covers |
|---|---|
| `feed_tests.blood` | Each format, fields, encodings, entities, errors, discovery, dates |
| `corpus_tests.blood` | Every item of each corpus feed against what [Rome](https://github.com/rometools/rome) 2.1.2 reads from it (`fixtures/expected.txt`): id, link, title, date, author, categories, summary and content |
| `rome_tests.blood` | Runs Rome in Docker on the corpus, so `fixtures/expected.txt` can't go stale |
| `readme_tests.blood` | This README's examples |

The committed corpus is the Rust and Go blogs' feeds (licensed for redistribution) and ten
feeds written for edge cases. A wider one, 24 news and blog feeds with 789 items, was
checked too, but isn't redistributed: put such feeds in the gitignored `fixtures/local/corpus`,
run `tools/rome-expected.sh`, and the tests check them as well. One difference from Rome is
deliberate: an Atom 0.3 entry's publish date is its `issued`, as Atom 0.3 says, where Rome takes
`modified`.
