// The lists on reference pages, on the docs and the package site.
(() => {
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]

  // A box that narrows the page's list, and a link that goes back to it from
  // anywhere on the page, to the entry you were reading.
  const refList = $('.ref-list')
  if (!refList) return
  const box = $('.ref-filter')
  const folds = $$('.ref-kind', refList)
  if (box) {
    const field = $('input', box)
    const rows = $$('li, .entry, tbody tr', refList).map((el) => [el, `${el.textContent} ${$('a', el)?.hash.replace(/-/g, '.') || ''}`.toLowerCase()])
    const wasOpen = folds.map((f) => f.open)
    box.hidden = false
    field.addEventListener('input', () => {
      const words = field.value.toLowerCase().split(/\s+/).filter(Boolean)
      let n = 0
      for (const [el, text] of rows) { el.hidden = !words.every((w) => text.includes(w)); if (!el.hidden) n++ }
      folds.forEach((f, i) => {
        $$('.ref-type', f).forEach((t) => {
          t.hidden = !$('li:not([hidden]), .entry:not([hidden])', t)
          $('p', t).hidden = false
        })
        f.hidden = !$('li:not([hidden]), .ref-type:not([hidden])', f)
        f.open = words.length ? !f.hidden : wasOpen[i]
      })
      $('span', box).textContent = words.length ? (n ? `${n} of ${rows.length}` : 'nothing matches') : ''
    })
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { field.value = ''; field.dispatchEvent(new Event('input')) }
      if (e.key === 'Enter' && field.value) $('a', rows.find(([el]) => !el.hidden)?.[0] || box)?.click()
    })
  }
  $('.ref-back').addEventListener('click', (e) => {
    // An error code's entry is its row in the list, so this goes to the top of the list.
    if (refList.matches('.ref-codes')) return
    const from = location.hash && $$('a', refList).find((a) => a.getAttribute('href') === location.hash)
    const entry = from && (from.closest('tr') || from)
    if (!entry) return
    e.preventDefault()
    const field = box && $('input', box)
    if (field?.value && entry.closest('[hidden]')) { field.value = ''; field.dispatchEvent(new Event('input')) }
    const fold = from.closest('details')
    if (fold) fold.open = true
    history.pushState(null, '', e.currentTarget.hash)
    $('.was', refList)?.classList.remove('was')
    entry.classList.add('was')
    entry.scrollIntoView({ block: 'center' })
    from.focus({ preventScroll: true })
  })
})()
