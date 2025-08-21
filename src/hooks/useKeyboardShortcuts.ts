import { useEffect } from 'react';

export function useKeyboardShortcuts(callbacks: {
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
}) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey) {
        switch (event.key) {
          case 'z':
            if (event.shiftKey) {
              event.preventDefault();
              callbacks.onRedo();
            } else {
              event.preventDefault();
              callbacks.onUndo();
            }
            break;
          case 'y':
            event.preventDefault();
            callbacks.onRedo();
            break;
          case 's':
            event.preventDefault();
            callbacks.onSave();
            break;
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [callbacks]);
}