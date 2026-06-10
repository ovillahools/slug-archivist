// Core slug helpers: transliteration, normalisation, length caps, collisions.

export interface SlugOptions {
  maxLength?: number;
  separator?: string;
  lowercase?: boolean;
}

const EXTRA_MAP: Record<string, string> = {
  "ß": "ss",
  "æ": "ae",
  "Æ": "ae",
  "ø": "o",
  "Ø": "o",
  "œ": "oe",
  "Œ": "oe",
  "đ": "d",
  "Đ": "d",
  "ł": "l",
  "Ł": "l",
  "þ": "th",
  "Þ": "th",
  "ð": "d",
  "Ð": "d",
};

export function transliterate(input: string): string {
  let out = "";
  for (const char of input.normalize("NFKD")) {
    const mapped = EXTRA_MAP[char];
    if (mapped !== undefined) {
      out += mapped;
      continue;
    }
    if (/\p{M}/u.test(char)) {
      continue;
    }
    out += char;
  }
  return out;
}

function trimSeparator(value: string, separator: string): string {
  let start = 0;
  let end = value.length;
  while (start < end && value.startsWith(separator, start)) {
    start += separator.length;
  }
  while (end > start && value.endsWith(separator, end)) {
    end -= separator.length;
  }
  return value.slice(start, end);
}

function resolveSeparator(separator: string | undefined): string {
  return separator !== undefined && separator.length > 0 ? separator : "-";
}

export function slugify(input: string, options: SlugOptions = {}): string {
  const separator = resolveSeparator(options.separator);
  const maxLength = Math.max(0, Math.trunc(options.maxLength ?? 0));
  const lowercase = options.lowercase ?? true;

  let text = transliterate(input);
  if (lowercase) {
    text = text.toLowerCase();
  }
  text = text.replace(/['\u2019]/g, "");
  text = text.replace(/[^A-Za-z0-9]+/g, "-");
  text = trimSeparator(text, "-");
  if (separator !== "-") {
    text = text.split("-").join(separator);
  }
  if (maxLength > 0 && text.length > maxLength) {
    text = text.slice(0, maxLength);
    text = trimSeparator(text, separator);
  }
  return text;
}

export function uniqueSlug(base: string, taken: Iterable<string> = [], separator = "-"): string {
  const used = new Set<string>(taken);
  if (!used.has(base)) {
    return base;
  }
  let counter = 2;
  while (used.has(`${base}${separator}${counter}`)) {
    counter += 1;
  }
  return `${base}${separator}${counter}`;
}

export function slugifyMany(inputs: string[], options: SlugOptions = {}): string[] {
  const separator = resolveSeparator(options.separator);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const input of inputs) {
    const base = slugify(input, options);
    const slug = uniqueSlug(base, seen, separator);
    seen.add(slug);
    result.push(slug);
  }
  return result;
}
