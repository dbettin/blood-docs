// Finds the checked Blood blocks that define `fn main(` and builds each through the playground
// (POST /api/build on the running docs server). The ones that compile are written to
// data/runnable.json, and the build gives them a Run button.
//   node gen-runnable.mjs [server]   (default http://localhost:30658)
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { extract, compiled } from './lib/snippets.mjs'

const root = new URL('.', import.meta.url).pathname
const server = process.argv[2] || 'http://localhost:30658'
const runnable = {}
for (const f of readdirSync(join(root, 'content')).filter((f) => f.endsWith('.md'))) {
  const slug = f.replace(/\.md$/, '')
  for (const s of extract(slug, readFileSync(join(root, 'content', f), 'utf8'))) {
    if (s.mode !== 'check' || !/\bfn main\(/.test(s.code)) continue
    const res = await fetch(`${server}/api/build`, { method: 'POST', body: compiled(s.code) })
    const why = res.ok ? '' : (await res.text()).split('\n')[0].slice(0, 140)
    console.log(`${res.ok ? 'runs ' : 'skip '} ${s.id}${why ? `  ${why}` : ''}`)
    if (res.ok) runnable[s.id] = true
  }
}
writeFileSync(join(root, 'data', 'runnable.json'), JSON.stringify(runnable, null, 2) + '\n')
console.log(`${Object.keys(runnable).length} runnable blocks`)
