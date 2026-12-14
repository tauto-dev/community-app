import { HiOutlineClock, HiOutlineStatusOnline, HiOutlineUser } from 'react-icons/hi';
import { HiOutlineServerStack } from 'react-icons/hi2';
import { LocalTime } from '@/components/ui/data-display/LocalTime';
import { RunnedByCell } from '@/components/ui/cells/RunCells';
import { runnerLabel } from '@/components/ui/cells/runner';
import { formatElapsed } from '@/lib/utils/helpers';
import type { Run } from '@/types';
import { isTerminalStatus } from './log-utils';
import type { useRunLogs } from './useRunLogs';

type RunLogs = ReturnType<typeof useRunLogs>;

/** The hero header's facts: who asked, when, on which runner, and for how long. */
export function runSummaryItems(run: Run, logs: RunLogs) {
  return [
    {
      label: 'Requested by',
      // A workflow's play run links back to the workflow run that started it.
      value: run.runnedBy?.startsWith('workflow:') ? <RunnedByCell value={run.runnedBy} /> : run.runnedBy,
      icon: <HiOutlineUser size={18} />,
      color: 'blue',
    },
    {
      label: 'Requested at',
      value: <LocalTime value={run.runnedAt} options={{ dateStyle: 'medium', timeStyle: 'medium' }} />,
      icon: <HiOutlineClock size={18} />,
      color: 'grape',
    },
    {
      label: 'Runner',
      value: runnerLabel(run.execution_target, run.runner_name) ?? 'Pending assignment',
      icon: <HiOutlineServerStack size={18} />,
      color: run.execution_target === 'customer' ? 'blue' : 'violet',
    },
    {
      label: logs.isLive ? logs.phaseLabel : 'Final runtime',
      value: formatElapsed(logs.isLive ? logs.phaseMs : logs.elapsedMs),
      icon: <HiOutlineStatusOnline size={18} />,
      color: logs.isPending ? 'yellow' : logs.isLive ? 'violet' : 'gray',
    },
  ];
}

/** A play that locks `limit` refuses the rerun, so don't offer it. */
export function canRerunFailed(run: Run, logs: RunLogs) {
  return Boolean(
    run.play &&
      isTerminalStatus(logs.currentStatus) &&
      !logs.isMutating &&
      !run.play_locked_launch_options?.includes('limit'),
  );
}
