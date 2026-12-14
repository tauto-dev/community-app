import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@/test/render';
import ExternalSecretsSection from './ExternalSecretsSection';

const hidden = (container: HTMLElement) =>
  container.querySelector<HTMLInputElement>('input[name="input_sources"]');

describe('ExternalSecretsSection', () => {
  it('sends nothing on a form that never had the list, until a field is added', async () => {
    const { container } = render(
      <form>
        <ExternalSecretsSection credentialType="server" stores={['vault-prod']} initial={[]} send={false} />
      </form>
    );
    expect(hidden(container)).toBeNull();

    await userEvent.click(screen.getByRole('button', { name: 'Field' }));
    await userEvent.type(screen.getByLabelText(/Path/), 'app/db');

    expect(JSON.parse(hidden(container)!.value)).toEqual([
      { field: 'password', source: 'vault-prod', path: 'app/db', key: '', version: '' },
    ]);
  });

  it('sends an empty list when every field is removed from a saved credential', async () => {
    const { container } = render(
      <form>
        <ExternalSecretsSection
          credentialType="git"
          stores={['vault-prod']}
          initial={[{ field: 'token', source: 'vault-prod', path: 'git/ci', key: 'token', version: '' }]}
          send
        />
      </form>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Stop reading token from a store' }));
    expect(hidden(container)!.value).toBe('[]');
  });
});
