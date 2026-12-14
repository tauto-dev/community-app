import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ActionSpinner, InlineLoader, LoadingState } from '../src/components/LoadingState';
import { wrap } from './render';

// A spinner alone says nothing to a screen reader (WCAG 4.1.3).
describe('loaders are status regions with a name', () => {
  it.each([
    ['LoadingState with a message', <LoadingState key="a" message="Loading runs" />, 'Loading runs'],
    ['LoadingState without a message', <LoadingState key="b" />, 'Loading'],
    ['InlineLoader', <InlineLoader key="c" />, 'Loading'],
    ['ActionSpinner', <ActionSpinner key="d" message="Saving" />, 'Saving'],
  ])('%s', (_name, element, text) => {
    wrap(element);

    expect(screen.getByRole('status')).toHaveTextContent(text);
  });
});
