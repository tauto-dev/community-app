/** Host names with a pinned key: the first field of each non-comment line. */
export function pinnedHosts(knownHosts: string): string[] {
  return knownHosts
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/\s+/)[0] ?? line);
}
