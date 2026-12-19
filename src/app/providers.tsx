'use client';

import { useState, useCallback, ReactNode } from 'react';
import { AppContext } from '@/lib/store';
import { ProfileData } from '@/lib/types';

export function AppProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<ProfileData | null>(null);

  const setProfile = useCallback((p: ProfileData | null) => {
    setProfileState(p);
  }, []);

  return (
    <AppContext value={{ profile, setProfile }}>
      {children}
    </AppContext>
  );
}
