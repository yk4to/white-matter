# white-matter

`white-matter` is a minimal YAML front matter parser and an alternative to [`gray-matter`](https://github.com/jonschlinkert/gray-matter).

Unlike `gray-matter`, it does not throw when `js-yaml` encounters invalid YAML. Instead, it returns the Markdown content as usual and sets `data` to an empty object.

This is useful when processing should continue even if the front matter is invalid, for example in Markdown editor plugins.

Input without a closing `---` is treated as having no front matter, so `content` keeps the whole text.

`data` is always an object. It is empty when the input has no front matter, the front matter is empty or invalid, or the parsed YAML document is not a mapping.

## Installation

```
npm install white-matter
```

## Usage

The basic usage is the same as `gray-matter`, but it currently has no advanced options.

```typescript
import matter from 'white-matter';

console.log(matter('---\ntitle: Front Matter\n---\nThis is content.'));

// -> { content: 'This is content.', data: { title: 'Front Matter' } }
```

## Benchmark

Run the benchmark with:

```
npm run benchmark
```

The benchmark parses unique inputs, with the `gray-matter` cache disabled.

Example output:

```
Parse unique input
gray-matter x 420,271 ops/sec ±0.60% (95 runs sampled)
white-matter x 591,316 ops/sec ±0.45% (95 runs sampled)
Fastest is white-matter
```

## License

MIT
