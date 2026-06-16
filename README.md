# slug-archivist

`slug-archivist` turns archive titles into URL-safe slugs. It folds diacritics,
collapses punctuation, enforces an optional length cap, and appends numeric
suffixes when two titles in one batch would otherwise collide. The CLI is plain
TypeScript on top of Node built-ins.

## Quick start

```sh
node --experimental-strip-types src/cli.ts "Hello World" --max 40
```

```
hello-world
```

## Usage

```sh
node --experimental-strip-types src/cli.ts <title...> [options]
```

Titles are processed in order. Collisions inside a batch receive `-2`, `-3`,
and so on, using the active separator.

### Flags

| Flag | Value | Default | Meaning |
| --- | --- | --- | --- |
| `--max` | integer | `0` | Cap slug length; `0` disables the cap. |
| `--sep` | text | `-` | Separator inserted between words. |
| `--keep-case` | flag | off | Preserve letter case. |
| `--json` | flag | off | Print a JSON array. |
| `--help` | flag | off | Print usage and exit `0`. |

### Exit codes

| Code | Meaning |
| --- | --- |
| `0` | Slugs were produced, or help was printed. |
| `1` | A flag value was rejected, such as a negative `--max`. |
| `2` | Usage error: no titles, unknown flag, malformed arguments. |

## Sample session

```sh
node --experimental-strip-types src/cli.ts \
  "Café Überblick" "Café Überblick" "Log archive: 2024!" \
  --max 24 --sep _ --json
```

```json
["cafe_uberblick","cafe_uberblick_2","log_archive_2024"]
```

Without `--json` the same run prints one slug per line.

## Development and tests

```sh
node --test --experimental-strip-types tests/
```

The suite covers transliteration, punctuation cleanup, length caps, custom
separators, and collision suffixes. Sources live in `src/`, tests in `tests/`.

Repository: https://github.com/ovillahools/slug-archivist
