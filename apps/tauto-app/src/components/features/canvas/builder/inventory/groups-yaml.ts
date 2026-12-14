import { dump, load } from 'js-yaml';

/**
 * One inventory group, as the visual builder edits it. Same shape as the API's
 * `tenant/services/inventory_groups.py`: hosts are Tauto host names, children
 * are other groups here, and vars stay YAML text until the groups are saved.
 */
export interface InventoryGroup {
  name: string;
  hosts: string[];
  children: string[];
  vars: string;
}

type RawGroup = { hosts?: unknown; children?: unknown; vars?: unknown } | null;

/** Accepts the list form and Ansible's mapping form (`hosts: {web-1: }`). */
function names(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (value && typeof value === 'object') return Object.keys(value);
  return [];
}

/** The groups in *yaml*. Throws on YAML that is not a mapping of groups. */
export function parseGroups(yaml: string): InventoryGroup[] {
  if (!yaml.trim()) return [];
  const parsed = load(yaml);
  if (parsed == null) return [];
  if (typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Groups must be a YAML mapping of group names');
  }
  return Object.entries(parsed as Record<string, RawGroup>).map(([name, group]) => ({
    name,
    hosts: names(group?.hosts),
    children: names(group?.children),
    vars:
      group?.vars && typeof group.vars === 'object' && Object.keys(group.vars).length
        ? dump(group.vars).trimEnd()
        : '',
  }));
}

/** YAML for *groups* ("" for none). Throws when a group's vars are not a YAML mapping. */
export function dumpGroups(groups: InventoryGroup[]): string {
  const out: Record<string, Record<string, unknown>> = {};
  for (const group of groups) {
    const name = group.name.trim();
    if (!name) continue;
    const entry: Record<string, unknown> = {};
    if (group.hosts.length) entry.hosts = group.hosts;
    if (group.children.length) entry.children = group.children;
    if (group.vars.trim()) {
      const vars = load(group.vars);
      if (!vars || typeof vars !== 'object' || Array.isArray(vars)) {
        throw new Error(`Group '${name}': variables must be a YAML mapping`);
      }
      entry.vars = vars;
    }
    out[name] = entry;
  }
  return Object.keys(out).length ? dump(out, { flowLevel: 2 }).trimEnd() : '';
}
