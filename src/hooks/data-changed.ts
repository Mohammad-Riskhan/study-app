type Listener = () => void;

const listeners = new Set<Listener>();

/** Tells the visible screen to reload after a write made outside it, such as undo. */
export function notifyDataChanged(): void {
  listeners.forEach((listener) => listener());
}

export function onDataChanged(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
