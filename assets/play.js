// Playground: POST the source to /api/build, run the returned wasm32-wasip1 module in a worker.
(() => {
  const EXAMPLES = {
    'Hello': `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let names: Vec<str> = ["ada", "bo", "cam"]
    for n in names {
        std.sys.Stdio.write_out("hello, $n\\n")?
    }
}`,
    'Pattern matching': `@derive(Copy) pub enum Shape { Circle(f64), Rect(f64, f64) }

fn area(s: Shape) -> f64 {
    match s {
        .Circle(r) => 3.14159 * r * r
        .Rect(w, h) => w * h
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let shapes: Vec<Shape> = [.Circle(1.0), .Rect(2.0, 3.0)]
    for s in shapes {
        std.sys.Stdio.write_out("area: \${area(s)}\\n")?
    }
}`,
    'Typed failures': `pub struct TooBig { n: u64 }

fn halve(n: u64) -> u64 fails { TooBig } {
    if n > 100 { fail TooBig { n } }
    n / 2
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let xs: Vec<u64> = [10, 500, 42]
    for x in xs {
        let line = try { "\${halve(x)?}" } catch { TooBig { n } => "\${n} is too big" }
        std.sys.Stdio.write_out("$line\\n")?
    }
}`,
    'Overflow traps': `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let x: u8 = 250
    for i in 0..10u8 {
        std.sys.Stdio.write_out("\${x} + \${i}\\n")?
        let _ = x + i // traps with integer_overflow at 250 + 6
    }
}`,
    'Comprehensions': `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let xs: Vec<u64> = [1, 2, 3, 4, 5, 6, 7, 8]
    let evens = [x * x for x in xs if x % 2 == 0]
    let total = evens.fold(0u64) { acc, x => acc + x }
    std.sys.Stdio.write_out("squares of evens add up to $total\\n")?
}`,
    'Asks for files (refused)': `pub fn main() needs { std.sys.Stdio, std.sys.Fs } fails { std.sys.IoError, std.Malformed } {
    std.sys.Stdio.write_out(std.sys.Fs.read_text("/etc/passwd")?)?
}`,
  }
  const $ = (id) => document.getElementById(id)
  const src = $('play-src'), hl = $('play-hl'), out = $('play-out'), status = $('play-status'), meta = $('play-meta'), ex = $('play-ex'), run = $('play-run')
  ex.innerHTML = Object.keys(EXAMPLES).map((k) => `<option>${k}</option>`).join('')
  const KW = /\b(namespace|pub|priv|fn|struct|enum|type|where|service|layer|provide|needs|fails|fail|try|catch|match|if|else|is|let|for|in|while|loop|continue|break|return|test|assert|mut|move|view|linear|impl|trait|const|defer|true|false)\b/
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  function paint() {
    hl.innerHTML = src.value.split(/("(?:[^"\\]|\\.)*"|\/\/[^\n]*|\b\d[\d_]*(?:\.\d+)?(?:[iuf]\d+)?\b|@\w+|\b[A-Z]\w*\b|\b\w+\b)/g).map((t) => {
      if (!t) return ''
      if (t[0] === '"') return `<span class="t-str">${esc(t)}</span>`
      if (t.startsWith('//')) return `<span class="t-com">${esc(t)}</span>`
      if (t[0] === '@') return `<span class="t-attr">${esc(t)}</span>`
      if (/^\d/.test(t)) return `<span class="t-num">${esc(t)}</span>`
      if (KW.test(t) && /^\w+$/.test(t)) return `<span class="t-kw">${t}</span>`
      if (/^[A-Z]/.test(t) || /^(u8|u16|u32|u64|i8|i16|i32|i64|f32|f64|bool|str)$/.test(t)) return `<span class="t-ty">${t}</span>`
      return esc(t)
    }).join('') + '\n'
  }
  function load(name) { src.value = EXAMPLES[name]; paint(); out.textContent = 'Press Run.'; out.className = 'play-out'; meta.textContent = '' }
  const fromHash = decodeURIComponent(location.hash.slice(1))
  if (fromHash.startsWith('code=')) {
    ex.insertAdjacentHTML('afterbegin', '<option selected>From the docs</option>')
    src.value = fromHash.slice(5); paint()
    history.replaceState(null, '', location.pathname)
    setTimeout(go, 0)
  } else load(ex.value)
  ex.addEventListener('change', () => { if (EXAMPLES[ex.value]) load(ex.value) })
  src.addEventListener('input', paint)
  src.addEventListener('scroll', () => { hl.parentElement.scrollTop = src.scrollTop; hl.parentElement.scrollLeft = src.scrollLeft })
  src.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); document.execCommand('insertText', false, '    ') }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go() }
  })
  run.addEventListener('click', go)

  const WORKER = `onmessage = async (e) => {
    let mem, buf = ''
    const flush = () => { if (buf) { postMessage({ out: buf }); buf = '' } }
    class Exit { constructor(c) { this.code = c } }
    const imports = { env: new Proxy({ write: (fd, p, n) => { buf += new TextDecoder().decode(new Uint8Array(mem.buffer, p >>> 0, n >>> 0)); if (buf.length > 4096) flush(); return n } }, { get: (t, k) => t[k] || (() => { throw new Error('the program called ' + String(k) + ', which the playground does not provide') }) }),
      wasi_snapshot_preview1: new Proxy({ proc_exit: (c) => { throw new Exit(c) } }, { get: (t, k) => t[k] || (() => 52) }) }
    try {
      const { instance } = await WebAssembly.instantiate(e.data, imports)
      mem = instance.exports.memory
      try { instance.exports._start(); flush(); postMessage({ code: 0 }) }
      catch (x) { flush(); if (x instanceof Exit) postMessage({ code: x.code }); else postMessage({ code: 101, err: String(x.message || x) }) }
    } catch (x) { postMessage({ code: -1, err: String(x.message || x) }) }
  }`
  const workerUrl = URL.createObjectURL(new Blob([WORKER], { type: 'text/javascript' }))
  let busy = false
  async function go() {
    if (busy) return
    busy = true; run.disabled = true
    out.className = 'play-out'; out.textContent = ''; meta.textContent = ''
    status.textContent = 'compiling…'
    const t0 = performance.now()
    let res
    try { res = await fetch('/api/build', { method: 'POST', body: src.value }) } catch { res = null }
    if (!res || !res.ok) {
      out.className = 'play-out err'
      out.textContent = res ? await res.text() : 'The docs server could not be reached.'
      status.textContent = res && res.status === 422 ? 'refused by the compiler' : 'failed'
      busy = false; run.disabled = false; return
    }
    const wasm = await res.arrayBuffer()
    const t1 = performance.now()
    status.textContent = 'running…'
    const w = new Worker(workerUrl)
    const stop = setTimeout(() => { w.terminate(); finish(124, 'stopped after 5 seconds') }, 5000)
    w.onmessage = (e) => {
      if (e.data.out) { out.textContent += e.data.out; return }
      clearTimeout(stop); w.terminate(); finish(e.data.code, e.data.err)
    }
    function finish(code, err) {
      const t2 = performance.now()
      if (!err && code === 101) err = 'the program trapped (exit 101): a checked operation such as overflow, an out-of-bounds index or a failed contract stopped it'
      if (err) { out.textContent += (out.textContent ? '\n' : '') + err; out.className = 'play-out err' }
      status.textContent = code === 0 ? 'done' : `exited with ${code}`
      meta.textContent = `· ${(wasm.byteLength / 1024).toFixed(1)} KB wasm · compiled in ${Math.round(t1 - t0)} ms · ran in ${Math.round(t2 - t1)} ms`
      busy = false; run.disabled = false
    }
    w.postMessage(wasm, [wasm])
  }
})()
