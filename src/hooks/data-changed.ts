type Listener = () => void;

/** `mayAsk` allows asking for permission to show notifications. */
interface Write {
  mayAsk: boolean;
}

const listeners = new Set<Listener>();
const writeListeners = new Set<(write: Write) => void>();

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

/** Reports a finished write, so reminders can catch up. It does not reload the screen. */
export function notifyWritten(write: Write = { mayAsk: false }): void {
  writeListeners.forEach((listener) => listener(write));
}

export function onWritten(listener: (write: Write) => void): () => void {
  writeListeners.add(listener);
  return () => {
    writeListeners.delete(listener);
  };
}
