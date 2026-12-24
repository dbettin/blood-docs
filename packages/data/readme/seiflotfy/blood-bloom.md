# blood-bloom

A Bloom filter for [Blood](https://github.com/anomalyco/blood), ported from the Go library [bits-and-blooms/bloom](https://github.com/bits-and-blooms/bloom) by Will Fitzgerald, Daniel Lemire and [its other contributors](https://github.com/bits-and-blooms/bloom/graphs/contributors).

A Bloom filter remembers which keys it has seen in very little memory. It never misses a key you added, but it sometimes reports one you didn't.

## Try it

1. Make a project: `blood new app && cd app`
2. Add the package: `blood pkg add github:seiflotfy/blood-bloom@v0.2.0 --name bloom`
3. Replace `main.blood` with this:

   ```blood
   namespace app

   pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
       // Room for 1,000 keys, with about 1% false positives.
       let seen = bloom.BloomFilter.new_with_estimates(1000, 0.01)
       seen.add("ada")
       std.sys.Stdio.write_out("ada: ${seen.test("ada")}, bo: ${seen.test("bo")}\n")?
   }
   ```

4. Run it: `blood run app.main`

You should see:

```text
ada: true, bo: false
```

## Common calls

| To | Call |
|---|---|
| Add a key | `seen.add("ada")` |
| Check a key | `seen.test("ada")` |
| Check and add in one step | `seen.test_and_add("ada")` |
| Add every key from another filter | `seen.merge(other)?` |
| Save and load | `seen.marshal_binary()`, `seen.unmarshal_binary(bytes)?` |

`merge` needs two filters made with the same sizes. For the full list, run `blood map --docs 'bloom.*'`.

## Speed next to Go

Blood was faster in all three benchmarks both versions share.

| Benchmark | Blood | Go |
|---|---|---|
| `test_and_add`, 100-byte key | 35 ns | 135 ns |
| `test`, then `add`, 100-byte key | 48 ns | 103 ns |
| Measure the false positive rate at four settings | 14 ms | 30 ms |

These are the best of three runs on an Apple M4 with Blood 0.0.19 and Go 1.26.5.

For your own numbers, run `blood bench` in a checkout of this repo.

## Coming from Go

Names are Go's in snake case, so `TestAndAdd` is `test_and_add`. A filter sets the same bits as in Go. The binary and JSON formats match too, so Go can read what Blood writes and the other way round.

Write these differently:

- One call per line. `add` returns nothing, so it doesn't chain.
- `==` and `.clone()` replace `Equal` and `Copy`.
- `add` and `test` take a `str` or bytes, so there is no `AddString` or `TestString`.
- `marshal_binary` replaces `GobEncode`, which returns the same bytes.
- Reading and writing use bytes in memory, not streams.
- To tell errors apart, compare `e.kind` with a variant such as `.DifferentM`. `"$e"` is Go's message, word for word, except for `.BadJson`, where it is Blood's own.

JSON has to be valid UTF-8. Go accepts bad bytes and replaces them.

To use another byte order or base64 alphabet, pass a `bitset.Format` to the functions ending in `_with`. It comes from [blood-bitset](https://github.com/seiflotfy/blood-bitset), which holds the filter's bits.

## Upgrading from v0.1

Only code that handles errors has to change. Every function that fails now fails with `bloom.Error`, so compare its `kind`:

```blood
if (try seen.merge(other)) is .Err(e) && e.kind == .DifferentM { return "$e" }
```

| Call | In v0.1 | Now `e.kind` is |
|---|---|---|
| `merge` | `.M`, `.K` | `.DifferentM`, `.DifferentK` |
| `read_from`, `unmarshal_binary` | `.UnexpectedEnd` | `.UnexpectedEnd`, or `.EndOfInput` if the input is empty or stops after exactly 8 bytes |
| `read_from`, `unmarshal_binary` | `.LengthOutOfRange` | `.LengthOutOfRange` |
| `unmarshal_json` | `std.json.Bad` | `.MissingBitset`, `.ZeroM` or `.BadJson` |

`std.json.decode` still fails with `std.json.Bad`. Saved filters load as before.

## Credit and license

The design, the algorithms, the file formats and many of the tests and benchmarks come from bits-and-blooms/bloom, at commit `3649586`. Its murmur3 hash derives from [Sébastien Paolacci's library](https://github.com/spaolacci/murmur3). Neither project has a part in this port, so report problems with it here.

Both are BSD licensed. Their licenses are in [LICENSE-go-bloom](LICENSE-go-bloom).
