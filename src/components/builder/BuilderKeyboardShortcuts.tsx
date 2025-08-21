'use client';

import { useFormBuilder } from '@/contexts/FormBuilderContext';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { toast } from 'sonner';

export function BuilderKeyboardShortcuts() {
  const { undo, redo, saveForm } = useFormBuilder();

  useKeyboardShortcuts({
    onUndo: undo,
    onRedo: redo,
    onSave: () => {
      saveForm();
      toast.success('Form saved!');
    },
  });

  return null;
}