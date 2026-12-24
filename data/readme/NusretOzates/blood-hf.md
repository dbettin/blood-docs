# blood-hf

Hugging Face Hub REST API, Datasets Server, and Parquet shard inspection client for Blood (`namespace hf`).

All I/O is capability-injected: callers explicitly wire `http.Client`, `std.sys.Clock`, and (optionally) `std.sys.Env` via Blood's `provide { ... }` layers — making offline tests with `http.Client.Stub`, `std.sys.Clock.Test`, and `std.sys.Env.Test` 100% deterministic.

## Install

```bash
blood pkg add github:NusretOzates/blood-hf@v0.2.0 --name hf --caps Clock,Env,Fs,Net,Process,Random,Scheduler
```

## Usage

```blood
// Read HF_TOKEN / HUGGING_FACE_HUB_TOKEN and optional HF_ENDPOINT from environment
let cfg = hf.ClientConfig.from_env()

provide { hf.Hub.Live(cfg) } {
    // 1. Pin a dataset branch/tag to its exact Git commit SHA
    let sha = hf.Hub.resolve_revision("openai/gsm8k", "main")?

    // 2. Discover dataset configs and splits on datasets-server.huggingface.co
    let splits = hf.Hub.list_splits("openai/gsm8k")?

    // 3. Paginate dataset rows (auto-discovers config if omitted)
    let rows = hf.Hub.fetch_rows(
        hf.DatasetQuery { repo_id: "openai/gsm8k", split: "test", revision: sha },
        50,
    )?

    // 4. Browse repository files, download raw blobs, or inspect Parquet metadata directly
    let files = hf.Hub.list_files("openai/gsm8k", sha, "main")?
    let summary = hf.Hub.inspect_parquet("openai/gsm8k", sha, "main/test-00000-of-00001.parquet")?
    let raw = hf.Hub.download_file("openai/gsm8k", sha, "main/test-00000-of-00001.parquet")?
    let stats = hf.parquet_column_stats(raw.view_of(), "question")?
}
```

## Features

- **Hub API:** `resolve_revision`, `dataset_info`, `list_files` (`/api/datasets/.../tree/...`), `download_file` (`/datasets/.../resolve/...`), and `inspect_parquet`.
- **Pure-Blood Parquet inspection (`parquet`):** `inspect_parquet_bytes` (zero-page-decode Thrift footer schema, row count, row groups) and `parquet_column_stats` (exact count, nulls, min/max across `INT32`, `INT64`, `DOUBLE`, `BYTE_ARRAY`).
- **Datasets Server API:** `list_splits` (`/splits`), `fetch_rows_page` (`/rows`), and auto-paginating `fetch_rows` with config auto-discovery.
- **Jittered retries (`schedule`):** zero-allocation `schedule.retry_with` with Equal jitter, configurable delay cap, deterministic PRNG seed, and `Retry-After` hints on HTTP `429`, `502`, `503`, `504`, and retryable transport errors.
- **Typed errors:** `HfError` distinguishes `InvalidRepoId`, `Unauthorized` (401), `Forbidden` (403), `NotFound` (404), `RateLimited` (429), `HttpStatus`, `Network`, and `InvalidResponse`.
- **Auth & mirrors:** `ClientConfig.from_env()` supports `HF_TOKEN`, `HUGGING_FACE_HUB_TOKEN`, and `HF_ENDPOINT`.

## Development

```bash
blood pkg fetch
blood check
blood lint src/
blood test
```
