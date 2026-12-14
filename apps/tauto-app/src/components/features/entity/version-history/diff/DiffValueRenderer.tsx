import { useMemo } from 'react';
import { Text } from '@mantine/core';
import { DIFF_LINE_WRAPPER_CLASS, type DiffSide } from './constants';
import type { ChangeKind, DiffToken } from './useDiffEngine';

interface Props {
  tokens: DiffToken[];
  side: DiffSide;
  emptyFallback: string;
  hoveredChangeId: string | null;
  focusedChangeId: string | null;
  onHoverChange: (id: string | null) => void;
  onFocusChange: (id: string) => void;
  registerChangeRef: (id: string, element: HTMLElement | null) => void;
}

function getLineMarker(changeKind: ChangeKind | undefined, side: DiffSide) {
  if (changeKind === 'addition') return '+';
  if (changeKind === 'deletion') return '-';
  if (changeKind === 'modified') return side === 'current' ? '+' : '-';
  return ' ';
}

function hasRenderableContent(tokens: DiffToken[]) {
  return tokens.some((token) => token.text !== '—' && token.text.length > 0);
}

export default function DiffValueRenderer({
  tokens,
  side,
  emptyFallback,
  hoveredChangeId,
  focusedChangeId,
  onHoverChange,
  onFocusChange,
  registerChangeRef,
}: Props) {
  const hasVisibleTokens = useMemo(
    () => hasRenderableContent(tokens),
    [tokens],
  );

  if (!hasVisibleTokens) {
    return (
      <Text size="sm" c="dimmed" className="font-mono">
        {emptyFallback}
      </Text>
    );
  }

  const sideAwareModifiedLineClass = side === 'current'
    ? 'bg-green-100 text-green-900 dark:bg-green-950/45 dark:text-green-100'
    : 'bg-red-100 text-red-900 dark:bg-red-950/45 dark:text-red-100';

  const whitespaceOnlyClass = side === 'current'
    ? 'bg-green-300/80 text-green-900 dark:bg-green-700/60 dark:text-green-100 rounded-sm px-[1px]'
    : 'bg-red-300/80 text-red-900 dark:bg-red-700/60 dark:text-red-100 rounded-sm px-[1px]';

  const modifiedSegmentClass = side === 'current'
    ? 'bg-green-300/80 dark:bg-green-700/60 rounded-sm'
    : 'bg-red-300/80 dark:bg-red-700/60 rounded-sm';

  const getTokenClasses = (changeKind?: ChangeKind) => {
    if (!changeKind) return 'bg-transparent text-content-muted dark:text-content-muted';
    if (changeKind === 'addition') {
      return 'bg-green-100 text-green-900 dark:bg-green-950/45 dark:text-green-100';
    }
    if (changeKind === 'deletion') {
      return 'bg-red-100 text-red-900 dark:bg-red-950/45 dark:text-red-100';
    }
    return sideAwareModifiedLineClass;
  };

  let lineNumber = 1;

  return (
    <div className={DIFF_LINE_WRAPPER_CLASS}>
      {tokens.map((token, index) => {
        const isHover = Boolean(token.changeId) && token.changeId === hoveredChangeId;
        const isFocused = Boolean(token.changeId) && token.changeId === focusedChangeId;
        const marker = getLineMarker(token.changeKind, side);
        const text = token.text.endsWith('\n') ? token.text.slice(0, -1) : token.text;
        const currentLineNumber = lineNumber;
        const lineCount = (token.text.match(/\n/g) ?? []).length || 1;
        lineNumber += lineCount;

        return (
          <div
            // token order is stable for a field render and suitable for deterministic keying.
            key={`${token.changeId ?? 'plain'}-${index}`}
            ref={(element) => {
              if (token.changeId) {
                registerChangeRef(token.changeId, element);
              }
            }}
            className={[
              'grid grid-cols-[44px_18px_1fr] items-start py-[2px] transition-all duration-150 border-b border-line/80 dark:border-line/80 last:border-b-0',
              getTokenClasses(token.changeKind),
              token.changeId ? 'cursor-pointer' : '',
              isHover ? 'brightness-[0.99] dark:brightness-110' : '',
              isFocused ? 'ring-1 ring-inset ring-blue-500/70 dark:ring-blue-400/80' : '',
            ].join(' ')}
            onMouseEnter={() => onHoverChange(token.changeId ?? null)}
            onMouseLeave={() => onHoverChange(null)}
            onClick={() => token.changeId && onFocusChange(token.changeId)}
            onKeyDown={(event) => {
              if (token.changeId && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                onFocusChange(token.changeId);
              }
            }}
            tabIndex={token.changeId ? 0 : -1}
            role={token.changeId ? 'button' : undefined}
            aria-label={token.changeId ? `Focus change ${token.changeId}` : undefined}
          >
            <span className="select-none text-right pr-2 text-content-muted dark:text-content-muted">{currentLineNumber}</span>
            <span className={[
              'select-none text-center',
              marker === '+' ? 'text-green-700 dark:text-green-300' : '',
              marker === '-' ? 'text-red-700 dark:text-red-300' : '',
              marker === ' ' ? 'text-content-muted dark:text-content-muted' : '',
            ].join(' ')}>{marker}</span>
            {token.changeKind === 'modified' ? (() => {
              const value = text || ' ';
              const start = token.highlightStart ?? token.whitespaceHighlightFrom ?? -1;
              const end = token.highlightEnd ?? value.length;
              if (start < 0 || start >= value.length || end <= start) {
                return <span className="whitespace-pre-wrap break-words pr-2">{value}</span>;
              }

              const prefix = value.slice(0, start);
              const changed = value.slice(start, end);
              const suffix = value.slice(end);
              const changedContent = token.whitespaceHighlightFrom !== undefined
                ? changed.replace(/ /g, '\u00A0').replace(/\t/g, '\u00A0\u00A0')
                : changed;

              return (
                <span className="whitespace-pre-wrap break-words pr-2">
                  <span>{prefix}</span>
                  <span className={token.whitespaceHighlightFrom !== undefined ? whitespaceOnlyClass : modifiedSegmentClass}>{changedContent}</span>
                  <span>{suffix}</span>
                </span>
              );
            })() : (
              <span className="whitespace-pre-wrap break-words pr-2">{text || ' '}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
