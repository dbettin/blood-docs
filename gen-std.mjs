// Generates the standard library reference into gen/std/ from the compiler itself:
// `blood --json map --sig --docs 'std.*'` lists every public item with its signature
// and doc comment. One page per top-level area of std/ (std/path.blood, std/sys/...),
// one section per source file. Run from a Blood project (any package will do):
//   node gen-std.mjs [PROJECT_DIR]
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('.', import.meta.url).pathname
const project = process.argv[2] || '/home/user/workspace/scratch/probe'
const out = join(root, 'gen', 'std')

const raw = execFileSync('blood', ['--json', 'map', '--sig', '--docs', 'std.*', '--limit', '100000'], { cwd: project, maxBuffer: 1 << 28 })
const items = JSON.parse(raw).sigs.filter((x) => x.visibility === 'pub' && !/_tests\.blood$/.test(x.file))

// Runtime internals the compiler calls; not an API for programs.
const SKIP = new Set(['rt'])
const ABOUT = {
  algebra: 'Set and map algebra: union, intersection, difference, filter and map_values.',
  arena: 'std.mem.Arena: scratch memory freed all at once when a provide block ends.',
  asserts: 'assert_eq, expect and the Asserts service blood test provides.',
  bigint: 'Arbitrary-precision integers.',
  bit: 'BitFlags: fieldless enums as bit masks, plus bit sets.',
  bits: 'Bit tricks on integers: counts, rotations, masks.',
  btree: 'BTreeMap and BTreeSet, ordered by std.Ord.',
  bytes: 'std.bytes.Bytes, Reader and Writer: building and parsing binary data and text.',
  compress: 'gzip, Deflate, zlib and Zstandard.',
  copy: 'The Copy, Clone and related marker traits.',
  core: 'The Show trait and min, max, clamp.',
  crypto: 'SHA-1/2/3, BLAKE2, AES-GCM, ChaCha20-Poly1305, Ed25519, X25519, HMAC, HKDF, Argon2. Unaudited.',
  draw: 'The Draw trait: values drawn from a std.Tape for property tests.',
  enc: 'Hex, base32, base64 and percent encoding.',
  ffi: 'C strings, raw pointers and sizes for calling C.',
  fs_ops: 'TempFile and directory walks with reports.',
  gen: 'std.Gen: generated values for property tests.',
  hash: 'BLAKE3 (unaudited), XXH64 and CRC-32C.',
  hash_fast: 'FNV, CRC-32 hardware paths and the Hasher trait.',
  heap: 'BinaryHeap, a priority queue.',
  hot: 'Hot reloading of code into a running host.',
  io: 'Buffered line readers over file descriptors.',
  iter: 'Ranges and the Iter trait.',
  json: 'JSON encoding, decoding, cursors and pretty printing.',
  log: 'std.Log: structured logging as a service.',
  map: 'Map, Set, OrderedMap and SecureMap.',
  math: 'Floating-point and integer math.',
  mem: 'Memory: size_of, take, replace, swap, Box and arenas.',
  meta: 'Compile-time reflection used by @derive.',
  mime: 'MIME types from file extensions.',
  num: 'Number parsing, conversions and the Eq, Ord, Hash and Default traits.',
  option: 'Option<T>.',
  option_ops: 'Option.map, and_then, filter, map_or, ok_or.',
  ord: 'Ordering.reverse, then, then_with and by_key.',
  os: 'Operating system calls: file descriptors, processes, signals, errno.',
  parse: 'Number and boolean parsing: parse_i64, parse_bool, radix parsing.',
  patch: 'FieldPatch: leave, clear or replace a field in a partial update.',
  path: 'Paths: join, normalize, relative, Windows and POSIX flavors.',
  perf: 'Clocks, allocation counters, benchmarks and statistics.',
  rand: 'Rng and the std.sys.Random service.',
  result: 'Result<T, E>.',
  sim: 'Deterministic simulation: networks, disks and clocks under test.',
  simd: 'Fixed-width SIMD vectors such as u8x32 and f32x8.',
  slice: 'Operations on slices.',
  soa: 'Struct-of-arrays storage, with @derive(std.SoA).',
  sort: 'Stable sort_by_key for vectors and slices.',
  sync: 'Shared, Mutex, Channel, atomics and other synchronization.',
  sys: 'The services programs use to reach the outside world: files, stdio, environment, clock, network, processes.',
  tape: 'std.Tape: recorded random input for property tests and replay.',
  tasks: 'Tasks, pools, par_map, race, timeouts and cancellation.',
  test: 'Test helpers: TempDir, MemFs, capture layers.',
  text: 'Text: str methods, joining, UTF-8 decoding.',
  time: 'Dates, times, durations, instants and calendar math.',
  tuple: 'Tuple helpers.',
  unicode: 'Grapheme clusters, display width and case folding.',
  url: 'URL parsing and building.',
  utf16: 'UTF-16 conversion.',
  uuid: 'UUIDs.',
  vec: 'Vec, VecDeque and vector algorithms.',
  worklist: 'IdSet and dense ID worklists for graph algorithms.',
}
const KIND_ORDER = ['bundle', 'service', 'layer', 'trait', 'struct', 'enum', 'refined', 'const', 'fn', 'impl']
const KIND_LABEL = { bundle: 'Service bundles', service: 'Services', layer: 'Layers', trait: 'Traits', struct: 'Structs', enum: 'Enums', refined: 'Refined types', const: 'Constants', fn: 'Functions', impl: 'Trait implementations' }

const area = (x) => x.file.split('/')[1].replace(/\.blood$/, '')
const anchor = (name) => name.replace(/[^A-Za-z0-9_]+/g, '-')
const fileAnchor = (f) => f.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const groups = new Map()
for (const x of items) {
  const a = area(x)
  if (SKIP.has(a)) continue
  if (!groups.has(a)) groups.set(a, [])
  groups.get(a).push(x)
}

// Where each item's docs live, to turn [[std.x.y]] references into links.
const home = new Map()
for (const [a, xs] of groups) for (const x of xs) home.set(x.name, `std-${a}.html#${anchor(x.name)}`)
const linkRefs = (doc) => doc.replace(/\[\[([A-Za-z0-9_.#]+)\]\]/g, (_, n) => (home.has(n) ? `[\`${n}\`](${home.get(n)})` : `\`${n}\``))
const clean = (s) => s.replace(/r#/g, '').replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/, \)/g, ')').trim()

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
const index = []
for (const [a, xs] of [...groups].sort(([x], [y]) => x.localeCompare(y))) {
  const slug = `std-${a}`
  const byFile = new Map()
  for (const x of xs) {
    if (!byFile.has(x.file)) byFile.set(x.file, [])
    byFile.get(x.file).push(x)
  }
  const real = xs.filter((x) => x.kind !== 'impl').length
  const about = ABOUT[a] || `The ${a} area of std.`
  let md = `---\ntitle: std/${a}\ndescription: ${about} ${real} public items, generated from blood's own signatures and doc comments.\n---\n\n`
  md += `Generated with \`blood map --sig --docs\` from blood 0.0.19. Parameters borrow unless the signature says \`mut\` or \`move\`. Look one up offline with \`blood show --docs NAME\`.\n\n`
  md += `| File | Items |\n|---|---|\n` + [...byFile].sort(([f], [g]) => f.localeCompare(g)).map(([f, fx]) => `| [${f}](#${fileAnchor(f)}) | ${fx.filter((x) => x.kind !== 'impl').length} |`).join('\n') + '\n'
  for (const [file, fx] of [...byFile].sort(([f], [g]) => f.localeCompare(g))) {
    md += `\n## ${file}\n\n`
    for (const kind of KIND_ORDER) {
      const ks = fx.filter((x) => x.kind === kind).sort((x, y) => x.name.localeCompare(y.name))
      if (!ks.length) continue
      if (kind === 'impl') {
        md += `<p class="ref-kind">${KIND_LABEL[kind]}</p>\n\n<p class="ref-impls">${ks.map((x) => `<code>${clean(x.sig).replace(/^impl /, '').replace(/</g, '&lt;')}</code>`).join(' ')}</p>\n\n`
        continue
      }
      md += `<p class="ref-kind">${KIND_LABEL[kind]}</p>\n\n`
      for (const x of ks) {
        md += `<div class="ref-item" id="${anchor(x.name)}"><a class="ref-name" href="#${anchor(x.name)}">${x.name}</a></div>\n\n`
        md += '```blood sig\n' + clean(x.sig) + '\n```\n\n'
        if (x.doc) md += linkRefs(x.doc.trim()) + '\n\n'
      }
    }
  }
  writeFileSync(join(out, `${slug}.md`), md)
  index.push({ slug, area: a, about, count: real, files: byFile.size })
}

const total = index.reduce((n, x) => n + x.count, 0)
let overview = `---\ntitle: Std reference\ndescription: Every public item in Blood's standard library, ${total} in all, with its signature and doc comment, grouped by area.\n---\n\n`
overview += `These pages are generated from the compiler with \`blood --json map --sig --docs 'std.*'\` for blood 0.0.19, so every signature matches what the compiler accepts. For a guided tour of the everyday parts, read [Standard library](std) first.\n\n`
overview += `Inside a project, the same answers are a command away:\n\n\`\`\`sh\nblood map --sig 'std.text.*'          # one area's signatures\nblood show --docs std.path.join       # one item\nblood map --sig 'std.*gzip*'          # search by name\n\`\`\`\n\n`
overview += `| Area | What's there | Items |\n|---|---|---|\n` + index.map((x) => `| [std/${x.area}](${x.slug}) | ${x.about} | ${x.count} |`).join('\n') + '\n\n'
overview += `Left out: \`std/rt\`, the runtime the compiler calls into. Programs don't call it directly.\n`
writeFileSync(join(out, 'std-reference.md'), overview)
writeFileSync(join(out, 'index.json'), JSON.stringify({ pages: ['std-reference', ...index.map((x) => x.slug)], items: [...home].map(([n, u]) => [n, u]) }))
console.log(`wrote ${index.length} area pages and std-reference.md (${total} items) to gen/std/`)
