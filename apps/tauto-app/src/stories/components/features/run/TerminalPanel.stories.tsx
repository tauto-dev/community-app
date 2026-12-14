import type { Meta, StoryObj } from '@storybook/react';
import { MantineProvider } from '@mantine/core';
import '@mantine/core/styles.css';
import { TerminalPanel } from '@/components/features/entity/run/TerminalPanel';
import { classifyLines, classifyClusterLine } from '@/components/features/entity/run/log-parser';

/**
 * Visual self-check for the Ansible line classifier (`log-parser.ts`).
 * Exercises every `ParsedLine.kind` — including the debug/notified/retrying
 * kinds and the rescued/ignored recap fix — so new color rules are
 * eyeballed here instead of via a unit test (this repo has none).
 */

const CONTAINER_SAMPLE = `PLAY [Deploy web tier] *********************************************
TASK [Gathering Facts] *********************************************
ok: [web01]
TASK [nginx : install package] *************************************
changed: [web01]
TASK [nginx : configure] (item=nginx.conf) ***************************
ok: [web01] => (item=nginx.conf)
TASK [debug] **********************************************************
ok: [web01] => {
    "msg": "deployment complete"
}
NOTIFIED HANDLER [nginx : restart nginx] for web01
TASK [app : ensure service running] ***********************************
FAILED - RETRYING: ensure service running (3 retries left).
skipping: [web02]
included: [roles/common/tasks/main.yml for web01]
fatal: [web03]: FAILED! => {
    "msg": "Connection timed out"
}
unreachable: [web04]
[DEPRECATION WARNING]: This feature will be removed. This feature will be removed in a future release.
[WARNING]: Consider using the yum module rather than command.
--- before
+++ after
-old line removed
+new line added
PLAY RECAP *************************************************************
web01                      : ok=5    changed=2    unreachable=0    failed=0    skipped=1    rescued=0    ignored=0
web02                      : ok=3    changed=0    unreachable=0    failed=0    skipped=1    rescued=1    ignored=1
Just a normal plain output line with no special meaning.`;

const CLUSTER_SAMPLE = `Cluster events:
Reason: PodInitializing
Normal   Pulling   Pulling image "nginx:1.25"
Warning  Evicted   Pod evicted due to node pressure
Error    Failed    Back-off restarting failed container`;

const meta: Meta<typeof TerminalPanel> = {
  title: 'Features/Run/TerminalPanel',
  component: TerminalPanel,
  decorators: [
    (Story) => (
      <MantineProvider>
        <div style={{ height: 480, background: 'var(--terminal-bg)', position: 'relative' }}>
          <Story />
        </div>
      </MantineProvider>
    ),
  ],
  tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof TerminalPanel>;

export const ContainerOutput: Story = {
  args: {
    lines: classifyLines(CONTAINER_SAMPLE),
    search: '',
    autoScroll: false,
    isEmpty: false,
    isLive: false,
    emptyIcon: null,
    emptyLabel: '',
    viewportRef: { current: null },
  },
};

export const ClusterEvents: Story = {
  args: {
    lines: CLUSTER_SAMPLE.split('\n').map(classifyClusterLine),
    search: '',
    autoScroll: false,
    isEmpty: false,
    isLive: false,
    emptyIcon: null,
    emptyLabel: '',
    viewportRef: { current: null },
  },
};
