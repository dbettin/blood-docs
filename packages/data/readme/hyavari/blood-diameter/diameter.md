<p align="center"><img src="docs/logo.svg" alt="blood-diameter logo: a blood drop holding a circle and its diameter" width="140"></p>

# blood-diameter

A Diameter (RFC 6733) message decoder, encoder and builder, written in [Blood](https://blood-lang.org/).

**Status: pre-alpha.** Blood is pre-alpha and has no backward compatibility before 1.0. This library is built and tested against Blood 0.0.25 only. It handles messages, not connections: there is no peer state machine, transport or routing.

- Reads a message into a flat list of AVPs without copying values.
- Writes a decoded message back out, byte for byte when the input was canonical (zero padding, consistent lengths), or builds a message from scratch.
- Keeps AVPs the dictionary does not know instead of failing, and refuses malformed input without crashing or stalling.
- Looks AVPs up by code or by dictionary name, with typed readers for numbers, strings and addresses.
- Compared with the Node `diameter` library and Go's `go-diameter` on the same messages (see [Benchmarks](#benchmarks)).

## Example

```blood
// An S6a request: build it, send the bytes, then read it on the other side.
let req = diameter.Builder.new(diameter.CMD_UPDATE_LOCATION, diameter.APP_S6A,
                               diameter.MSG_REQUEST | diameter.MSG_PROXIABLE, 10, 20)
req.text(diameter.AVP_SESSION_ID, 0, true, "mme01.epc.example.org;100;7")
req.text(diameter.AVP_ORIGIN_HOST, 0, true, "mme01.epc.example.org")
req.text(diameter.AVP_USER_NAME, 0, true, "302220123456789")
let wire = req.finish()?                       // Vec<u8>; fails { diameter.Error } above 16 MiB

let msg = diameter.Message.new()
diameter.decode(wire, mut msg)?                // fails { diameter.Error } on malformed input
let imsi = msg.find_name("User-Name")          // Option<u64>: index into msg.avps
let text = msg.avps[imsi.unwrap_or(0)].as_str(wire)   // Option<str>

// Groups: find the group, then look inside it.
let sub = msg.find_name("Subscription-Data").unwrap_or(0)
let profile = msg.find_child_name(sub, "APN-Configuration-Profile")

// Write the decoded message back out.
let out = std.bytes.Bytes.new()
diameter.encode(wire, msg, mut out)?
```

A runnable one is in [`diameter-example`](diameter-example/main.blood) (`blood run diameter_example.main`). A full S6a request and answer is in [`diameter/api_tests.blood`](diameter/api_tests.blood) (`an S6a update-location request is read and answered`).

## API

| | |
|---|---|
| `decode(buf, mut msg)` | Parse a message into `msg`, reusing its storage. Fails with `Truncated`, `BadVersion`, `BadLength`, `BadAvp` or `TooDeep`. After a failure `msg` is partly filled and must not be read. |
| `encode(buf, msg, mut out)` | Append the message to `out`. `buf` is the buffer it was decoded from. Fails with `TooLong` if it would not fit a 24-bit length, and then cuts `out` back to what it held before. |
| `Message.find` / `find_all` / `find_name` | Top-level AVPs by (code, vendor) or dictionary name. |
| `Message.children` / `find_child` / `find_child_name` | The direct children of a Grouped AVP. Only groups the dictionary knows are opened; an unknown AVP is one opaque AVP. |
| `Avp.as_u32` / `as_i32` / `as_u64` / `as_i64` / `as_str` / `as_bytes` / `as_address` | Typed readers. They check the data length, not the dictionary type. They return `None` for a wrong size or invalid UTF-8 (`as_bytes` always returns a view). |
| `Address.to_str` | Dotted IPv4, eight-group IPv6, E.164 digits, otherwise hex. |
| `Message.unsupported_mandatory` | The first AVP the dictionary does not know that has the Mandatory bit set, so a node that does not support it can answer a request with `DIAMETER_AVP_UNSUPPORTED` (RFC 6733 sections 4.1 and 7.1.5; relay and redirect agents are exempt). |
| `avp_key(name)` / `avp_name(vendor, code)` | Name and (vendor, code) lookups; 2,611 AVPs from the public [`diameter-dictionary`](https://www.npmjs.com/package/diameter-dictionary) 1.0.3. |
| `Builder` | `new`, `text`, `u32`, `u64`, `bytes`, `ipv4`, `begin_group`, `end_group`, `finish`. Lengths and padding are filled in; `finish` fails with `TooLong` when the message is 16 MiB or more or the command code does not fit 24 bits. |
| Constants | Common AVP codes, commands, applications (Base, Credit-Control, Gx, S6a), the 3GPP vendor id and header flags. |

An `Avp` records where its data sits in the buffer you decoded from, so keep that buffer alive while you read.

## Install

Blood has no package registry; add it from GitHub. The latest tag is `v0.2.0`:

```sh
blood pkg add github:hyavari/blood-diameter@v0.2.0 --path diameter
```

The library needs no host access (`caps: []`). It is also a workspace member, so it can sit next to your own packages:

```
Workspace { members: ["diameter", "app"] }      // app: Dep { name: "diameter", caps: [] }
```

**The C library.** To use the decoder from C, C++, Node or another language, build the shared library from a clone of the repository (see [C library](#c-library)):

```sh
git clone --branch v0.2.0 https://github.com/hyavari/blood-diameter && cd blood-diameter
blood build diameter_c --emit cdylib --emit-header diameter.h -o libdiameter.dylib   # libdiameter.so on Linux
```

A Blood program that depends on the `diameter_c` package itself has to be given permission for the native functions it exports, or `blood pkg add` refuses it and prints the flags:

```sh
blood pkg add github:hyavari/blood-diameter@v0.2.0 --path diameter-c --name diameter_c \
  --allow-ffi --allow-callback diam_avp_key --allow-callback diam_avp_name --allow-callback diam_decode \
  --allow-callback diam_decode_batch --allow-callback diam_encode --allow-callback diam_noop
```

The workspace route is exercised by `diameter-example` in this repository. The `github:` routes were checked against the `v0.2.0` tag in a new package: both `blood pkg add` commands above fetched their package and `blood check` passed. An earlier check with the `v0.1.0` tag built a message, decoded it and read a field back; I have not run that program again against `v0.2.0`.

## Benchmarks

Three programs decode and encode the same messages: this library, the Node `diameter` package 0.10.2 (the latest release, from 2020) and Go's `go-diameter` 4.6.0. The charts and tables below come from one run of `sh bench/run.sh` on an Apple M2 with one benchmark thread, and the full tables are in [`bench/results/RESULTS.md`](bench/results/RESULTS.md). Times are nanoseconds per message, the median of 5 runs of 2 s after a warm-up; lower is faster.

**What is measured.** The messages are synthetic and seeded: 2,000 each of CER, DWR, S6a ULR, S6a ULA (3 APN configurations) and Gx CCR, 200 ULA with 30 APNs, and 20 messages of 64 KB made of AVPs that no dictionary knows (10,220 in all). Decode times a program turning wire bytes into its own message structure. Encode decodes once and then writes the messages out repeatedly. Only these two steps are timed; nothing touches a network.

**How the libraries are checked.** A benchmark of three libraries is only worth something if they read the same thing, so `run.sh` stops unless all three produce the same *fingerprint* for every message. It is an FNV-1a hash over the header ids and, for each AVP in document order, its vendor and code, the value of an Unsigned32, the length and bytes of a string or octet value, and markers around groups. Three details are not identical across libraries, and they are disclosed here:

- Node drops the code of an AVP its dictionary does not know, so every unknown AVP contributes a single marker in all three.
- go-diameter's dictionary types some AVPs differently from the public dictionary the other two use. For Go, the values of Auth-Application-Id (258), Acct-Application-Id (259), Result-Code (268), Authorization-Lifetime (291), Experimental-Result-Code (298) and Inband-Security-Id (299) and the bytes of Framed-IP-Address (8) are left out; Service-Selection (493), which Go does not know, is read as a string; and Redirect-Host (292), a URI type in Go, is read as a string. The list is in `bench/go/main.go`; the test messages use only some of these AVPs.
- An Unsigned32 that the public dictionary gives enum names (125 AVPs) is turned back into its number for Node. Strings are assumed to be valid UTF-8, which the ASCII test messages are.
- The test messages avoid other AVPs where the three dictionaries might disagree, but I have not compared the dictionaries for every AVP.

### Decode

![Decode time per message for Node, Go and Blood](docs/decode.svg)

`Blood` reads the structure and leaves values in the buffer. `Blood + copy` also copies each string and octet value out, as the other two libraries do; compare them with that column. go-diameter decodes Grouped AVPs inside `ReadMessage`, so its column is the whole decode. Blood reuses one message object for the whole run, while Node and Go allocate per message.

| Messages | Node | Go | Blood | Blood + copy | Node / Blood + copy | Go / Blood + copy |
|---|---|---|---|---|---|---|
| CER (244 B) | 1,643 | 1,004 | 63 | 117 | 14.0x | 8.6x |
| DWR (112 B) | 408 | 294 | 13 | 54 | 7.5x | 5.4x |
| S6a ULR (307 B) | 2,011 | 971 | 50 | 163 | 12.3x | 5.9x |
| S6a ULA, 3 APNs (956 B) | 10,687 | 5,762 | 299 | 467 | 22.9x | 12.3x |
| S6a ULA, 30 APNs (6.2 KB) | 79,487 | 45,117 | 2,152 | 2,825 | 28.1x | 16.0x |
| Gx CCR (359 B) | 2,556 | 1,474 | 83 | 175 | 14.5x | 8.4x |
| 64 KB of unknown AVPs | 115,948,267 | 929,740 | 14,114 | 15,661 | 7,094x | 59x |

`Blood + copy` is still less work than the others: it copies strings and octets and reads Unsigned32 values, but it does not turn Integer32, Unsigned64, Address, Time or enumerated values into typed objects, which Node and Go do, and Node also converts enumerated values to names. The 64 KB row is built to hit Node's weak spot: its dictionary lookup scans all 2,611 entries for every unknown AVP, and it throws and swallows an `Error` for each one. Read it as a worst case, not a typical result.

### Encode

![Encode time per message for Node, Go and Blood](docs/encode.svg)

| Messages | Node | Go | Blood | Node / Blood | Go / Blood |
|---|---|---|---|---|---|
| CER | 8,135 | 380 | 138 | 58.6x | 2.7x |
| DWR | 1,803 | 96 | 32 | 55.6x | 3.0x |
| S6a ULR | 6,515 | 377 | 107 | 60.4x | 3.5x |
| S6a ULA, 3 APNs | 32,074 | 4,127 | 527 | 60.8x | 7.8x |
| S6a ULA, 30 APNs | 218,670 | 34,058 | 3,806 | 57.4x | 8.9x |
| Gx CCR | 10,755 | 624 | 164 | 65.3x | 3.8x |
| 64 KB of unknown AVPs | cannot encode | 72,432 | 46,494 | n/a | 1.6x |

These are not like-for-like jobs. Blood and Go write back what they decoded, copying value bytes from the stored message, and both reproduce every input exactly. Node rebuilds each AVP from names and its dictionary, cannot write an AVP the dictionary does not know, and rewrites each AVP's flag byte, so none of its messages came back identical. Building a message from scratch (`Builder` against Node's `encodeMessage` on a hand-made message) is not benchmarked.

### Running it

```sh
sh bench/run.sh                    # about 10 minutes: 5 runs of 2 s per message set
QUICK=1 sh bench/run.sh            # about 5 minutes: 3 runs of 1 s, a shorter Node robustness run
```

It needs Blood 0.0.25, Node 20 or newer, Go (tested with 1.26), Python 3, `timeout` and `xargs`, and network access once to fetch the Node and Go libraries. It builds everything, regenerates the messages, checks the fingerprints, runs the timings and prints the tables; set `OUT` to write the results somewhere other than `bench/results`. Run-to-run noise is real: two full runs on this machine differed by up to about 25% on rows above 100 ns (the first one overlapped with other work), and by a few nanoseconds on the smallest rows, so treat differences under about 25% as noise.

What the numbers do not show: one machine, synthetic messages, a single thread (Go's garbage collector and V8's helper threads still use other cores), and nothing about your own traffic.

## C library

`diameter-c/` exports the decoder and encoder as a C library, so C, C++, Rust, Go or Python programs (and Node, through an FFI package; see [`node/`](node/README.md)) can use it. Build a shared library and its header:

```sh
blood build diameter_c --emit cdylib --emit-header diameter.h -o libdiameter.dylib   # libdiameter.so on Linux
```

Every function takes buffers the caller owns and returns a number; nothing is allocated for the caller to free.

| | |
|---|---|
| `diam_decode(msg, len, table, table_len)` | Decode one message into a table of 32-bit words. Returns the words written, or a negative error code. |
| `diam_decode_batch(buf, len, table, table_len)` | Decode many messages, each preceded by its length as 4 bytes, in one call. One message object is reused for the batch, and a bad message gets an error status and the batch goes on. |
| `diam_encode(buf, len, block, block_len, out, out_len)` | Write the message a table block describes. For a decoded block the result is the original bytes when they were canonical (zero padding, a Message Length that is a multiple of 4, nothing after the message); a last AVP sent without padding comes back padded, non-zero padding comes back as zeros and bytes after the message are dropped. To build a message, fill the block yourself (header words, one record per AVP) over a data buffer you filled; the library does lengths, padding and nesting. |
| `diam_avp_name(vendor, code, out, out_len)` / `diam_avp_key(name, len, out, out_len)` | Dictionary name for a (vendor, code), and the reverse. |
| `diam_noop(x)` | Does nothing, so you can time a call. |

The table holds, for each message, a block of 9 header words (status, offset and length of the message, command, application id, hop-by-hop id, end-to-end id, flags, AVP count) followed by 6 words per AVP (code, vendor, data offset, data length, index of the next AVP after it and its children, and flags with the type in the second byte). Offsets point into your input buffer, so no value is copied. `diam_encode` refuses a table that is not a valid block with -9 (the block of a message that did not decode, an AVP whose data lies outside the buffer, `end` values that do not nest, groups nested more than 16 deep, or a vendor without the Vendor flag), -6 when the message or its command code would not fit 24 bits, and -7 when `out` is too small. It counts the size of the output before it builds anything, and never reads outside the buffers it is given. The layout is written out at the top of [`diameter-c/c_api.blood`](diameter-c/c_api.blood), and [`bench/c/ctest.c`](bench/c/ctest.c) is a C program that uses it.

**Refused calls.** The generated header says what a trap does: the call returns 0 and the thread's trap record says why (`blood_last_trap_code()`, read on the same thread right after the call). `diam_decode` and `diam_encode` never return 0 on success, so a 0 from them is a trap. A `mut` argument (the table, `out`) must not overlap any other argument of the call (the call traps if it does, so decoding into the input buffer or encoding in place is refused), and a null pointer with a length other than 0 also traps. The Node wrapper checks for this and throws; a C caller has to.

Time per message in nanoseconds, from a C program calling the shared library (median of 5 runs of 2 s, one thread). "Single" is one call per message, "batch" one call for the whole set. Both include writing the table. An empty call costs 4.7 ns on the Mac and 8 ns in the Linux VM.

| Messages | Node | Go | In Blood (no table) | C, single calls | C, one batch | C, Linux VM, single | C, Linux VM, batch |
|---|---|---|---|---|---|---|---|
| CER | 1,643 | 1,004 | 63 | 117 | 81 | 111 | 86 |
| DWR | 408 | 294 | 13 | 54 | 18 | 44 | 17 |
| S6a ULR | 2,011 | 971 | 50 | 106 | 66 | 91 | 65 |
| S6a ULA, 3 APNs | 10,687 | 5,762 | 299 | 443 | 386 | 434 | 393 |
| S6a ULA, 30 APNs | 79,487 | 45,117 | 2,152 | 3,141 | 2,760 | 2,890 | 2,844 |
| Gx CCR | 2,556 | 1,474 | 83 | 137 | 103 | 127 | 104 |
| 64 KB of unknown AVPs | 115,948,267 | 929,740 | 14,114 | 18,398 | 17,081 | 17,718 | 18,482 |

Encoding, in the same units: the message is rewritten from its table block, one call per message, copying the bytes into the caller's buffer.

| Messages | Node | Go | In Blood | C, Mac | C, Linux VM |
|---|---|---|---|---|---|
| CER | 8,135 | 380 | 138 | 195 | 168 |
| DWR | 1,803 | 96 | 32 | 84 | 66 |
| S6a ULR | 6,515 | 377 | 107 | 199 | 172 |
| S6a ULA, 3 APNs | 32,074 | 4,127 | 527 | 751 | 691 |
| S6a ULA, 30 APNs | 218,670 | 34,058 | 3,806 | 5,539 | 8,986 |
| Gx CCR | 10,755 | 624 | 164 | 276 | 228 |
| 64 KB of unknown AVPs | cannot encode | 72,432 | 46,494 | 51,535 | 61,253 |

What this shows and does not show:

- The boundary itself is cheap: a call costs under 10 ns. A single call per message costs about 40 to 150 ns more than decoding inside Blood on messages under 1 KB, and more on larger ones (3,141 against 2,152 ns for the 30-APN ULA), mostly because each call builds a fresh message object and writes the table; one batch call per set gets most of that back (DWR: 54 ns single, 18 ns batch). Encoding rebuilds a message object from the table on every call and copies the result out, so on the Mac it costs 11% to 163% more than encoding inside Blood (the smallest message pays the most).
- Reading a value is free for a C caller: it reads the bytes in place. The Node and Go columns build strings and objects as part of decoding, so a C program that needs every value as a separate allocated string would pay for that itself.
- Hostile input: `ctest fuzz` hands `diam_encode` 200,000 random edits of real blocks (wrong counts, offsets, lengths, `end` values, cut-off blocks, tiny output buffers) and `diam_decode` 200,000 random cuts and byte changes of real messages, for two corpora; on the Mac and in the Linux VM nothing crashed and every answer was a documented one. `ctest robust` decodes the 2,599 malformed messages one call at a time (791 accepted, 1,808 refused).
- A C program built on the library gives the same fingerprint as Node, Go and the Blood harness on every one of the 10,220 messages, and `diam_encode` gives back identical bytes for all of them (`sh bench/c/run.sh` checks both before timing).
- Tested on macOS (Apple silicon) and on Linux arm64: Ubuntu 26.04 in a 2-core virtual machine on the same Mac, with Blood 0.0.25's `linux-arm64` build. The 72 Blood tests, the C program and the Node wrapper all pass there. Linux x86-64 is not tested. The Linux columns are VM timings and are not comparable to the Node, Go and in-Blood columns, which were measured on the Mac.
- Not measured or tested: calls from several threads, and calls from a thread other than the one that loaded the library. The generated header says a thread that did not start in Blood registers itself (`blood_thread_enter`, with `blood_thread_leave` when it is done); neither the C program nor the Node wrapper does, and both ran on the thread that loaded the library.
- A batch buffer must be under 4 GiB, because the table holds 32-bit offsets (-8 otherwise).

## Bad input

2,599 seeded malformed messages (truncations, byte flips, lying lengths, nesting up to 2,000 levels, 30,000 to 60,000 tiny AVPs, empty input). Node was run one message per process with a 128 MB heap limit and a 20 s timeout, because a crash ends the process. Go and Blood decoded the whole set in one process.

| Library | Accepted | Refused | Crashed | Hung | Slowest message |
|---|---|---|---|---|---|
| Node `diameter` 0.10.2 | 1,044 | 1,494 | 60, all out of memory | 1 (over 20 s) | not measured |
| go-diameter 4.6.0 | 818 | 1,781 | 0 | 0 | 12.2 ms (inside `ReadMessage`) |
| Blood | 791 | 1,808 | 0 | 0 | 0.30 ms (inside `decode`) |

For Go and Blood, 0 crashed and 0 hung means one process got through all of them. The libraries differ in strictness, so the accepted and refused counts are not a score.

The Node failures come from an AVP whose length field is 0: the decoder advances by zero bytes and keeps adding AVPs until the heap is full, so one 964-byte message can stop a process. Whether such a message ends as an out-of-memory crash or as a hang depends on the heap limit and how fast the machine runs. Blood requires an AVP length of at least its header, nests at most 16 groups, checks that every child fits inside its parent, and requires a Grouped AVP's length to be a multiple of 4 (RFC 6733 section 4.2).

## Tests

- 83 tests: 82 in the libraries (23 of them for the C interface) and 1 in the example.
- For truncated input, every prefix of a sample message and every byte of it set to each of five values (0, 1, 7, 128, 255) must decode safely. A fuzz property (`blood test --fuzz`) draws random changes to the sample, and one more draws random byte strings. The latest fuzz run is in [`bench/results/fuzz.md`](bench/results/fuzz.md).
- A mutation check ([`bench/mutation_check.py`](bench/mutation_check.py)) breaks the decoder, encoder, builder, name lookup and C functions in 26 ways in a scratch copy, and every break fails at least one test ([`bench/results/mutation-check.md`](bench/results/mutation-check.md)).
- Two blind reviews of earlier versions found, among other things, a trap in the name lookup for an AVP with code 0, a missing check on Grouped AVP lengths, missing size checks on Time and Application-Id AVPs, and a partial output left behind when `encode` fails. Each is fixed and has a test.

## Real captures

107 Diameter messages from the public Wireshark and nDPI test captures (pinned commits, `sh bench/real/fetch.sh`) agree with Wireshark's `tshark` 4.6.0 on command, application and the hop-by-hop and end-to-end ids, and all re-encode to identical bytes. For 105 of them the AVP codes in order were compared too; the other 2 share a frame with another message, so only the header fields were compared. Details, and the one case that changed the design, are in [`bench/results/real-captures.md`](bench/results/real-captures.md). To repeat: `python3 bench/real/check_captures.py <diameter_bench binary> bench/real/captures/*`.

These are mostly dissector coverage captures. They include odd cases, but they are not production S6a or Gx traffic.

## Limits

- Validation is structural. There are no command rules (which AVPs a command must carry), no flag-bit checks and no check that an enumerated value is in range. A Message Length that is not a multiple of 4 is accepted, so a last AVP sent without padding still decodes.
- The dictionary is the public `diameter-dictionary` 1.0.3 (2,611 AVPs). Newer 3GPP AVPs are kept as unknown, with their bytes intact, and an unknown Grouped AVP is not opened. The dictionary types Result-Code, Experimental-Result-Code and Authorization-Lifetime as Integer32 where RFC 6733 says Unsigned32; the readers go by length, so both read correctly.
- Size checks (an Unsigned32 is 4 bytes, an Unsigned64 is 8, and so on) go by the dictionary's type for the AVP. If the dictionary types a vendor AVP wrongly, a valid message can be refused. Time and Application-Id sizes are checked for base-protocol AVPs only for that reason.
- A decoded message points into the buffer it came from, so it cannot outlive that buffer, and there is no way to edit a decoded message in place. To change one, build a new message.
- The Node wrapper is a spike (`node/`): it needs the native library built for your OS and CPU, is not published, and has no adapter for the `diameter` package's object shape.

## Layout

```
diameter/           the library: codec.blood, api.blood, dict_data.blood (generated), tests
diameter-bench/     the benchmark and check program (diameter_bench.main)
diameter-example/   a small program that builds, decodes and reads a message
diameter-c/         the C interface (diameter_c): exported decode and encode functions and their tests
node/               a spike that calls the C library from Node through koffi (not published)
bench/              corpus generators, Node and Go harnesses, run.sh, report.py, charts.py, mutation_check.py, results
docs/               the logo and the two charts (`python3 bench/charts.py` redraws them from bench/results)
bench/real/         the real-capture check
```

`diameter/dict_data.blood` comes from `bench/gen_dict.py`, which reads `bench/dict.txt` (dumped from the public dictionary by `bench/node/dump_dict.js`).

## License

MIT, see [LICENSE](LICENSE).
