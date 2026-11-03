import { createContext, useContext } from 'react';

export const SplashContext = createContext<{ replay: () => void }>({
  replay: () => {},
});

export function useSplash() {
  return useContext(SplashContext);
}
