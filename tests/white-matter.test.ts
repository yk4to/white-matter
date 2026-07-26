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

  test('supports CRLF delimiters and a BOM', () => {
    expect(matter('\uFEFF---\r\ntitle: Front Matter\r\n---\r\nContent.')).toEqual({
      content: 'Content.',
      data: { title: 'Front Matter' },
    });
  });

  test('returns cached results only when caching is enabled', () => {
    matter.clearCache();
    const uncached = matter('Markdown content.');
    expect(matter('Markdown content.')).not.toBe(uncached);

    const cached = matter('Markdown content.', { cache: true });
    expect(matter('Markdown content.', { cache: true })).toBe(cached);
  });
});
