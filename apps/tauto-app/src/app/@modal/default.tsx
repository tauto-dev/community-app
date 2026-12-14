/**
 * Default component for the root @modal parallel route slot.
 * 
 * Returns null to ensure the modal is NOT rendered when:
 * - The modal slot is inactive
 * - User navigates directly to a route (hard refresh/URL paste)
 * 
 * The modal only renders when navigating via Link (client-side navigation)
 * which activates an intercepting route.
 */
export default function Default() {
  return null;
}
