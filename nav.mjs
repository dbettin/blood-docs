// The sidebar, in reading order. Each slug is a file in content/.
// Pages with a file in pages/ instead of content/ are built from custom HTML.
export const CUSTOM = {
  playground: { title: 'Playground', description: 'Write a Blood program, compile it to WebAssembly and run it in your browser.', script: 'play.js' },
  benchmarks: { title: 'Benchmarks', description: 'Blood against ripgrep, jq, simdjson, libdeflate, libjpeg-turbo and more, with every win and loss from the benchmark receipts.' },
}

export const NAV = [
  { section: 'Start', pages: ['introduction', 'install', 'first-project', 'tour', 'playground'] },
  { section: 'Agents', pages: ['with-agents', 'agent-skill', 'blood-guide'] },
  {
    section: 'Language',
    pages: ['basics', 'types', 'patterns', 'control-flow', 'functions', 'generics-traits', 'refinement-contracts', 'text-bytes'],
  },
  { section: 'Effects and errors', pages: ['errors', 'effects', 'layers'] },
  { section: 'Memory', pages: ['ownership', 'ownership-rules', 'linear-types', 'memory'] },
  { section: 'Concurrency', pages: ['structured-concurrency', 'parallelism', 'channels-sync'] },
  { section: 'Testing', pages: ['testing', 'property-testing', 'model-checking'] },
  { section: 'Compile time', pages: ['derive', 'comptime'] },
  { section: 'Tooling', pages: ['cli', 'packages', 'capabilities'] },
  { section: 'Performance', pages: ['benchmarks', 'tools', 'performance'] },
  { section: 'Platforms', pages: ['targets', 'ffi', 'webassembly'] },
  { section: 'Libraries', pages: ['batteries', 'native-ui', 'http-sql'] },
  { section: 'Reference', pages: ['std', 'diagnostics', 'style', 'defaults', 'not-yet'] },
  { section: 'Releases', pages: ['releases', 'changelog'] },
]
