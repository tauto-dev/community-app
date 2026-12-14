import { notFound } from 'next/navigation';

/**
 * Catch-all route for unmatched paths under a namespace.
 * Triggers the nearest not-found.tsx boundary.
 */
export default function CatchAllPage() {
  notFound();
}
