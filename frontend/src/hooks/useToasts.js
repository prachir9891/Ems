import { useCallback, useState } from 'react';

let nextId = 0;

/** Minimal toast queue: push(message, type) and auto-dismiss after a delay. */
export function useToasts(timeout = 3800) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, type = 'info') => {
      const id = (nextId += 1);
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => dismiss(id), timeout);
    },
    [dismiss, timeout],
  );

  return { toasts, push, dismiss };
}
