import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SUPPORT_EMAIL, SupportLink } from '../src/components/SupportLink';
import { wrap } from './render';

describe('SupportLink', () => {
  it.each([
    ['with a digest', 'abc123', 'Error%20abc123'],
    ['without a digest', undefined, 'Application%20error'],
  ])('mails support %s', (_name, digest, subject) => {
    wrap(<SupportLink digest={digest} />);

    expect(screen.getByRole('link', { name: 'Contact support' })).toHaveAttribute(
      'href',
      `mailto:${SUPPORT_EMAIL}?subject=${subject}`,
    );
  });
});
