import type { Metadata } from 'next';

/** `generateMetadata` for `[name]` segments: tab title built from the entity name. */
export const nameTitle = (format: (name: string) => string) =>
  async ({ params }: { params: Promise<{ name: string }> }): Promise<Metadata> =>
    ({ title: format((await params).name) });
