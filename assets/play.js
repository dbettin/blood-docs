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
  const R = window.BloodRunner
  const L = JSON.parse(document.getElementById('tour-data').textContent)
  const $ = (id) => document.getElementById(id)
  const out = $('play-out'), status = $('play-status'), meta = $('play-meta'), ex = $('play-ex'), run = $('play-run')
  const ed = R.editor($('play-src'), $('play-hl'), go)
  ex.innerHTML = `<optgroup label="Examples">${Object.keys(EXAMPLES).map((k) => `<option>${k}</option>`).join('')}</optgroup>
    <optgroup label="Tour">${L.map((l, i) => `<option value="tour=${l.id}">${i + 1}. ${R.esc(l.title)}</option>`).join('')}</optgroup>`
  let runId = 0
  function put(code) {
    runId++; busy = false; run.disabled = false; status.textContent = ''
    ed.set(code); out.textContent = 'Press Run.'; out.className = 'play-out'; meta.textContent = ''
  }

  // The tour: the lesson's text above the editor, with previous and next.
  const tour = $('play-tour'), prev = $('pt-prev'), next = $('pt-next')
  const lessonAt = () => L.findIndex((l) => location.hash === `#tour=${l.id}`)
  function sync() {
    const i = lessonAt()
    tour.hidden = i < 0
    $('pt-start').hidden = i >= 0
    if (i < 0) return
    const l = L[i]
    ex.value = `tour=${l.id}`
    $('pt-text').innerHTML = `<div class="learn-num">Tour ${i + 1} / ${L.length}</div><h2>${R.esc(l.title)}</h2>${l.text.map((p) => `<p>${R.inline(p)}</p>`).join('')}<p><a href="${l.doc}.html">More in ${R.esc(l.docTitle)} →</a></p>`
    prev.disabled = i === 0
    next.disabled = i === L.length - 1
    put(l.code.join('\n'))
  }
  const step = (d) => { const l = L[lessonAt() + d]; if (l) location.hash = `tour=${l.id}` }
  prev.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  $('pt-start').addEventListener('click', () => { location.hash = `tour=${L[0].id}` })
  addEventListener('hashchange', sync)
  let busy = false
  const fromHash = decodeURIComponent(location.hash.slice(1))
  if (fromHash.startsWith('code=')) {
    ex.insertAdjacentHTML('afterbegin', '<option selected>From the docs</option>')
    ed.set(fromHash.slice(5))
    history.replaceState(null, '', location.pathname)
    setTimeout(go, 0)
  } else if (lessonAt() >= 0) sync()
  else put(EXAMPLES[ex.value])
  ex.addEventListener('change', () => {
    if (ex.value.startsWith('tour=')) { location.hash = ex.value; return }
    if (!EXAMPLES[ex.value]) return
    history.replaceState(null, '', location.pathname); sync(); put(EXAMPLES[ex.value])
  })
  run.addEventListener('click', go)

  async function go() {
    if (busy) return
    const id = ++runId
    busy = true; run.disabled = true
    out.className = 'play-out'; out.textContent = ''; meta.textContent = ''
    status.textContent = 'compiling…'
    const b = await R.build(ed.get())
    if (id !== runId) return
    if (!b.ok) {
      out.className = 'play-out err'
      out.textContent = b.text
      status.textContent = b.refused ? 'refused by the compiler' : 'failed'
      busy = false; run.disabled = false; return
    }
    const kb = (b.wasm.byteLength / 1024).toFixed(1)
    status.textContent = 'running…'
    const r = await R.run(b.wasm, (s) => { if (id === runId) out.textContent += s })
    if (id !== runId) return
    if (r.err) { out.textContent += (out.textContent ? '\n' : '') + r.err; out.className = 'play-out err' }
    status.textContent = r.code === 0 ? 'done' : `exited with ${r.code}`
    meta.textContent = `· ${kb} KB wasm · compiled in ${Math.round(b.ms)} ms · ran in ${Math.round(r.ms)} ms`
    busy = false; run.disabled = false
  }
})()
