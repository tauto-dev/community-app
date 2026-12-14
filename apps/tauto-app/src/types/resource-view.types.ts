/** Which view resources open in: the form/table, or the visual canvas. */
export const RESOURCE_VIEWS = ['form', 'visual'] as const;
export type ResourceView = (typeof RESOURCE_VIEWS)[number];
export const DEFAULT_RESOURCE_VIEW: ResourceView = 'form';

export const isResourceView = (value: unknown): value is ResourceView =>
  typeof value === 'string' && (RESOURCE_VIEWS as readonly string[]).includes(value);
