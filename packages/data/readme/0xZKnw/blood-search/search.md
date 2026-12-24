# blood-search

Local "semantic" search for notes in pure Blood 0.0.19: lexical TF-IDF cosine ranking with
light French/English stemming, 60 built-in FR/EN synonym/concept groups, prefix completion,
title/phrase boosts and ASCII previews/snippets.

The package has **zero dependencies**: no `std.sys.*`, no FFI, no capabilities, no network, no
models and no embeddings. Every table is compiled into the module and every function is
deterministic. The repository is a Blood workspace whose only member is `search/`.

## What "local semantic search" means here

It is **lexical/concept search**, not vector embedding search:

- Text is normalized and folded to lowercase ASCII: Latin/French diacritics are stripped
  (`é → e`, `ç → c`, `œ → oe`, `æ → ae`, `ß → ss`), punctuation splits tokens, tokens shorter
  than 2 bytes and 169 French/English stopwords are dropped, numbers are kept as-is.
- Remaining tokens get a light FR/EN stemmer (`sauvegardes → sauvegard`, `rapidement → rapid`,
  `chevaux → cheval`, `running → run`), up to 6 suffix passes.
- 60 synonym/concept groups (for example `car: voiture automobile vehicle …`, `save:
  sauvegarde backup save …`, `search: recherche search find …`) map folded, stemmed words to
  canonical `@concept:<name>` tokens. A word may belong to several groups.
- Documents are indexed with sublinear TF × IDF weights and L2-normalized vectors; queries are
  expanded to lexical stems + concepts + vocabulary prefix completions and scored by cosine
  similarity, with phrase/title boosts.
- Because French and English words share the same concept tokens, a French query can rank an
  English note (and vice versa) when they use synonyms from the table. There is no learned
  representation, no fuzzy typo correction beyond prefix completion, and no understanding
  outside the lexical stems and the 60 groups.

## Layout

```
workspace.blood             Workspace { members: ["search"] }
package.lock                Lock { deps: [] } (no dependencies)
search/package.blood        Package manifest: name "search", version 0.1.0, no deps
search/search.blood         Library (namespace search)
search/search_tests.blood   Test suite (namespace search_tests)
bench/                      Separate `bench` workspace package (depends on `search`); entry `bench.main`
Makefile                    check / test / test-debug / lint / bench / clean
LICENSE                     MIT
```

`bench/` is a separate workspace member (`bench/package.blood` + `bench/bench.blood`, entry `bench.main`) that depends on `search`; it is not part of the published `search` package or its tests.

## Quick use

```blood
namespace demo

fn demo() {
    let inputs: Vec<search.SemInput> = [
        search.SemInput {
            note_ix: 0u64
            title: "Sauvegarde automatique"
            path: "notes/backup.md"
            content: "La sauvegarde tourne chaque nuit."
        }
        search.SemInput {
            note_ix: 1u64
            title: "Weekend drive"
            path: "notes/car.md"
            content: "The car is very fast on the highway."
        }
    ]
    let idx = search.build_index(inputs)
    let hits = search.search(idx, "voiture rapide", 5u64)
    // hits[0].note_ix == 1, hits[0].score == 1.0, hits[0].matched contains "car" and "fast"
    let _ = hits.len()
}
```

The caller owns note loading, filesystem/vault access and result presentation; the library
only takes `SemInput` values and returns ranked `SemHit` values.

## Public API

All items are in `namespace search`.

```blood
pub struct SemInput {
    pub note_ix: u64   // caller's note identifier, carried through to hits
    pub title: str
    pub path: str
    pub content: str   // full markdown; tokenized during build, not retained
}

pub struct SemHit {
    pub note_ix: u64
    pub score: f64       // (0.04, 1.0], best hit for the query = 1.0
    pub snippet: str     // ASCII-ish window around a match (or title fallback)
    pub matched: str     // up to 10 comma-separated matched terms/concepts
}

pub struct SemIndex { /* opaque */ }

pub fn normalize_terms(text: str) -> Vec<str>
pub fn expand_query(query: str) -> Vec<str>
pub fn synonym_group_count() -> u64                 // 60
pub fn build_index(inputs: [SemInput]) -> SemIndex
pub fn doc_count(idx: SemIndex) -> u64
pub fn SemIndex.doc_count(idx: SemIndex) -> u64
pub fn search(idx: SemIndex, query: str, limit: u64) -> Vec<SemHit>
```

- `normalize_terms(text)` — folded, stopword-filtered, stemmed lexical tokens, deduplicated in
  first-appearance order. It does **not** add `@concept:*` tokens.
- `expand_query(query)` — deduplicated weighted-term spellings for a query: lexical stems first
  (implicit weight 1.0), then canonical `@concept:<name>` tokens (implicit weight 0.7). Prefix
  completions depend on an index's vocabulary, so they are added inside `search`, not here.
- `synonym_group_count()` — number of parsed synonym groups (60).
- `build_index(inputs)` — builds the in-memory index and per-note previews. The full
  `content` is tokenized and then dropped; only a bounded preview is kept.
- `doc_count(idx)` / `idx.doc_count()` — number of indexed notes.
- `search(idx, query, limit)` — ranks notes for `query`. `limit == 0` returns every hit above
  the threshold; otherwise at most `limit` hits. Returns an empty vector for an empty index,
  a blank query, a stopword/punctuation-only query, or when nothing passes the threshold.

### `SemHit` fields

- `note_ix`: the caller's id from `SemInput.note_ix`. Ties in score are broken by ascending
  `note_ix`. Duplicate `note_ix` values are not rejected.
- `score`: normalized cosine + title boost divided by the best score for this query, so the
  top hit is `1.0` and every returned hit is strictly greater than `0.04`. Scores are only
  comparable within one query.
- `snippet`: an ASCII-ish window around the earliest matching needle in the stored preview
  (see below), with `...` markers when truncated; if empty (for example an empty note and
  title), the raw title is used.
- `matched`: up to 10 distinct query terms that actually occur in the document's postings, in
  query-expansion order, comma-separated with no spaces. `@concept:` is stripped (for example
  `car,fast`); lexical stems and prefix completions appear as their stems. Terms absent from
  the document are omitted.

## How indexing and scoring work

### Normalization and stemming

`raw_tokens` walks UTF-8 scalars and folds Latin letters: ASCII is lowercased; `Æ/æ → ae`,
`Œ/œ → oe`, `ß → ss`; accented Latin ranges fold to `a c e i n o u y`; any other scalar
(including non-Latin scripts, emoji and punctuation) acts as a separator. Runs of length ≥ 2
that are not stopwords become tokens; digits are kept (`2026`, `42`). Stopwords are 169
French/English words stored as sorted 64-bit FNV-1a hashes and looked up by binary search
(`car` is intentionally not a stopword).

`stem_word` is a light suffix stripper (up to 6 passes, stems stay ≥ 3 bytes, numbers
untouched): `eaux → eau`, `aux → al`, plural `s` (not `ss`), `ment`, `ness`, `tion`, `sion`,
`teur`, `eur`, `ing`, `ant`/`ent`, `est`, `ed` (not `eed`), `ly`, `er`, `ez`, trailing `e`, and
a final doubled-consonant collapse (not `s`). The same functions normalize documents, queries
and synonym-table words, so inflections meet at the same stem.

### Synonym / concept table

`SYN_GROUPS` is 60 lines of `name: word word …` (French and English). Each group contributes
one canonical token `@concept:<name>`; its words are folded, stemmed and added to
`word → concepts` and `concept → words` maps. A word may occur in several groups. Concept
membership is exact on stems (no vector similarity).

### Document vectors

For each `SemInput`, tokens from:

| Source | Base weight |
|---|---:|
| `title` | 3.0 |
| `path` | 1.2 |
| `content` | 1.0 |

are accumulated as a weighted term frequency; each occurrence of a word that belongs to a
concept also adds the concept token at `0.6 × base`. Term weight is
`(1 + ln(tf)) × idf` with `idf = ln((N + 1) / (df + 0.5)) + 1`, where `tf` is the accumulated
weighted frequency and `df` the number of documents containing the term. Each document vector
is L2-normalized and appended to per-term postings as `(doc_ix, normalized weight)` in
document order (so posting lists are sorted by `doc_ix`). Empty vectors (no terms) produce no
postings. `SemInput.content` is not stored; `title`, a joined stemmed `title_low` string, the
preview, `note_ix` and the norm are kept per document.

### Query expansion and scoring

1. Lexical stems from `raw_tokens(query)` are added at weight `1.0`; concepts derived from
   those stems are added at weight `0.7` (deduplicated, keeping the maximum weight).
2. Prefix completion: each lexical term of length ≥ 4 that is not a concept scans the index
   vocabulary for strict extensions (`v.starts_with(term)` and `v.len() >= term.len() + 1`),
   skipping concept tokens and terms already present, adding at most 10 completion terms at
   weight `0.35`.
3. The query vector norm is the L2 norm of all term weights. For every term with postings,
   `acc[doc] += query_weight × posting_weight`.
4. Title boosts use only the original lexical query terms (no concepts, no prefix
   completions), joined by spaces into `phrase` and compared to the note's normalized stemmed
   title `title_low`:
   - `title_low == phrase` → `+0.55`;
   - `title_low` contains `phrase` on space-delimited word boundaries → `+0.30`;
   - otherwise `+0.06 × min(3, number of lexical query terms appearing as whole tokens in the
     title)`.
5. `cs = acc[doc] / qnorm + bonus`; the best `cs` over touched documents becomes the
   normalizer. Hits are kept when `cs / best > 0.04` (strict), assigned score `cs / best`,
   sorted descending by score and ascending by `note_ix`, then limited. The top hit is `1.0`.
   There is no boolean AND requirement: every query term contributes positively, so notes
   covering more terms rank higher.

### Previews and snippets

At build time `make_preview(content, title)` skips YAML frontmatter when the note starts with
`---` and a closing `\n---` line exists, then walks the body into ASCII-ish text capped at
**400 bytes**:

- whitespace and `-` collapse to single spaces; markdown markers ``# * _ ` > ~ [ ] ! | \`` are
  dropped; other printable ASCII is kept; non-ASCII Latin letters are folded (lowercased) and
  any other non-ASCII scalar becomes a space; leading/trailing spaces are trimmed.
- If the resulting preview is empty, the title is cleaned the same way and capped at 160 bytes.

At search time, snippet needles are the raw folded query words, lexical stems, concepts and
all folded sibling words of the query's concepts (deduplicated, capped at 64). `make_snippet`
returns the preview unchanged when it is ≤ 160 bytes; otherwise it starts 40 bytes before the
earliest case-folded needle occurrence (or at 0 if none/too early), takes up to 160 bytes and
adds `...` on truncated sides (maximum 166 bytes including ellipses). The returned slice is
always ASCII-safe.

## Limits and constants

All constants are private to the module (`search.blood`):

| Constant | Value | Meaning |
|---|---:|---|
| synonym groups | 60 | Built-in FR/EN concept groups (`SYN_GROUPS`, 169 stopword hashes) |
| `CONCEPT_DOC_WEIGHT` | 0.6 | Concept-token multiplier when indexing |
| `CONCEPT_QUERY_WEIGHT` | 0.7 | Concept-token query weight |
| `PREFIX_WEIGHT` | 0.35 | Weight of vocabulary prefix completions |
| `PREFIX_MIN_LEN` | 4 | Minimum lexical term length for prefix completion |
| `PREFIX_MAX_TERMS` | 10 | Maximum completion terms added per query |
| `PREVIEW_MAX` | 400 | Bytes of ASCII-ish preview stored per note |
| `SNIPPET_MAX` | 160 | Snippet core length in bytes |
| `SNIPPET_BEFORE` | 40 | Bytes kept before the earliest needle |
| `SNIPPET_NEEDLES` | 64 | Maximum snippet needles considered |
| `MATCHED_MAX` | 10 | Maximum comma-separated terms in `SemHit.matched` |
| `SCORE_THRESHOLD` | 0.04 | Hits must score strictly above this after normalization |
| title weights | 3.0 / 1.2 / 1.0 | title / path / content base weights |
| title boosts | +0.55 / +0.30 / +0.06×3 | exact phrase / phrase substring / per lexical title token |

## Tests

`search/search_tests.blood` has 14 tests (`namespace search_tests`):

- accent/stopword/punctuation/case folding and token dedup; `Cœur`, `sécurité`, numbers;
- stemmer consistency across French and English inflections (`sauvegarder`, `recherche`,
  `backup`, `running`, `rapidement`, `chevaux`, `journaux`, digits);
- `expand_query` concept tokens, dedup and `synonym_group_count() == 60`;
- French query → English note and English query → French note via concepts;
- synonym pairs `backup`/`sauvegarde`, `vault`/`coffre`, `search`/`recherche`, `link`/`lien`;
- title and title-phrase ranking;
- multi-word queries ranking notes that cover more terms higher;
- prefix completion (`sauveg`, `synchron`) and too-short prefix producing no hits;
- empty index, empty/whitespace/stopword/punctuation-only queries;
- `limit`, ascending `note_ix` tie-breaks, descending normalized scores in `(0.04, 1.0]`,
  non-empty `matched`/`snippet`;
- snippet windowing (≤ 170 bytes), match highlighting, title fallback on empty content;
- path terms and numbers searchable;
- deterministic repeated builds/searches;
- synthetic 300-note corpus ranking by topic and rejecting `xylophone`.

```sh
make check       # blood check search
make test        # blood test search --release (14 tests)
make test-debug  # blood test search (debug engine)
make lint        # blood lint search (0 findings)
make bench       # blood run bench.main --release (2,400-note benchmark)
make clean       # remove .blood caches, target/ and repo state
```

## Benchmark

`bench/bench.blood` (run via `bench.main`) builds a deterministic synthetic corpus of **2,400 notes** across 12
topics (`sauvegarde`, `voiture`, `recherche`, `cuisine`, `voyage`, `projet`, `code`, `reseau`,
`image`, `securite`, `reunion`, `sante`): **1,730,670 bytes** of titles + paths + content
(~721 bytes/note, 1.65 MiB). Each note repeats its topic's FR/EN vocabulary four times with
filler words. It times 3 full `build_index` runs and 200 `search(..., 10)` calls per query
after one warm-up, using `std.perf.now_ns()`.

Measured on macOS 27.2 (Darwin arm64), Apple M5, Blood 0.0.19, release build (`make bench`),
median of three process runs:

| Operation | Result |
|---|---:|
| Index build (2,400 notes, 1.73 MB) | **31.7 ms average**, **31.0 ms best** (range across four process runs: 31.3–39.1 ms average, 29.9–31.2 ms best) |
| `search("voiture rapide", 10)` — 10 hits | 33.9 µs avg (32.3 µs best) |
| `search("backup strategy", 10)` — 10 hits | 25.5 µs avg (24.2 µs best) |
| `search("sauvegarde chiffrement", 10)` — 10 hits | 45.5 µs avg (44.0 µs best) |
| `search("recherche", 10)` — 10 hits | 19.2 µs avg (18.2 µs best) |
| `search("project roadmap", 10)` — 10 hits | 33.5 µs avg (32.8 µs best) |
| `search("sauveg", 10)` — prefix completion, 10 hits | 14.1 µs avg (13.5 µs best) |
| `search("xylophone", 10)` — no hit | 1.7 µs avg (1.6 µs best) |
| `search("the of and", 10)` — stopword-only | 0.09 µs avg (0.08 µs best) |
| Process RSS after build | ≈ 39.1–39.6 MB decimal / 37.3–37.7 MiB (`rss_bytes` / `peak_rss_bytes`, includes runtime and the input corpus kept in memory by the benchmark) |

Representative run output:

```text
corpus notes=2400 bytes=1730670 topics=12 build_runs=3 search_iters=200 synonym_groups=60 expanded_terms=4
build docs=2400 avg_ms=31.32 best_ms=30.98 rss_bytes=39141376 peak_rss_bytes=39141376
search query="voiture rapide" hits=10 top=1 top_score=1.000 avg_us=33.94 best_us=32.46 sink=2000
search query="backup strategy" hits=10 top=0 top_score=1.000 avg_us=25.45 best_us=23.79 sink=2000
search query="sauvegarde chiffrement" hits=10 top=0 top_score=1.000 avg_us=45.49 best_us=43.46 sink=2000
search query="recherche" hits=10 top=2 top_score=1.000 avg_us=19.02 best_us=18.04 sink=2000
search query="project roadmap" hits=10 top=5 top_score=1.000 avg_us=33.24 best_us=32.58 sink=2000
search query="sauveg" hits=10 top=0 top_score=1.000 avg_us=14.00 best_us=13.21 sink=2000
search query="xylophone" hits=0 top=-1 top_score=- avg_us=1.82 best_us=1.54 sink=0
search query="the of and" hits=0 top=-1 top_score=- avg_us=0.09 best_us=0.08 sink=0
```

The synthetic corpus is uniform and repetitive, so treat these as ballpark figures for
in-memory Blood code, not a real-vault benchmark: real notes have larger vocabularies, more
unique stems and longer postings/fewer shared terms, which increases posting counts and lowers
cache locality. Prefix-heavy queries scan the full vocabulary and are the slowest case
(observed for `sauvegarde chiffrement` with many matching vocabulary terms); a no-hit query
with an unseen token is near free.

## Caveats

- **Lexical only, fixed synonym table.** "Semantic" means stemmed term matching plus the 60
  compiled FR/EN concept groups. There are no embeddings, no trained model, no typo tolerance
  beyond exact prefixes, no word-sense disambiguation and no synonym discovery. Words outside
  the table only match by exact stem or prefix.
- **French/English bias.** Folding covers Latin-1/Latin Extended-A accents and ligatures;
  other scripts (CJK, Cyrillic, Greek, Arabic, emoji, ...) act as separators, so such notes
  are effectively unsearchable. Stopwords are a fixed 169-word FR/EN list.
- **No boolean/phrase/field queries.** All query terms are positively weighted (OR-like
  cosine); quotes, `-term`, `OR`, and field filters are not parsed. Phrase matching only
  influences the title boost; content phrase order is not enforced.
- **Relative scores.** Scores are normalized per query (best = 1.0) and only hits strictly
  above `0.04` are returned, so a query with weak matches still returns a 1.0 top hit and scores
  are not comparable across queries or to other search engines.
- **Bounded previews, not full text.** Only a 400-byte ASCII-folded preview per note is kept
  for snippets (plus the title). Snippets are capped at ~166 bytes, are not valid markdown,
  lose case on non-ASCII letters, drop markdown markers, and are picked by the earliest needle
  in the preview window, not by the best-scoring term. Full `content` is not stored in
  `SemIndex`; callers must keep their own note bodies if they need them.
- **No incremental updates or persistence.** `build_index` is a full rebuild; there are no
  add/remove/update/replace, save/load, tombstone or serialization APIs. The index is an
  ordinary in-memory Blood value owned by the caller (moving it into `search` is not needed:
  parameters borrow by default).
- **Determinism relies on insertion order.** Vocabulary, postings, tie-breaking and prefix
  completion depend on input order, map insertion order and document order; results are
  deterministic for the same inputs on the same compiler, but not a stable cross-version
  ranking contract. Equal scores and equal `note_ix` values compare `.Equal`.
- **Single-threaded, whole-corpus in memory.** No concurrency, sharding, streaming or disk
  storage; all postings are held in `Vec`s and the full `SemIndex` is built on one thread.
- **Benchmark is synthetic.** See the benchmark notes above; numbers come from a small helper
  with a repetitive 12-topic corpus, not production vaults.

## License

MIT. See `LICENSE`.
