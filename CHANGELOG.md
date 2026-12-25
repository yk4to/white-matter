# CHANGELOG

## Unreleased

- Publish as an ES module, with a CommonJS build for `require()`
- Fix the default import in Node.js ES modules, which returned `{ default: matter }` instead of the function
- Allow spaces and tabs after the `---` delimiters
- Fix slow parsing of front matter with many blank lines
- **Breaking:** `require('white-matter')` returns the function itself instead of `{ default: matter }`
- **Breaking:** Files under `dist` can no longer be imported directly
- **Breaking:** Treat input without a closing `---` as having no front matter, keeping the whole text in `content`
- **Breaking:** Remove the built-in cache: the `cache` option, `matter.cache` and `matter.clearCache()`
- **Breaking:** Update `js-yaml` to v5, which follows the YAML 1.2 core schema
  - Dates are strings instead of `Date` objects
  - Merge keys (`<<`) are not expanded
  - Binary integers such as `0b11` are strings
  - Front matter with `!!binary`, `!!set`, `!!omap` or `!!pairs`, or with a list or mapping as a key, is invalid, so `data` is empty

## v0.5.0

- Always return an object in `data`, using an empty object for missing, empty, invalid, or non-mapping front matter
- Fix parsing empty front matter blocks
- Only recognize `---` as a closing delimiter when it occupies a complete line
- Add TypeScript parser regression tests with Jest

## v0.4.0

- Make the built-in cache opt-in with `cache: true`
- Strip comment-only front matter blocks correctly
- Support CRLF front matter delimiters
- Support BOM-prefixed Markdown input

## v0.3.0

- Make the process much faster the second time around with cache
- 1.2 times faster by changing process from array-based to string-based

## v0.2.1

- Add JSDoc

## v0.2.0

- Rewrite with TypeScript

## v0.1.0

- First release
