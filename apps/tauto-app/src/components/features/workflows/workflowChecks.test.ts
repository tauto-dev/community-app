import { describe, expect, it } from 'vitest';
import type { WorkflowEdgeInput, WorkflowNode } from '@/types';
import { canLink, firstFreePair, linkRefusal, problems, startKeys } from './workflowChecks';

const link = (source: string, target: string): WorkflowEdgeInput => ({ source, target, condition: 'success' });

describe('workflow checks', () => {
  const chain = [link('a', 'b'), link('b', 'c')];

  it('refuses a self-link, a second link between two steps, and a loop', () => {
    expect(linkRefusal(chain, 'a', 'a')).toMatch(/itself/);
    expect(linkRefusal(chain, 'a', 'b')).toMatch(/already linked/);
    expect(linkRefusal(chain, 'c', 'a')).toMatch(/loop/);
    expect(canLink(chain, 'a', 'c')).toBe(true); // a shortcut is no loop
  });

  it('offers the first pair still free, and none when all are taken', () => {
    expect(firstFreePair(['a', 'b'], [])).toEqual(['a', 'b']);
    expect(firstFreePair(['a', 'b'], [link('a', 'b')])).toBeNull(); // b -> a would loop
    expect(firstFreePair(['a', 'b', 'c'], chain)).toEqual(['a', 'c']);
  });

  it('names the steps nothing links into as the ones that start', () => {
    const nodes = ['a', 'b', 'c', 'd'].map((key) => ({ key, kind: 'approval' }) as WorkflowNode);
    expect([...startKeys(nodes, chain)]).toEqual(['a', 'd']);
  });

  it('lists what the API would refuse, naming the step or link', () => {
    const nodes = [
      { key: 'a', kind: 'play', play: 'deploy' },
      { key: 'b', kind: 'play', play: null },
      { key: 'bad key', kind: 'approval' },
    ] as WorkflowNode[];
    const found = problems(nodes, [link('a', 'b'), link('a', 'b'), link('b', 'a'), link('a', 'zz')]);

    expect(found.map((p) => p.node ?? p.edge)).toEqual(['b', 'bad key', 'a->b', 'b->a', 'a->zz']);
    expect(problems([{ key: 'a', kind: 'approval' } as WorkflowNode], [])).toEqual([]);
  });
});

describe('survey answers', () => {
  const survey = [{ variable: 'version', label: 'Version', type: 'text' as const, required: true }];
  const step = (answers?: Record<string, string>) =>
    ({ key: 'ship', kind: 'play', play: 'deploy', overrides: answers ? { survey_answers: answers } : null }) as WorkflowNode;
  const surveyOf = (play: string) => (play === 'deploy' ? survey : undefined);

  it('a step that runs unattended must answer its play survey', () => {
    expect(problems([step()], [], surveyOf)).toEqual([
      { node: 'ship', message: 'Step ship: answer the survey (Version)' },
    ]);
    expect(problems([step({ version: '1.4' })], [], surveyOf)).toEqual([]);
  });

  it('leaves a play it has not loaded to the API', () => {
    expect(problems([step()], [], () => undefined)).toEqual([]);
  });
});
