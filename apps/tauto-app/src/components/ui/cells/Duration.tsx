'use client';

import { Badge, Tooltip } from '@mantine/core';
import { HiOutlineClock } from 'react-icons/hi';
import { formatDuration } from '@/lib/utils/duration';

export default function DurationCell({
  value,
  entity,
}: {
  value?: number | null;
  entity?: Record<string, unknown>;
}) {
  const isRunning = entity?.status === 'running';

  if (isRunning) {
    return (
      <span
        className="inline-flex rounded-full motion-safe:animate-ring-pulse"
        role="status"
        aria-label="Run in progress"
      >
        <Badge
          variant="light"
          size="md"
          radius="md"
          style={{
            color: 'var(--color-status-running)',
            backgroundColor: 'var(--color-status-running-bg)',
            borderColor: 'var(--color-status-running-border)',
          }}
        >
          <HiOutlineClock size={13} className="motion-safe:animate-breathe" />
        </Badge>
      </span>
    );
  }

  const queueDuration = entity?.queue_duration_seconds as number | null | undefined;
  const label = formatDuration(value);

  const hasQueue = queueDuration != null && queueDuration > 0 && value != null;
  const execTime = hasQueue ? Math.max(0, value! - queueDuration!) : null;

  const tooltipLabel = hasQueue
    ? `${formatDuration(execTime)} exec · ${formatDuration(queueDuration)} queued`
    : undefined;

  const badge = (
    <Badge
      variant="light"
      color="blue"
      size="md"
      radius="md"
      leftSection={<HiOutlineClock size={13} />}
      style={{ fontVariantNumeric: 'tabular-nums', cursor: hasQueue ? 'help' : 'default' }}
    >
      {label}
    </Badge>
  );

  if (!hasQueue) return badge;

  return (
    <Tooltip label={tooltipLabel} withArrow position="top" openDelay={200}>
      {badge}
    </Tooltip>
  );
}
