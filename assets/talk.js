// Hemo-chan, the blood drop character from Blood's website, says what is in a .hemo-says box: her
// mouth moves while the text types itself, then it stays for a while and starts over. With reduced
// motion the whole text shows from the start.
const still = matchMedia('(prefers-reduced-motion: reduce)')
const PER_CHAR = 60, FIRST = 900, PAUSE = 10000

for (const box of document.querySelectorAll('.hemo-says')) {
  const pre = box.querySelector('pre'), slot = box.querySelector('.hemo-slot')
  let hemo, visible = false, timer = 0, at = 0

  // One span per character, so the text keeps its place while it's hidden. Values are red.
  const text = pre.textContent, red = new Set()
  for (const m of text.matchAll(/"[^"]*"(\s*:)?|\d+/g)) {
    if (!m[1]) for (let i = 0; i < m[0].length; i++) red.add(m.index + i)
  }
  const chars = [...text].map((ch, i) => {
    const el = document.createElement('span')
    el.textContent = ch
    if (red.has(i)) el.className = 's'
    return el
  })
  pre.replaceChildren(...chars)

  const show = (n) => chars.forEach((el, i) => {
    el.classList.toggle('off', i >= n)
    el.classList.toggle('at', i === n - 1 && n < chars.length)
  })
  function step() {
    clearTimeout(timer)
    if (still.matches) { hemo?.mouth(0); return show(chars.length) }
    if (!visible) return hemo?.mouth(0)
    if (at >= chars.length) { at = 0; show(0) }
    do at++; while (at < chars.length && /\s/.test(text[at - 1]))
    show(at)
    const done = at >= chars.length
    // Past 0.6 the rig sings.
    hemo?.mouth(done ? 0 : at % 4 < 2 ? .5 : .12)
    timer = setTimeout(step, done ? PAUSE : PER_CHAR)
  }

  window.BloodHemo?.(slot).then((h) => { hemo = h }, () => {
    const mark = document.querySelector('.brand-hemo img')
    if (mark) slot.innerHTML = `<img src="${mark.src}" alt="">`
  })
  if (!still.matches) show(0)
  still.addEventListener('change', step)
  new IntersectionObserver((es) => {
    visible = es.at(-1).isIntersecting
    clearTimeout(timer)
    timer = setTimeout(step, visible ? FIRST : 0)
  }).observe(box)
}
