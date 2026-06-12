import { parseArgs } from "node:util";

import { slugifyMany } from "./slug.ts";

const USAGE = `Usage: slugify <title...> [options]

Turn titles into URL slugs. Multiple titles are slugged in order and
collisions inside the batch get numeric suffixes.

Options:
  --max <n>      Maximum slug length in characters (0 disables the cap)
  --sep <text>   Separator between words (default "-")
  --keep-case    Preserve letter case instead of lowercasing
  --json         Print a JSON array instead of one slug per line
  --help         Print this message
`;

function parseMax(raw: string | undefined): number | null {
  if (raw === undefined) {
    return 0;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    return null;
  }
  return value;
}

export function run(
  argv: string[],
  stdout: (text: string) => void,
  stderr: (text: string) => void,
): number {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv,
      allowPositionals: true,
      options: {
        max: { type: "string" },
        sep: { type: "string" },
        "keep-case": { type: "boolean" },
        json: { type: "boolean" },
        help: { type: "boolean" },
      },
    });
  } catch (error) {
    stderr(`${(error as Error).message}\n`);
    return 2;
  }

  const { values, positionals } = parsed;
  if (values.help) {
    stdout(USAGE);
    return 0;
  }
  if (positionals.length === 0) {
    stderr(USAGE);
    return 2;
  }

  const maxLength = parseMax(values.max);
  if (maxLength === null) {
    stderr(`invalid --max value: ${values.max}\n`);
    return 1;
  }

  const separator = values.sep ?? "-";
  if (separator.length === 0) {
    stderr("invalid --sep value: must not be empty\n");
    return 1;
  }

  const slugs = slugifyMany(positionals, {
    maxLength,
    separator,
    lowercase: !values["keep-case"],
  });

  if (values.json) {
    stdout(`${JSON.stringify(slugs)}\n`);
  } else {
    stdout(`${slugs.join("\n")}\n`);
  }
  return 0;
}

process.exitCode = run(
  process.argv.slice(2),
  (text) => process.stdout.write(text),
  (text) => process.stderr.write(text),
);
