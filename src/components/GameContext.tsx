'use client';

import { createContext, useContext } from 'react';

export interface GameInfo {
  id: string;
  icons: boolean;
}

export const GameContext = createContext<GameInfo | null>(null);

export function useGame(): GameInfo | null {
  return useContext(GameContext);
}
