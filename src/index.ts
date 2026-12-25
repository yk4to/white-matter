import { load } from 'js-yaml';

type MatterData = Record<string, unknown>;
type MatterResult = { content: string; data: MatterData; };
type MatterOptions = { cache?: boolean; };
type Matter = ((markdown: string, options?: MatterOptions) => MatterResult) & {
  cache: Record<string, MatterResult>;
  clearCache: () => void;
};

/**
  * Extracts the front matter and content from a markdown string.
  *
  * @param {string} markdown Markdown string to parse.
  * @param {{ cache?: boolean }} [options] Parsing options.
  * @returns {{ content: string, data: Record<string, unknown> }} The Markdown content and front matter data.
  */
const matter = ((markdown: string, options: MatterOptions = {}): MatterResult => {
  // Avoid parsing an empty string while keeping data safe to access.
  if (markdown === '') {
    return { content: markdown, data: {} };
  }

  if (options.cache !== true) {
    return parseMatter(markdown);
  }

  const cached = matter.cache[markdown];
  if (cached) {
    return cached;
  } else {
    const parsed = parseMatter(markdown);
    matter.cache[markdown] = parsed;
    return parsed;
  }
}) as Matter;

const OPENING_DELIMITER = /^---[ \t]*\r?\n/;
const CLOSING_DELIMITER = /^---[ \t]*(?:\r?\n|$)/m;

const parseMatter = (markdown: string): MatterResult => {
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

matter.cache = Object.create(null) as Record<string, MatterResult>;
matter.clearCache = (): void => {
  matter.cache = Object.create(null) as Record<string, MatterResult>;
};

export default matter;
