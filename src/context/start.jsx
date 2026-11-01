import { createContext, useContext } from 'react';

// true when the start animation is over. Home waits for it, so its train and score are not
// moving behind the start screen, where nobody can see them.
export const StartContext = createContext(true);

export function useStarted() {
  return useContext(StartContext);
}
