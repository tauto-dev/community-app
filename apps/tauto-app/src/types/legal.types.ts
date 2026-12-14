import type { ReactNode } from 'react';

/** Languages every legal document is published in. French prevails for
 * consumers in France (loi Toubon); English is the default reading version. */
export type LegalLang = 'en' | 'fr';

export interface LegalSection {
  /** Anchor id, stable across languages so deep links survive a toggle. */
  id: string;
  title: string;
  body: ReactNode;
}

export interface LegalDocContent {
  title: string;
  /** One sentence for the hub index and the meta description. */
  summary: string;
  sections: LegalSection[];
}

export interface LegalDoc {
  slug: string;
  /** ISO date of the last substantive change; doubles as the document version. */
  updatedAt: string;
  content: Record<LegalLang, LegalDocContent>;
}
