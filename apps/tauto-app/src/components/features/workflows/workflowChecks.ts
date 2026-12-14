/**
 * What the API refuses on save (api/tenant/services/workflow_graph.py), checked
 * while editing: a link to itself, two links between the same steps, a loop, a
 * play step without a play. The API stays the authority; this only says it sooner.
 */
import type { SurveyAnswers, SurveyQuestion, WorkflowEdgeInput, WorkflowNode } from "@/types";
import { missingAnswers } from "@/components/ui/forms/surveyAnswers";

export interface Problem {
  message: string;
  /** The step the problem is about, to select it. */
  node?: string;
  /** The link the problem is about (`source->target`). */
  edge?: string;
}

export const edgeId = (e: Pick<WorkflowEdgeInput, "source" | "target">) => `${e.source}->${e.target}`;

/** True when *to* can be reached from *from* following the links. */
function reaches(edges: WorkflowEdgeInput[], from: string, to: string): boolean {
  const next = new Map<string, string[]>();
  for (const e of edges) next.set(e.source, [...(next.get(e.source) ?? []), e.target]);
  const seen = new Set<string>();
  const stack = [from];
  while (stack.length) {
    const key = stack.pop()!;
    if (key === to) return true;
    if (seen.has(key)) continue;
    seen.add(key);
    stack.push(...(next.get(key) ?? []));
  }
  return false;
}

/** Why *source* -> *target* can't be added, or null when it can. */
export function linkRefusal(edges: WorkflowEdgeInput[], source: string, target: string): string | null {
  if (!source || !target) return "Pick both steps";
  if (source === target) return "A step can't link to itself";
  if (edges.some((e) => e.source === source && e.target === target)) return "These steps are already linked";
  if (reaches(edges, target, source)) return "This link would make a loop";
  return null;
}

export const canLink = (edges: WorkflowEdgeInput[], source: string, target: string) =>
  linkRefusal(edges, source, target) === null;

/** The first pair of steps that can still be linked, in step order; null when none. */
export function firstFreePair(keys: string[], edges: WorkflowEdgeInput[]): [string, string] | null {
  for (const source of keys) {
    for (const target of keys) {
      if (canLink(edges, source, target)) return [source, target];
    }
  }
  return null;
}

/** Steps with no link into them: they start when the workflow runs. */
export function startKeys(nodes: WorkflowNode[], edges: WorkflowEdgeInput[]): Set<string> {
  const targets = new Set(edges.map((e) => e.target));
  return new Set(nodes.filter((n) => !targets.has(n.key)).map((n) => n.key));
}

/** Everything the API would refuse in this graph, each naming its step or link. */
export function problems(
  nodes: WorkflowNode[],
  edges: WorkflowEdgeInput[],
  /** A loaded play's survey; unknown plays are the API's to check. */
  surveyOf: (play: string) => SurveyQuestion[] | undefined = () => undefined
): Problem[] {
  const found: Problem[] = [];
  const keys = new Set<string>();
  for (const n of nodes) {
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(n.key)) {
      found.push({ node: n.key, message: `Step key "${n.key}" may only use letters, digits, - and _` });
    } else if (keys.has(n.key)) {
      found.push({ node: n.key, message: `Two steps use the key "${n.key}"` });
    }
    keys.add(n.key);
    // Whether the play still exists is the API's to say: the page loads only some of them.
    if (n.kind === "play" && !n.play) found.push({ node: n.key, message: `Step ${n.key} needs a play` });
    // A step runs unattended: nobody is there to answer its play's survey.
    const survey = n.kind === "play" && n.play ? surveyOf(n.play) : undefined;
    const missing = survey
      ? missingAnswers(survey, (n.overrides?.survey_answers ?? {}) as SurveyAnswers)
      : [];
    if (missing.length) {
      found.push({ node: n.key, message: `Step ${n.key}: answer the survey (${missing.join(", ")})` });
    }
  }
  const seen: WorkflowEdgeInput[] = [];
  for (const e of edges) {
    const id = edgeId(e);
    if (!keys.has(e.source) || !keys.has(e.target)) {
      found.push({ edge: id, message: `Link ${e.source} → ${e.target} names a step that doesn't exist` });
      continue;
    }
    const refusal = linkRefusal(seen, e.source, e.target);
    if (refusal) found.push({ edge: id, message: `Link ${e.source} → ${e.target}: ${refusal.toLowerCase()}` });
    else seen.push(e);
  }
  return found;
}
