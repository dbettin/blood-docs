# huffman

Huffman codes and the bit writer that DEFLATE and lossless WebP share, for writing encoders. It is pure
Blood (`caps: []`), and [`flatpng`](../flatpng) and [`flatwebp`](../flatwebp) are built on it.

```sh
blood pkg add github:tachote/bloodshot@v0.1.0 --name huffman --path pkg/huffman
```

Count how often each symbol comes up, make a code and write with it:

```blood
let text = std.bytes.of_str("abracadabra")
let counts: Vec<u32> = Vec.filled(256, 0)
for b in text { counts[b.to_u64()] += 1 }

let code = huffman.code_of(huffman.lengths_of(counts, huffman.MAX_BITS))
let w = huffman.BitWriter.after([])
for b in text { w.put(code.bits[b.to_u64()].to_u64(), code.lengths[b.to_u64()].to_u64()) }
w.align()
// 3 bytes instead of 11.
let packed = move w.out
```

- `lengths_of(counts, limit)` gives the length of each symbol's code, none above `limit`. A symbol that
  never comes up gets 0, and one that is alone gets 1.
- `code_of(lengths)` gives the canonical code with those lengths. `bits` is already reversed, as both
  formats want it.
- `BitWriter.after(bytes)` goes on after `bytes`. `put(value, n)` appends up to 32 bits, lowest first, and
  `align()` fills the last byte with zeros.

There is no decoder. To read DEFLATE, use Blood's `std.compress`.
