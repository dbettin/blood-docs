# blood-bm25 (`bm25`)

Pure-[Blood](https://github.com/anomalyco/blood) (`caps: []`, zero FFI) **Okapi BM25** full-text search index backed by Roaring bitmap postings, positional phrase/slop matching, prefix and fuzzy queries, and Zstd-compressed portable segments.

Only depends on Blood's first-party `bitmap` (`caps: []`) package at runtime — zero storage, filesystem, or cache coupling.

## Features

- **Okapi BM25 ranking** — configurable `k1` and `b`, disjunctive OR and conjunctive AND modes, `+must` / `-must_not` boolean clauses, `top_k` truncation, deterministic tie-breaking, and O(query_terms * log df) single-document scoring via `Index.score_doc`.
- **Roaring bitmap postings** — fast candidate intersection, union, subtraction, and caller-supplied `exclude_docs: Option<bitmap.Roaring>` filtering powered by Blood's `bitmap.Roaring`.
- **Positional phrase & slop search** — exact adjacent (`"object storage"`) and bounded-gap slop (`"alpha beta gamma"~1`) phrase verification via linear two-pointer reachability, available in both query syntax and programmatic `Index.search_phrase`.
- **Prefix & fuzzy search** — `prefix*` / `Index.search_prefix` and bounded Levenshtein `term~1` / `term~2` / `Index.search_fuzzy` expansion across the vocabulary.
- **Zstd portable segment codec** — pure byte-buffer `encode_segment` / `decode_segment` (`DFTZ` + `std.compress.zstd` + `DFTS` v2 + Roaring Portable) with strict header, UTF-8, bounds, cardinality, and 64 MiB safety checks that never trap on corrupt inputs.
- **Pure Blood** — `caps: []`, no `unsafe`, no C/FFI dependencies.

## Installation

Add `bm25` to your Blood package (targets Blood `v0.0.22`):

```sh
blood pkg add --name bm25 github:adonm/blood-bm25@v0.1.0
```

Or add the dependency directly in `package.blood`:

```blood
deps: [Dep { name: "bm25", source: .Git { url: "https://github.com/adonm/blood-bm25.git", tag: "v0.1.0" } }]
```

## Usage

### Build an index and run BM25, phrase, prefix, fuzzy, and boolean queries

```blood
let idx = bm25.Index.new()
let _ = idx.add_doc(.Int(1), "PostgreSQL object storage with S3-FIFO caching for Parquet analytics")
let _ = idx.add_doc(.Int(2), "Fast spatial bounding boxes and R-Tree queries over GeoParquet buildings")
let _ = idx.add_doc(.Text("post-3"), "Unrelated recipes about sourdough bread baking in the morning")

let hits = idx.search("S3 FIFO caching parquet", bm25.SearchOptions.default())
let phrase = idx.search_phrase("object storage", 0u32, bm25.SearchOptions.default())
let pref = idx.search_prefix("geoparq", bm25.SearchOptions.default())
let fuzzy = idx.search_fuzzy("sourdogh", 1, bm25.SearchOptions.default())
let filtered = idx.search("+caching -geoparquet", bm25.SearchOptions.default())
```

### Conjunctive AND search, Roaring exclusions, and O(1) single-doc scoring

```blood
let excl = bitmap.Roaring.new()
let _ = excl.insert(0u32)

let opts = bm25.SearchOptions {
    conjunctive: true
    top_k: 10
    exclude_docs: .Some(move excl)
    ..bm25.SearchOptions.default()
}
let hits = idx.search("spatial geoparquet", opts)
let single = idx.score_doc(.Int(2), "spatial geoparquet", bm25.SearchOptions.default())
```

### Serialize and reload Zstd-compressed portable segments

```blood
let bytes = bm25.encode_segment(idx)
let reloaded = try {
    bm25.decode_segment(bytes.view_of())?
} catch {
    err => {
        std.sys.Stdio.eprintln(bm25.Error.message(err))
        return 1u8
    }
}
```

## Public API (`namespace bm25`)

| Symbol | Signature | Description |
|---|---|---|
| `Error` | `@derive(Eq, Show) pub enum Error { InvalidFormat(str), Truncated(str), LimitExceeded(str) }` | Typed segment decoding error |
| `Error.message` | `(e: Error) -> str` | Human-readable error description |
| `DocKey` | `@derive(Eq, Hash, Show) pub enum DocKey { Int(i64), Text(str) }` | External integer or string document key |
| `DocKey.to_display_str` | `(k: DocKey) -> str` | Plain display string for a `DocKey` |
| `Config` | `@derive(Copy, Eq, Show) pub struct Config { pub lowercase: bool = true, pub stem: bool = true, pub strip_stopwords: bool = true }` | Text analyzer configuration |
| `Config.default` | `() -> Config` | Default analyzer configuration |
| `SearchOptions` | `pub struct SearchOptions { pub k1: f64 = 1.2, pub b: f64 = 0.75, pub conjunctive: bool = false, pub top_k: u64 = 100, pub exclude_docs: Option<bitmap.Roaring> = .None }` | Per-query BM25 and filtering options |
| `SearchOptions.default` | `() -> SearchOptions` | Default BM25 search options |
| `Hit` | `pub struct Hit { pub doc_idx: u32, pub doc_key: DocKey, pub score: f64 }` | Ranked search result hit |
| `stem_english` | `(word: str) -> str` | Lightweight English suffix stemmer |
| `tokenize` | `(text: str, config: Config) -> Vec<str>` | Analyze text into normalized index terms |
| `Index.new` | `() -> Index` | Create an empty index with `Config.default()` |
| `Index.with_config` | `(config: Config) -> Index` | Create an empty index with custom `Config` |
| `Index.build` | `(doc_keys: [DocKey], doc_texts: [str], config: Config) -> Index` | Batch-build an index from parallel slices |
| `Index.add_doc` | `(mut idx: Index, key: DocKey, text: str) -> u32` | Append a document and return its internal `doc_idx` |
| `Index.search` | `(idx: Index, query: str, options: SearchOptions) -> Vec<Hit>` | BM25 search supporting phrases, `prefix*`, `fuzzy~k`, `+must`, `-must_not` |
| `Index.search_phrase` | `(idx: Index, phrase: str, slop: u32, options: SearchOptions) -> Vec<Hit>` | Ordered positional phrase search with max gap `slop` |
| `Index.search_prefix` | `(idx: Index, prefix: str, options: SearchOptions) -> Vec<Hit>` | Prefix search across indexed vocabulary terms |
| `Index.search_fuzzy` | `(idx: Index, term: str, max_distance: u64, options: SearchOptions) -> Vec<Hit>` | Bounded Levenshtein fuzzy search across vocabulary terms |
| `Index.score_doc` | `(idx: Index, doc_key: DocKey, query: str, options: SearchOptions) -> Option<f64>` | Score a single document key against `query` |
| `Index.len` / `is_empty` / `term_count` / `avg_doc_len` / `config` / `doc_freq` / `doc_key` / `doc_idx` | Accessors on `Index` | Inspect index metadata and vocabulary statistics |
| `encode_segment` / `Index.encode_segment` | `(idx: Index) -> Vec<u8>` | Encode an index to a Zstd-compressed `"DFTZ"`/`"DFTS"` v2 segment |
| `decode_segment` / `Index.decode_segment` | `(bytes: [u8]) -> Index fails { Error }` | Decode and validate a `"DFTZ"` segment (`DFTS` v1 or v2) |
| `MAX_SEGMENT_BYTES` | `pub const MAX_SEGMENT_BYTES: u64` | 64 MiB safety cap enforced by `decode_segment` |

## Development

```sh
blood pkg fetch
blood check --all-errors
blood lint bm25
blood test
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
