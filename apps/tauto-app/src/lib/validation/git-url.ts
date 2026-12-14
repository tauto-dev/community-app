export const GIT_REPOSITORY_URL_PATTERN =
  /^https:\/\/[^/\s?#]+\/[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+(?:\.git)?\/?$/;

// Browsers compile `pattern` with the `v` flag, where `/` and `-` must be
// escaped inside a character class — unescaped, the pattern is ignored.
export const GIT_REPOSITORY_URL_PATTERN_HTML =
  'https://[^\\/\\s?#]+/[A-Za-z0-9._\\-]+/[A-Za-z0-9._\\-]+(?:\\.git)?/?';

export const GIT_REPOSITORY_URL_MESSAGE =
  'Use format https://host/owner/repository(.git)';

export function isValidGitRepositoryURL(value: string): boolean {
  const normalized = value.trim();

  if (!normalized || normalized.length > 128 || /\s/.test(normalized)) {
    return false;
  }

  if (!GIT_REPOSITORY_URL_PATTERN.test(normalized)) {
    return false;
  }

  try {
    const parsed = new URL(normalized);
    return (
      parsed.protocol === 'https:'
      && !parsed.search
      && !parsed.hash
      && !parsed.username
      && !parsed.password
    );
  } catch {
    return false;
  }
}
