// Playground: POST the source to /api/build, run the returned wasm32-wasip1 module in a worker.
(() => {
  const EXAMPLES = {
    'Hello': ['Print three greetings', `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let names: Vec<str> = ["ada", "bo", "cam"]
    for n in names {
        std.sys.Stdio.write_out("hello, $n\\n")?
    }
}`],
    'Pattern matching': ['Areas with an enum and match', `@derive(Copy) pub enum Shape { Circle(f64), Rect(f64, f64) }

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
}`],
    'Typed failures': ['An error the caller must handle', `pub struct TooBig { n: u64 }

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
}`],
    'Overflow traps': ['Stops instead of wrapping', `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let x: u8 = 250
    for i in 0..10u8 {
        std.sys.Stdio.write_out("\${x} + \${i}\\n")?
        let _ = x + i // traps with integer_overflow at 250 + 6
    }
}`],
    'Comprehensions': ['Filter and square a list', `pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    let xs: Vec<u64> = [1, 2, 3, 4, 5, 6, 7, 8]
    let evens = [x * x for x in xs if x % 2 == 0]
    let total = evens.fold(0u64) { acc, x => acc + x }
    std.sys.Stdio.write_out("squares of evens add up to $total\\n")?
}`],
    'Reading a file': ['The compiler says no', `pub fn main() needs { std.sys.Stdio, std.sys.Fs } fails { std.sys.IoError, std.Malformed } {
    std.sys.Stdio.write_out(std.sys.Fs.read_text("/etc/passwd")?)?
}`],
  }
  const R = window.BloodRunner
  const $ = (id) => document.getElementById(id)
  const out = $('play-out'), status = $('play-status'), meta = $('play-meta'), run = $('play-run')
  const pick = $('play-pick'), name = $('play-name'), list = $('play-list')
  const names = Object.keys(EXAMPLES)
  let runId = 0, busy = false

  // `#tour=errors` was the tour inside the playground.
  if (location.hash.startsWith('#tour=')) { location.replace(`tour.html#${location.hash.slice(6)}`); return }

  const ed = R.editor($('play-src'), $('play-hl'), go)
  const idle = () => { out.textContent = ''; out.className = 'play-out idle'; status.textContent = ''; meta.hidden = true }

  list.innerHTML = names.map((n) => `<button type="button">${R.esc(n)}<small>${R.esc(EXAMPLES[n][0])}</small></button>`).join('')
  const items = [...list.children]
  function load(n) {
    runId++; busy = false; run.disabled = false
    name.textContent = n
    items.forEach((b, i) => { if (names[i] === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') })
    ed.set(EXAMPLES[n][1]); idle()
  }
  const close = () => { pick.open = false; pick.querySelector('summary').focus() }
  list.addEventListener('click', (e) => { const i = items.indexOf(e.target.closest('button')); if (i >= 0) { load(names[i]); close() } })
  pick.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && pick.open) close()
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    pick.open = true
    const at = items.indexOf(document.activeElement), d = e.key === 'ArrowDown' ? 1 : -1
    items[at < 0 ? 0 : (at + d + items.length) % items.length].focus()
  })
  document.addEventListener('click', (e) => { if (!pick.contains(e.target)) pick.open = false })
  run.addEventListener('click', go)

  // A Run button on a docs page links here with the program after `#code=`.
  const fromHash = decodeURIComponent(location.hash.slice(1))
  load(names[0])
  if (fromHash.startsWith('code=')) {
    name.textContent = 'From the docs'
    items[0].removeAttribute('aria-current')
    ed.set(fromHash.slice(5))
    history.replaceState(null, '', location.pathname)
    setTimeout(go, 0)
  }

  async function go() {
    if (busy) return
    const id = ++runId
    busy = true; run.disabled = true
    out.className = 'play-out'; out.textContent = ''; meta.hidden = true
    status.textContent = 'compiling…'
    const b = await R.build(ed.get())
    if (id !== runId) return
    if (!b.ok) {
      out.className = 'play-out err'
      out.textContent = b.text
      status.textContent = b.refused ? 'refused by the compiler' : 'failed'
      busy = false; run.disabled = false; return
    }
    // R.run hands the bytes to the worker, which leaves this copy empty.
    const kb = (b.wasm.byteLength / 1024).toFixed(1)
    status.textContent = 'running…'
    const r = await R.run(b.wasm, (s) => { if (id === runId) out.textContent += s })
    if (id !== runId) return
    if (r.err) { out.textContent += (out.textContent ? '\n' : '') + r.err; out.className = 'play-out err' }
    status.textContent = r.code === 0 ? 'done' : `exited with ${r.code}`
    meta.innerHTML = [['compile', `${Math.round(b.ms)} ms`], ['run', `${Math.round(r.ms)} ms`], ['wasm', `${kb} KB`]].map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join('')
    meta.hidden = false
    busy = false; run.disabled = false
  }
})()
