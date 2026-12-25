# white-matter

A small YAML front matter parser for Markdown that doesn't throw on invalid YAML.

It covers the basic usage of [`gray-matter`](https://github.com/jonschlinkert/gray-matter) and is meant for places where a broken note should not stop everything else, such as Markdown editor plugins.

- **Safe to call**: invalid YAML gives you empty `data` and the content, not an exception
- **Predictable**: `data` is always an object, and text is never dropped because of a missing closing `---`
- **Small**: one function, with [`js-yaml`](https://github.com/nodeca/js-yaml) as the only dependency
- **Typed**: ships with TypeScript types, as an ES module and CommonJS

## Installation

```bash
npm install white-matter
```

## Usage

```ts
import matter from 'white-matter';

const { content, data } = matter(`---
title: Hello
tags: [a, b]
---
This is content.`);

console.log(data);
// => { title: 'Hello', tags: ['a', 'b'] }

console.log(content);
// => 'This is content.'
```

With CommonJS:

```js
const matter = require('white-matter');
```

## API

```ts
matter(markdown: string): { content: string; data: Record<string, unknown> }
```

- `content`: the text after the front matter, or the whole text if there is none
- `data`: the parsed front matter, or an empty object if it is missing, empty, invalid, or not a mapping

Front matter starts with `---` on the first line and ends at the next line that is only `---`. Spaces and tabs after either `---` are allowed.

YAML is parsed with the default schema of `js-yaml` 5, so dates such as `2024-01-02` stay strings.

## Differences from gray-matter

| Input | `white-matter` | `gray-matter` |
| --- | --- | --- |
| Invalid YAML | Empty `data` | Throws |
| No closing `---` | Keeps the whole text in `content` | Empty `content` |
| YAML that is not a mapping, such as a list | Empty `data` | `data` is that value |
| Dates | Strings | `Date` objects |
| JSON and other languages, excerpts, `stringify` | Not supported | Supported |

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
