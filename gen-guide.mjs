// Captures `blood guide <topic>` for every topic into gen/agents/blood-guide.md, so the
// docs carry the exact reference cards the installed compiler prints offline.
//   node gen-guide.mjs
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('.', import.meta.url).pathname
const out = join(root, 'gen', 'agents')
const run = (...args) => execFileSync('blood', args, { encoding: 'utf8', env: { ...process.env, NO_COLOR: '1' } })
const version = run('--version').trim()

const topics = run('guide', 'list').split('\n')
  .map((l) => l.match(/^\s+([a-z]+)\s{2,}(.+)$/))
  .filter(Boolean)
  .map(([, name, about]) => ({ name, about }))

let md = `---\ntitle: blood guide\ndescription: The ${topics.length} reference cards the compiler prints offline with blood guide, copied verbatim from ${version}.\n---\n\n`
md += `\`blood guide\` prints short reference cards written for agents as much as people. They ship inside the compiler, so they always match the version you run, with no network needed. This page is their exact output from ${version}.\n\n`
md += '```sh\nblood guide              # the overview\nblood guide list         # topics\nblood guide effects      # one topic\nblood --json guide std   # as JSON\n```\n\n'
md += `| Topic | Covers |\n|---|---|\n${topics.map((t) => `| [\`${t.name}\`](#${t.name}) | ${t.about} |`).join('\n')}\n`
for (const t of topics) {
  const text = run('guide', t.name).replace(/\x1b\[[0-9;]*m/g, '').trimEnd()
  md += `\n## ${t.name}\n\n${t.about}.\n\n~~~~text title="blood guide ${t.name}"\n${text}\n~~~~\n`
}
mkdirSync(out, { recursive: true })
writeFileSync(join(out, 'blood-guide.md'), md)
console.log(`wrote gen/agents/blood-guide.md (${topics.length} topics, ${version})`)
