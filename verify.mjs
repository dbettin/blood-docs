// Compiles every Blood code block in content/ and runs its tests with the installed `blood`.
// Checked blocks share one package; each refused block gets its own package and must fail
// `blood check` with the diagnostic code its fence names. Writes verified.json for the build.

import { readFileSync, writeFileSync, readdirSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'
import { extract, compiled } from './lib/snippets.mjs'

const root = new URL('.', import.meta.url).pathname
const work = process.env.DOCS_VERIFY_DIR || '/home/user/workspace/scratch/docs-verify'
const blood = process.env.BLOOD || `${process.env.HOME}/.blood/bin/blood`
const only = process.argv[2] // optional page slug

const MANIFEST = readFileSync(join(root, 'verify-package.blood'), 'utf8')

const pages = readdirSync(join(root, 'content')).filter((f) => f.endsWith('.md'))
const snippets = []
for (const f of pages) {
  const slug = f.replace(/\.md$/, '')
  if (only && slug !== only) continue
  snippets.push(...extract(slug, readFileSync(join(root, 'content', f), 'utf8')).map((s) => ({ ...s, slug })))
}

const nsFor = (s) => `docs.${s.slug.replace(/-/g, '_')}.x${s.id.split('-').pop()}`
const fileBody = (s) => {
  const code = compiled(s.code)
  return /^\s*namespace /.test(code) ? code + '\n' : `namespace ${nsFor(s)}\n\n${code}\n`
}

function run(args, cwd) {
  try {
    return { ok: true, out: execFileSync(blood, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 900_000 }) }
  } catch (e) {
    return { ok: false, out: (e.stdout || '') + (e.stderr || '') }
  }
}

const results = {}
let failures = 0

// Checked blocks.
const checked = snippets.filter((s) => s.mode === 'check')
const pkg = join(work, 'checked')
mkdirSync(pkg, { recursive: true })
for (const f of readdirSync(pkg)) if (/^[a-z].*\.blood$/.test(f) && f !== 'package.blood') rmSync(join(pkg, f))
writeFileSync(join(pkg, 'package.blood'), MANIFEST)
for (const s of checked) writeFileSync(join(pkg, `${s.id.replace(/-/g, '_')}.blood`), fileBody(s))
const lock = run(['pkg', 'lock'], pkg)
if (!lock.ok) { console.log(lock.out); process.exit(2) }

if (checked.length) {
  const check = run(['--json', 'check'], pkg)
  let diags = []
  try { diags = JSON.parse(check.out.slice(check.out.indexOf('{'))).diagnostics || [] } catch { console.log(check.out); process.exit(2) }
  const errorsByFile = {}
  for (const d of diags) {
    const text = typeof d === 'string' ? d : JSON.stringify(d)
    if (/^\[\w+\] (warning|lint)/.test(text)) continue
    const file = (text.match(/ at ([\w.]+\.blood):\d+/) || text.match(/--> ([\w.]+\.blood)/) || [])[1] || '?'
    ;(errorsByFile[file] ||= []).push(text.split('\n')[0])
  }
  const test = run(['test', '--all-reaching'], pkg)
  const lines = test.out.split('\n')
  if (!/picked=[1-9]/.test(test.out)) { console.log(test.out.slice(-3000)); process.exit(2) }
  for (const s of checked) {
    const file = `${s.id.replace(/-/g, '_')}.blood`
    const ns = nsFor(s)
    const errs = errorsByFile[file] || []
    const bad = []
    lines.forEach((l, i) => {
      if (!l.includes(ns + '.') && !l.includes(file)) return
      if (/^refused|fail/.test(l.trim()) || /^\s+fail/.test(lines[i + 1] || '')) bad.push(l.trim() + ' ' + (lines[i + 1] || '').trim())
    })
    const ok = errs.length === 0 && bad.length === 0
    results[s.id] = { ok, kind: 'check', tests: (compiled(s.code).match(/^\s*test "/gm) || []).length }
    if (!ok) {
      failures++
      console.log(`✗ ${s.slug} ${s.id}\n  ${[...errs, ...bad].join('\n  ')}\n${s.code.split('\n').slice(0, 6).map((l) => '    | ' + l).join('\n')}`)
    }
  }
  const summary = test.out.split('\n').filter((l) => /listed=|passed=/.test(l)).pop()
  console.log(`checked ${checked.length} blocks; tests: ${summary || test.out.slice(-400)}`)
}

// Refused blocks.
for (const s of snippets.filter((s) => s.mode === 'refused')) {
  const dir = join(work, 'refused', s.id)
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'package.blood'), 'Package { name: "docs" }\n')
  writeFileSync(join(dir, 'main.blood'), fileBody(s))
  const r = run(['check'], dir)
  const want = s.refused.split(',')
  const ok = !r.ok && want.every((code) => r.out.includes(code))
  results[s.id] = { ok, kind: 'refused', codes: want }
  if (!ok) {
    failures++
    console.log(`✗ refused ${s.slug} ${s.id}: wanted ${want.join(',')}\n${r.out.slice(0, 1200)}`)
  }
}

const file = join(root, 'verified.json')
let previous = {}
try { previous = JSON.parse(readFileSync(file, 'utf8')) } catch {}
const version = run(['--version'], root).out.trim()
const merged = only ? { ...previous.results, ...results } : results
writeFileSync(file, JSON.stringify({ version, at: new Date().toISOString(), results: merged }, null, 2) + '\n')
console.log(`${Object.keys(results).length - failures}/${Object.keys(results).length} blocks verified with ${version}`)
process.exit(failures ? 1 : 0)
