/** Invite and reset links carry their secret token as the last path segment. */
const SECRET_PATH = /(\/authentication\/(?:invite|reset)\/)[^/?#\s]+/g;

/** Replace the token in a path or URL, so it never reaches logs or error tracking. */
export const redactSecretPath = (value: string): string => value.replace(SECRET_PATH, '$1[redacted]');
