import Benchmark from 'benchmark'
import grayMatter from 'gray-matter'
import whiteMatter from './dist/index.mjs'

const { Suite } = Benchmark

const FIXTURE_COUNT = 1000
const sharedMarkdown = '---\nfoo: bar\nbaz: qux\n---\n# Hello World\n\nThis is a test.'
const markdowns = Array.from({ length: FIXTURE_COUNT }, (_, index) =>
  `---\nfoo: bar\nbaz: qux\nindex: ${index}\n---\n# Hello World\n\nThis is a test.`
)
const grayMatterNoCacheOptions = {}

const runSuite = (name, setupBenchmarks) => {
  console.log(`\n${name}`)
  const suite = new Suite()

  setupBenchmarks(suite)

  suite
    .on('cycle', function(event) {
      console.log(String(event.target))
    })
    .on('complete', function() {
      console.log('Fastest is ' + this.filter('fastest').map('name'))
    })
    .run({ async: false })
}

console.log('Examples:')
console.log('gray-matter:', grayMatter(sharedMarkdown))
console.log('white-matter:', whiteMatter(sharedMarkdown))

runSuite('Parse unique input', (suite) => {
  let grayIndex = 0
  let whiteIndex = 0

  suite
    .add('gray-matter', () => {
      grayMatter(markdowns[grayIndex++ % markdowns.length], grayMatterNoCacheOptions)
    })
    .add('white-matter', () => {
      whiteMatter(markdowns[whiteIndex++ % markdowns.length])
    })
})
