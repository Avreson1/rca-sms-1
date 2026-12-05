/**
 * Helpers for building PostgREST filters from user-supplied text.
 *
 * `.or()` takes one comma-separated expression, so an unescaped `,`, `(` or `"`
 * in a value would be read as extra conditions. `ilike` treats `%`, `_` and `\`
 * as pattern characters, so an "exact, case-insensitive" match needs them escaped.
 */

/** Escapes LIKE/ILIKE pattern metacharacters so the value matches literally. */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

/** Quotes a value for use inside an `.or()` expression, e.g. `name.eq.${orValue(x)}`. */
export function orValue(value: string): string {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}
