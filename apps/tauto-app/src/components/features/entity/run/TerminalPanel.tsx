'use client';

import { useEffect } from 'react';
import { Loader, ScrollArea, Text } from '@mantine/core';
import type { ParsedLine } from './types';
import { lineClassName, highlightQuery } from './log-parser';

interface TerminalPanelProps {
  lines: ParsedLine[];
  search: string;
  autoScroll: boolean;
  isEmpty: boolean;
  isLive: boolean;
  emptyIcon: React.ReactNode;
  emptyLabel: string;
  viewportRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Scrollable terminal-style log panel with syntax highlighting.
 */
export function TerminalPanel({
  lines,
  search,
  autoScroll,
  isEmpty,
  isLive,
  emptyIcon,
  emptyLabel,
  viewportRef,
}: TerminalPanelProps) {
  useEffect(() => {
    if (!viewportRef.current || !autoScroll) return;
    viewportRef.current.scrollTo({ top: viewportRef.current.scrollHeight, behavior: 'auto' });
  }, [lines, autoScroll, viewportRef]);

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 h-full">
        {isLive ? (
          <>
            <span className="inline-flex h-3 w-3 rounded-full bg-brand-500 animate-pulse" />
            <Text size="sm" c="dimmed">Waiting for output…</Text>
          </>
        ) : (
          <>
            {emptyIcon}
            <Text size="sm" c="dimmed">{emptyLabel}</Text>
          </>
        )}
      </div>
    );
  }

  return (
    // data-lenis-prevent tells Lenis to not intercept wheel events inside
    // this scrollable area — prevents the page-scroll / inner-scroll conflict.
    <div data-lenis-prevent style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <ScrollArea
        h="100%"
        type="scroll"
        scrollbars="y"
        viewportRef={viewportRef}
        classNames={{ viewport: 'scrollbar-styled' }}
      >
        <pre
          className="p-4 font-mono text-[13px] leading-relaxed select-text"
          role="log"
          aria-live="off"
          aria-label="Log output"
          tabIndex={0}
        >
          {lines.map((line) => (
            <div
              key={line.number}
              className={`grid grid-cols-[48px_1fr] gap-3 rounded-sm px-1 hover:bg-white/[0.03] ${lineClassName(line.kind, line.loopItem)}`}
            >
              <span className="select-none text-right text-content-muted text-[12px] leading-relaxed tabular-nums">
                {line.number}
              </span>
              <span className="whitespace-pre-wrap break-words">
                {highlightQuery(line.raw, search).map((part, index) => (
                  <mark
                    key={`${line.number}-${index}`}
                    className={
                      part.match
                        ? 'rounded-sm bg-yellow-400/25 px-0.5 text-yellow-200 ring-1 ring-yellow-400/30'
                        : 'bg-transparent text-inherit'
                    }
                  >
                    {part.text || ' '}
                  </mark>
                ))}
              </span>
            </div>
          ))}
          {isLive && (
            <div
              role="status"
              aria-live="polite"
              aria-label="Run in progress — waiting for more output"
              className="grid grid-cols-[48px_1fr] gap-3 px-1 pt-1"
            >
              <span aria-hidden className="select-none" />
              <span className="flex items-center py-2">
                <Loader type="dots" size="sm" color="violet" />
              </span>
            </div>
          )}
        </pre>
      </ScrollArea>
    </div>
  );
}
