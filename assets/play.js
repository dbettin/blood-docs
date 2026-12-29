// The playground: an editor that fills the window beside its output, with a list of examples.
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
    'Reading a file': ['Refused by the compiler', `pub fn main() needs { std.sys.Stdio, std.sys.Fs } fails { std.sys.IoError, std.Malformed } {
    std.sys.Stdio.write_out(std.sys.Fs.read_text("/etc/passwd")?)?
}`],
  }
  const PARTS = [['Basics', ['Hello', 'Pattern matching', 'Comprehensions']], ['Errors', ['Typed failures', 'Overflow traps', 'Reading a file']]]
  const names = PARTS.flatMap((p) => p[1])
  const S = window.BloodStage, { esc } = window.BloodRunner
  const $ = (id) => document.getElementById(id)
  const reset = $('play-reset'), name = $('play-name')

  // `#tour=errors` was the tour inside the playground.
  if (location.hash.startsWith('#tour=')) { location.replace(`tour/#${location.hash.slice(6)}`); return }

  S.theme($('play-theme'))
  // The program that's open, edits by name and the last program a docs page sent, until the tab closes.
  const DOCS = 'From the docs'
  let state = { cur: names[0], drafts: {}, docs: '' }
  try { state = { ...state, ...JSON.parse(sessionStorage.getItem('play') || '{}') } } catch {}
  const original = () => (state.cur === DOCS ? state.docs : EXAMPLES[state.cur][1])
  const keep = () => {
    if (ed.get() === original()) delete state.drafts[state.cur]; else state.drafts[state.cur] = ed.get()
    try { sessionStorage.setItem('play', JSON.stringify(state)) } catch {}
  }
  const { ed, go, stop, clear } = S.program({
    src: $('play-src'), hl: $('play-hl'), button: $('play-run'), out: $('play-out'), status: $('play-status'),
    mood: S.mascot($('play-hemo')).mood, onStart: () => keep(),
  })
  const paintReset = () => { reset.disabled = ed.get() === original() }
  function load(n) {
    stop()
    state.cur = n
    name.textContent = n
    ed.set(state.drafts[n] ?? original())
    paintReset()
    clear('Press Run to compile this program to WebAssembly and run it here.')
  }

  const label = (n) => `<span class="tm-title">${esc(n)}<small>${esc(EXAMPLES[n][0])}</small></span>`
  S.menu($('play-pick'), $('play-menu'), 'Examples', PARTS.map(([part, ns]) => ({ name: part, items: ns.map(label) })), (i) => { keep(); load(names[i]); $('play-src').focus() }, (items) => {
    items.forEach((b, i) => { if (names[i] === state.cur) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') })
  })
  reset.addEventListener('click', () => { delete state.drafts[state.cur]; load(state.cur); $('play-src').focus() })
  $('play-src').addEventListener('input', paintReset)
  addEventListener('pagehide', keep)

  // A Run button on a docs page links here with the program after `#code=`.
  const fromHash = decodeURIComponent(location.hash.slice(1))
  if (fromHash.startsWith('code=')) {
    state.docs = fromHash.slice(5)
    delete state.drafts[DOCS]
    history.replaceState(null, '', location.pathname)
    load(DOCS)
    go()
  } else load(state.cur === DOCS || EXAMPLES[state.cur] ? state.cur : names[0])
})()
