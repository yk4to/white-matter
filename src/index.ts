import yaml from 'js-yaml';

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

const parseMatter = (markdown: string): MatterResult => {
  const open = '---';
  const normalizedMarkdown =
    markdown.charCodeAt(0) === 0xFEFF ? markdown.slice(1) : markdown;

  // If there's no front matter, return the original Markdown and empty data.
  if (!normalizedMarkdown.startsWith(open)) {
    return { content: normalizedMarkdown, data: {} };
  }

  const lineBreak = normalizedMarkdown.startsWith('\r\n', open.length)
    ? '\r\n'
    : '\n';
  if (!normalizedMarkdown.startsWith(lineBreak, open.length)) {
    return { content: normalizedMarkdown, data: {} };
  }

  const str = normalizedMarkdown.slice(open.length + lineBreak.length);
  const len = str.length;
  let closeIndex = findClosingDelimiter(str, open, lineBreak);
  if (closeIndex === -1) {
    closeIndex = len;
  }
  const frontMatter = str.slice(0, closeIndex);

  let content = '';
  if (closeIndex !== len) {
    content = str.slice(closeIndex + open.length);
    if (content[0] === '\r') {
      content = content.slice(1);
    }
    if (content[0] === '\n') {
      content = content.slice(1);
    }
  }

  const block = frontMatter.replace(/^\s*#[^\n]+/gm, '').trim();
  if (block === '') {
    return { content, data: {} };
  }

  try {
    const parsedData = yaml.load(frontMatter);
    return { content, data: isMatterData(parsedData) ? parsedData : {} };
  } catch (err) {
    return { content, data: {} };
  }
};

const findClosingDelimiter = (
  markdown: string,
  delimiter: string,
  lineBreak: string,
): number => {
  const first = markdown.indexOf(lineBreak + delimiter);
  let index = markdown.startsWith(delimiter)
    ? 0
    : first === -1
      ? -1
      : first + lineBreak.length;

  while (index !== -1) {
    const afterDelimiter = index + delimiter.length;
    if (
      (index === 0 || markdown.slice(index - lineBreak.length, index) === lineBreak) &&
      (afterDelimiter === markdown.length || markdown.startsWith(lineBreak, afterDelimiter))
    ) {
      return index;
    }

    const next = markdown.indexOf(lineBreak + delimiter, index + delimiter.length);
    index = next === -1 ? -1 : next + lineBreak.length;
  }

  return -1;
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
