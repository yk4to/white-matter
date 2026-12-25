# white-matter

[![npm](https://img.shields.io/npm/v/white-matter)](https://www.npmjs.com/package/white-matter)
[![Test](https://github.com/yk4to/white-matter/actions/workflows/test.yml/badge.svg)](https://github.com/yk4to/white-matter/actions/workflows/test.yml)
[![License](https://img.shields.io/npm/l/white-matter)](./LICENSE)

A forgiving front matter parser for Markdown.

One stray colon in a title is enough to make [`gray-matter`](https://github.com/jonschlinkert/gray-matter) throw. `white-matter` gives you the content and carries on:

```ts
const note = '---\ntitle: Note: draft\n---\nHello';

grayMatter(note);  // throws YAMLException
whiteMatter(note); // { content: 'Hello', data: {} }
```

- **Invalid YAML never throws**: you get empty `data` and the content
- **Text is never lost**: a missing closing `---` leaves the whole text in `content`
- **`data` is always an object**: no checks for `null`, strings or lists
- **ES module, CommonJS and TypeScript types** included

It suits tools that read notes people are still writing, such as editor plugins. [Thumbnail List](https://github.com/yk4to/inkdrop-thumbnail-list), a plugin for Inkdrop, uses it to read thumbnails and emoji from notes.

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

## Differences from gray-matter

| Input | `white-matter` | `gray-matter` |
| --- | --- | --- |
| Invalid YAML | Empty `data` | Throws |
| No closing `---` | Keeps the whole text in `content` | Empty `content` |
| YAML that is not a mapping, such as a list | Empty `data` | `data` is that value |
| Dates | Strings | `Date` objects |
| JSON and other languages, excerpts, `stringify` | Not supported | Supported |

### Migrating

1. Replace `import matter from 'gray-matter'` with `import matter from 'white-matter'`.
2. Remove the `try`/`catch` around it, if you only had it for invalid YAML.
3. Convert dates yourself where you need them, for example `new Date(String(data.date))`.

## API

```ts
matter(markdown: string): { content: string; data: Record<string, unknown> }
```

- `content`: the text after the front matter, or the whole text if there is none
- `data`: the parsed front matter, or an empty object if it is missing, empty, invalid, or not a mapping

Front matter starts with `---` on the first line and ends at the next line that is only `---`. Spaces and tabs after either `---` are allowed.

YAML is parsed with the default schema of `js-yaml` 5, so dates such as `2024-01-02` stay strings.

## Benchmark

About 1.4 times as fast as `gray-matter` with its cache disabled. Run it yourself with `npm run benchmark`.

<details>
<summary>Example output</summary>

```
Parse unique input
gray-matter x 420,271 ops/sec ±0.60% (95 runs sampled)
white-matter x 591,316 ops/sec ±0.45% (95 runs sampled)
Fastest is white-matter
```

</details>

## License

MIT
