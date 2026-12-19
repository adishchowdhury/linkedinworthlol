'use client';

import { createContext, useContext } from 'react';
import { ProfileData } from './types';

export type AppContextType = {
  profile: ProfileData | null;
  setProfile: (p: ProfileData | null) => void;
};

export const AppContext = createContext<AppContextType>({
  profile: null,
  setProfile: () => {},
});

export const useApp = () => useContext(AppContext);
