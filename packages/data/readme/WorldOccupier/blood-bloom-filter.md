# bloom

A fixed-size Bloom filter for Blood. It accepts strings and byte slices and stores only a packed bit set. It uses the Blood standard library and has no external dependencies.

```blood
namespace demo

pub fn main() -> u8 {
    let seen = bloom.Filter.new(10_000, 7) catch {
        bloom.InvalidConfig.BitCount | bloom.InvalidConfig.ProbeCount => return 1
    }
    assert !seen.might_contain("pear")
    seen.insert("pear")
    assert seen.might_contain("pear")
    0
}
```

A `false` result means the key is definitely absent. A `true` result means all its bits are set, possibly by other keys. Check an exact store before acting on a positive if mistakes matter. Repeated inserts have no effect. Inserted keys stay present for the life of the filter.

## Choosing a size

`Filter.new(bit_count, probes)` takes a bit budget and the number of bit positions to check per key. Start with **10 bits per expected distinct key and 7 probes** for roughly 1% false positives at the planned load. The example budgets 10,000 bits for 1,000 keys, or 1,256 bytes of 64-bit words. More distinct keys increase the false-positive rate. The filter never resizes.

- `bit_count` must be 1 through `std.BitSet.MAX_BITS` (1,073,741,824 in Blood 0.0.21).
- `probes` must be 1 through 64 and cannot exceed `bit_count`.

Invalid values raise `bloom.InvalidConfig` with variant `.BitCount` or `.ProbeCount`. In a function that propagates this failure, use `let seen = bloom.Filter.new(10_000, 7)?`.

Each operation hashes the key once with XXH64 and uses the result to seed a repeatable SplitMix64 sequence. Lookups stop at the first unset bit.

## Local use

With `blood-bloom-filter/` and `demo/` side by side, put this in their parent's `workspace.blood`.

```blood
Workspace { members: ["blood-bloom-filter", "demo"] }
```

Save the example as `demo/main.blood` and use this `demo/package.blood`.

```blood
Package { name: "demo", deps: [Dep { name: "bloom" }] }
```

Run `blood run demo.main` from the workspace root. Success is silent. To test the library on its own, run `blood test`, `blood check`, and `blood lint` in this repository. Tested with Blood 0.0.21.

## License

[MIT License](LICENSE)
