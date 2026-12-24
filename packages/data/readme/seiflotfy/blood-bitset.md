# blood-bitset

A growable bitset for [Blood](https://github.com/anomalyco/blood), ported from the Go library [bits-and-blooms/bitset](https://github.com/bits-and-blooms/bitset) by Will Fitzgerald, Daniel Lemire and [its other contributors](https://github.com/bits-and-blooms/bitset/graphs/contributors).

## Try it

1. Make a project: `blood new app && cd app`
2. Add the package: `blood pkg add github:seiflotfy/blood-bitset@v0.1.1 --name bitset`
3. Replace `main.blood` with this:

   ```blood
   namespace app

   pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
       let bits = bitset.BitSet.new(0)
       bits.set(3)
       bits.set_range(10, 13)
       std.sys.Stdio.write_out("$bits has ${bits.count()} bits set\n")?
   }
   ```

4. Run it: `blood run app.main`

You should see:

```text
{3,10,11,12} has 4 bits set
```

The set started with no room and grew to fit bit 12.

## Common calls

| To | Call |
|---|---|
| Change or read a bit | `bits.set(7)`, `bits.clear(7)`, `bits.test(7)` |
| Count the set bits | `bits.count()` |
| Visit each set bit | `bits.each_set { i => out.push(i) }` |
| Combine two sets | `a.union(b)`, `a.intersection(b)`, `a.difference(b)` |
| Save and load | `bits.marshal_binary()`, `bits.unmarshal_binary(bytes)?` |

For the full list, run `blood map --docs 'bitset.*'`.

## Speed next to Go

Blood was faster in 113 of the 136 benchmarks both versions share, within 5% in 12 and slower in 11. The slower ones include `rank` on low indexes.

| Benchmark | Blood | Go |
|---|---|---|
| Count 100,000 bits | 159 ns | 298 ns |
| Count a union of 65,536 bits | 130 ns | 331 ns |
| Flip 100,000 bits | 171 ns | 457 ns |
| Walk 1 million set bits, 100 apart | 1.9 ms | 2.6 ms |
| `rank(50)` | 1.1 ns | 0.9 ns |

These are the best of three runs on an Apple M4 with Blood 0.0.19 and Go 1.26.5. Some of Go's benchmarks, `rank` among them, ignore their results, so the compiler can skip part of the work. Those were timed with copies that use the results. As written, Go wins 15 instead of 11.

For your own numbers, run `blood bench` in a checkout of this repo.

## Coming from Go

Names are Go's in snake case, so `NextSet` is `next_set`. The binary and JSON formats match, so Go can read what Blood writes and the other way round.

Write these differently:

- One call per line. Setters return nothing, so they don't chain.
- `==`, `.clone()`, `copy_to` and `"$bits"` replace `Equal`, `Clone`, `Copy` and `String`.
- `words` replaces `Bytes`.
- A `Format` passed to the functions ending in `_with` replaces `LittleEndian()` and `Base64StdEncoding()`.
- Reading and writing use bytes in memory, not streams.
- To tell read errors apart, match on `ReadError`. `"$e"` is Go's message, word for word.

Expect different results here:

- `BitSet.new` traps when the size can't be allocated, like Go's `MustNew`. Go's `New` returns an empty set.
- `from_with_length` and `deposit_to` clear bits past the length. Go keeps them.
- `unmarshal_json` keeps the old contents when it fails. Go empties the set if the data inside the JSON string is cut short.
- `unmarshal_json` fails with Blood's own `std.json.Bad`, so those messages aren't Go's.
- `dump_as_bits` on an empty set is always an empty string. Go returns `.` if the set was never allocated.

## Credit and license

The design, the algorithms, the file formats and most of the tests and benchmarks come from bits-and-blooms/bitset, at commit `ec8b6c0`. That project has no part in this port, so report problems with it here.

The Go library is BSD licensed. Its license is in [LICENSE-go-bitset](LICENSE-go-bitset).
