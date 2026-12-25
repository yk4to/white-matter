import { load } from 'js-yaml';

type MatterData = Record<string, unknown>;
type MatterResult = { content: string; data: MatterData; };

const OPENING_DELIMITER = /^---[ \t]*\r?\n/;
const CLOSING_DELIMITER = /^---[ \t]*(?:\r?\n|$)/m;

/**
  * Extracts the front matter and content from a markdown string.
  *
  * @param {string} markdown Markdown string to parse.
  * @returns {{ content: string, data: Record<string, unknown> }} The Markdown content and front matter data.
  */
const matter = (markdown: string): MatterResult => {
  const normalizedMarkdown =
    markdown.charCodeAt(0) === 0xFEFF ? markdown.slice(1) : markdown;

  const open = OPENING_DELIMITER.exec(normalizedMarkdown);
  if (!open) {
    return { content: normalizedMarkdown, data: {} };
  }

  const str = normalizedMarkdown.slice(open[0].length);
  const close = CLOSING_DELIMITER.exec(str);
  if (!close) {
    return { content: normalizedMarkdown, data: {} };
  }

  const frontMatter = str.slice(0, close.index);
  const content = str.slice(close.index + close[0].length);

  const block = frontMatter.replace(/^\s*#[^\n]+/gm, '').trim();
  if (block === '') {
    return { content, data: {} };
  }

  try {
    const parsedData = load(frontMatter);
    return { content, data: isMatterData(parsedData) ? parsedData : {} };
  } catch (err) {
    return { content, data: {} };
  }
};

const isMatterData = (value: unknown): value is MatterData => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
};

export default matter;
