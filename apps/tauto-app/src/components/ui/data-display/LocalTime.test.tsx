import { act } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { LocalTime } from './LocalTime';

it('renders UTC on the server, then the local time without a hydration error', async () => {
  const iso = '2026-12-08T10:30:00';
  const ui = <p><LocalTime value={iso} /></p>;
  const div = document.createElement('div');
  div.innerHTML = renderToString(ui);
  expect(div.textContent).toBe('08/12/2026, 10:30:00');

  const onRecoverableError = vi.fn();
  await act(async () => void hydrateRoot(div, ui, { onRecoverableError }));
  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(div.textContent).toBe(new Date(`${iso}Z`).toLocaleString());
});
