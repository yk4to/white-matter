import * as fc from 'fast-check';
import { dump } from 'js-yaml';
import matter from '../src/index';

const params = { numRuns: 10_000 };

const fragment = fc.constantFrom(
  '---', '--- ', '---\t', '----', '---x', ' ---', '-', '\n', '\n', '\n', '\r\n', '\r', '\u2028', '\u2029',
  '\uFEFF', '\0', ' ', '\t', 'a: 1', 'title: a: b', '- a', '# c', '[', '}', '"', '|', '&a', '*a', '!!set',
  '<<: *a', '? ', '...', '__proto__: {x: 1}', '\ud800', 'text',
);
const line = fc.constantFrom(
  'a: 1', 'b: x', 'c: |', '  text', 'd: {e: 2}', 'title: a: b', '# c', '', 'f: "x', 'g: \u2028---', 'h: x\r---',
  'i: &i {p: 1}', 'j: *i', 'k: *z', '- a', 'constructor: 1', '__proto__: {x: 1}', '? [a]', ' ---', '----',
);
const lineBreak = fc.constantFrom('\n', '\r\n');
const fragments = fc.array(fragment, { maxLength: 20 }).map((parts) => parts.join(''));
const closed = fc
  .tuple(
    fc.constantFrom('', '\uFEFF'),
    fc.constantFrom('---\n', '--- \n', '---\t\r\n'),
    fc.array(fc.tuple(line, lineBreak).map((parts) => parts.join('')), { maxLength: 7 }),
    fc.constantFrom('---\n', '---  \n', '---\t\r\n'),
    fragments,
  )
  .map(([bom, open, lines, close, rest]) => bom + open + lines.join('') + close + rest);
const markdown = fc.oneof(
  closed,
  fragments,
  fragments.map((text) => `---\n${text}`),
  fc.string({ unit: 'binary' }),
);

const stripBom = (text: string) => text.replace(/^\uFEFF/, '');

const contentByLine = (text: string): string => {
  const lines = stripBom(text).split(/(?<=\n)/);
  const isDelimiter = (value: string) => /^---[ \t]*$/.test(value.replace(/\r?\n$/, ''));
  if (!lines[0].endsWith('\n') || !isDelimiter(lines[0])) {
    return lines.join('');
  }
  const close = lines.findIndex((value, index) => index > 0 && isDelimiter(value));
  return close === -1 ? lines.join('') : lines.slice(close + 1).join('');
};

describe('matter with random input', () => {
  test('returns a string and a plain object without throwing', async () => {
    await fc.assert(
      fc.property(markdown, (text) => {
        const { content, data } = matter(text);
        expect(stripBom(text).endsWith(content)).toBe(true);
        expect([Object.prototype, null]).toContain(Object.getPrototypeOf(data));
      }),
      params,
    );
  });

  test('finds the same delimiters as a line-by-line search', async () => {
    await fc.assert(
      fc.property(markdown, (text) => {
        expect(matter(text).content).toBe(contentByLine(text));
      }),
      params,
    );
  });

  test('returns the same result for the same input', async () => {
    await fc.assert(
      fc.property(markdown, (text) => {
        expect(matter(text)).toEqual(matter(text));
      }),
      params,
    );
  });

  test('reads back dumped data and content', async () => {
    const value = fc.oneof(
      fc.string({ unit: 'grapheme' }),
      fc.integer(),
      fc.boolean(),
      fc.constant(null),
      fc.array(fc.string(), { maxLength: 3 }),
    );
    const key = fc.string({ minLength: 1 }).filter((name) => name !== '__proto__');
    await fc.assert(
      fc.property(
        fc.dictionary(key, value, { minKeys: 1, maxKeys: 5, noNullPrototype: true }),
        fc.string({ unit: 'binary' }),
        (data, content) => {
          expect(matter(`---\n${dump(data)}---\n${content}`)).toEqual({ content, data });
        },
      ),
      params,
    );
  });
});
