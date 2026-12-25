import matter from '../src/index';

describe('matter', () => {
  test('returns empty content and data for an empty input', () => {
    expect(matter('')).toEqual({
      content: '',
      data: {},
    });
  });

  test('returns empty data when front matter is absent', () => {
    expect(matter('Markdown content.')).toEqual({
      content: 'Markdown content.',
      data: {},
    });
  });

  test('parses mapping front matter', () => {
    expect(matter('---\ntitle: Front Matter\nemoji: 🚀\n---\nContent.')).toEqual({
      content: 'Content.',
      data: { title: 'Front Matter', emoji: '🚀' },
    });
  });

  test('parses an empty front matter block', () => {
    expect(matter('---\n---\nContent.')).toEqual({
      content: 'Content.',
      data: {},
    });
  });

  test('returns empty data for comment-only front matter', () => {
    expect(matter('---\n# comment\n---\nContent.')).toEqual({
      content: 'Content.',
      data: {},
    });
  });

  test('returns empty data for invalid YAML', () => {
    expect(matter('---\ninvalid: [\n---\nContent.')).toEqual({
      content: 'Content.',
      data: {},
    });
  });

  test('returns empty data when YAML is not a mapping', () => {
    expect(matter('---\n- first\n- second\n---\nContent.')).toEqual({
      content: 'Content.',
      data: {},
    });
    expect(matter('---\nscalar\n---\nContent.')).toEqual({
      content: 'Content.',
      data: {},
    });
  });

  test('only treats a complete delimiter line as the closing delimiter', () => {
    expect(matter('---\ntitle: Front Matter\n---not-a-delimiter\n---\nContent.')).toEqual({
      content: 'Content.',
      data: {},
    });
  });

  test.each([
    '---\n\n# Heading\n\nContent.\n',
    '---\ntitle: a\n',
    '---\ntitle: a\n----\nContent.',
    '---\ntitle: a\n---foo\nContent.',
    '---\ntitle: a\n ---\nContent.',
    '---',
    '---\n',
  ])('keeps the content when the front matter is not closed: %j', (markdown) => {
    expect(matter(markdown)).toEqual({ content: markdown, data: {} });
  });

  test.each([
    '--- \ntitle: a\n---\nContent.',
    '---\ntitle: a\n--- \nContent.',
    '---\t\ntitle: a\n---\t \nContent.',
    '--- \r\ntitle: a\r\n--- \r\nContent.',
  ])('allows spaces and tabs after delimiters: %j', (markdown) => {
    expect(matter(markdown)).toEqual({ content: 'Content.', data: { title: 'a' } });
  });

  test('allows spaces after a closing delimiter at the end of the input', () => {
    expect(matter('---\ntitle: a\n--- ')).toEqual({ content: '', data: { title: 'a' } });
  });

  test('does not treat Unicode line separators as line breaks', () => {
    const markdown = '---\ntitle: a\u2028---\nContent.';
    expect(matter(markdown)).toEqual({ content: markdown, data: {} });
  });

  test('parses many blank lines in linear time', () => {
    const start = performance.now();
    expect(matter(`---\n${'\n'.repeat(100_000)}title: a\n---\n`).data).toEqual({ title: 'a' });
    expect(performance.now() - start).toBeLessThan(1000);
  });

  test('supports CRLF delimiters and a BOM', () => {
    expect(matter('\uFEFF---\r\ntitle: Front Matter\r\n---\r\nContent.')).toEqual({
      content: 'Content.',
      data: { title: 'Front Matter' },
    });
  });
});
