/**
 * Invitation Context - Refactored
 * Optimized with memoization and proper typing
 */

'use client';

import { createContext, useContext, useMemo, ReactNode } from 'react';
import type { InvitationContextValue } from '@/types/entities/invitation.types';

const InvitationContext = createContext<InvitationContextValue | undefined>(undefined);

interface InvitationProviderProps {
  children: ReactNode;
  pendingInvitationsCount: number;
}

export function InvitationProvider({ 
  children, 
  pendingInvitationsCount 
}: InvitationProviderProps) {
  const value = useMemo<InvitationContextValue>(
    () => ({
      pendingInvitationsCount,
      refresh: async () => {
        // This will be implemented when we add client-side data fetching
        // For now, it's a no-op since we're using Server Components
      },
    }),
    [pendingInvitationsCount]
  );

  return (
    <InvitationContext.Provider value={value}>
      {children}
    </InvitationContext.Provider>
  );
}

/**
 * Hook to access invitation context
 */
export function useInvitations(): InvitationContextValue {
  const context = useContext(InvitationContext);
  
  if (context === undefined) {
    throw new Error('useInvitations must be used within InvitationProvider');
  }
  
  return context;
}
