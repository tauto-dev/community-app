import { Container, MantineProvider } from '@mantine/core';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { createTautoTheme } from '../src/theme';

const size = (s: 'xl' | 'md') => {
  const { getByText } = render(
    <MantineProvider theme={createTautoTheme()}>
      <Container size={s}>{s}</Container>
    </MantineProvider>,
  );
  return getByText(s).style.getPropertyValue('--container-size');
};

describe('Container (theme)', () => {
  it('page-level xl fills the main area; smaller sizes keep their width', () => {
    expect(size('xl')).toBe('100%');
    expect(size('md')).not.toBe('100%');
  });
});
