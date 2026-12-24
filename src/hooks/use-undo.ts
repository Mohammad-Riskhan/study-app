import { createContext, useContext } from 'react';

export interface UndoOffer {
  message: string;
  undo: () => Promise<void>;
}

export const UndoContext = createContext<(offer: UndoOffer) => void>(() => {});

/** Returns a function that shows a short message with an Undo button. */
export function useUndo() {
  return useContext(UndoContext);
}
