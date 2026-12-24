const LIST_MARKER = /^(?:[-*•]|\d+[.)])\s+/;

/**
 * Turns pasted text into unit names, one per line. Drops blank lines, list
 * markers such as "1." or "-", and names that are repeated or already exist.
 */
export function parseUnitList(text: string, existingNames: string[] = []): string[] {
  const seen = new Set(existingNames.map((name) => name.toLowerCase()));
  const names: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const name = line.trim().replace(LIST_MARKER, '').trim();
    const key = name.toLowerCase();
    if (!name || seen.has(key)) continue;
    seen.add(key);
    names.push(name);
  }
  return names;
}
