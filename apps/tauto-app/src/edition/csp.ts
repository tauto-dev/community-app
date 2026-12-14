/**
 * Community edition of `./csp`: no payments, so the policy opens no payment
 * origin. Copied over `csp.ts` in the community export.
 */
export const PAYMENT_ORIGINS: { img: string[]; connect: string[]; frame: string[] } = {
  img: [],
  connect: [],
  frame: [],
};
