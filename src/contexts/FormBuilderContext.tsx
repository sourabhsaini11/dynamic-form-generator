'use client';

import React, { createContext, useContext, useReducer, ReactNode, useEffect, useRef } from 'react';
import { Form, FormElement, FormStep } from '@/types/form';
import { ApiStorage } from '@/lib/apiStorage';
import { v4 as uuidv4 } from 'uuid';
import { useHistory } from '@/hooks/useHistory';

interface FormBuilderState {
  form: Form;
  selectedElementId: string | null;
  selectedStepId: string;
  isDragging: boolean;
}

type FormBuilderAction =
  | { type: 'SET_FORM'; payload: Form }
  | { type: 'UPDATE_FORM_PROPERTY'; payload: { key: keyof Form; value: any } }
  | { type: 'ADD_ELEMENT'; payload: { stepId: string; element: FormElement; index?: number } }
  | { type: 'UPDATE_ELEMENT'; payload: { elementId: string; updates: Partial<FormElement> } }
  | { type: 'DELETE_ELEMENT'; payload: { stepId: string; elementId: string } }
  | { type: 'REORDER_ELEMENTS'; payload: { stepId: string; sourceIndex: number; destinationIndex: number } }
  | { type: 'SELECT_ELEMENT'; payload: string | null }
  | { type: 'ADD_STEP'; payload: FormStep }
  | { type: 'UPDATE_STEP'; payload: { stepId: string; updates: Partial<FormStep> } }
  | { type: 'DELETE_STEP'; payload: string }
  | { type: 'SELECT_STEP'; payload: string }
  | { type: 'SET_DRAGGING'; payload: boolean }
  | { type: 'SET_STATE'; payload: FormBuilderState };

const initialForm: Form = {
  id: uuidv4(),
  title: 'Untitled Form',
  description: '',
  theme: {
    primaryColor: '#3B82F6',
    backgroundColor: '#FFFFFF',
    textColor: '#1F2937',
    borderColor: '#E5E7EB',
    errorColor: '#EF4444',
    successColor: '#10B981',
    fontFamily: 'Inter',
    borderRadius: 'md',
  },
  steps: [
    {
      id: uuidv4(),
      title: 'Step 1',
      elements: [],
    },
  ],
  settings: {
    allowMultipleSubmissions: false,
    requireAuthentication: false,
    submitButtonText: 'Submit',
    successMessage: 'Thank you for your submission!',
    notifications: {},
    duplicateProtection: true,
    captchaEnabled: false,
  },
  createdAt: new Date(),
  updatedAt: new Date(),
  published: false,
};

const initialState: FormBuilderState = {
  form: initialForm,
  selectedElementId: null,
  selectedStepId: initialForm.steps[0].id,
  isDragging: false,
};

function formBuilderReducer(state: FormBuilderState, action: FormBuilderAction): FormBuilderState {
  switch (action.type) {
    case 'SET_STATE':
      return action.payload;

    case 'SET_FORM':
      return { ...state, form: action.payload };

    case 'UPDATE_FORM_PROPERTY':
      return {
        ...state,
        form: {
          ...state.form,
          [action.payload.key]: action.payload.value,
          updatedAt: new Date(),
        },
      };

    case 'ADD_ELEMENT': {
      const { stepId, element, index } = action.payload;
      return {
        ...state,
        form: {
          ...state.form,
          steps: state.form.steps.map((step) => {
            if (step.id === stepId) {
              const newElements = [...step.elements];
              if (index !== undefined) {
                newElements.splice(index, 0, element);
              } else {
                newElements.push(element);
              }
              return { ...step, elements: newElements };
            }
            return step;
          }),
          updatedAt: new Date(),
        },
        selectedElementId: element.id,
      };
    }

    case 'UPDATE_ELEMENT': {
      const { elementId, updates } = action.payload;
      return {
        ...state,
        form: {
          ...state.form,
          steps: state.form.steps.map((step) => ({
            ...step,
            elements: step.elements.map((element) =>
              element.id === elementId ? { ...element, ...updates } : element
            ),
          })),
          updatedAt: new Date(),
        },
      };
    }

    case 'DELETE_ELEMENT': {
      const { stepId, elementId } = action.payload;
      return {
        ...state,
        form: {
          ...state.form,
          steps: state.form.steps.map((step) => {
            if (step.id === stepId) {
              return {
                ...step,
                elements: step.elements.filter((element) => element.id !== elementId),
              };
            }
            return step;
          }),
          updatedAt: new Date(),
        },
        selectedElementId: state.selectedElementId === elementId ? null : state.selectedElementId,
      };
    }

    case 'REORDER_ELEMENTS': {
      const { stepId, sourceIndex, destinationIndex } = action.payload;
      return {
        ...state,
        form: {
          ...state.form,
          steps: state.form.steps.map((step) => {
            if (step.id === stepId) {
              const newElements = [...step.elements];
              const [removed] = newElements.splice(sourceIndex, 1);
              newElements.splice(destinationIndex, 0, removed);
              return { ...step, elements: newElements };
            }
            return step;
          }),
          updatedAt: new Date(),
        },
      };
    }

    case 'SELECT_ELEMENT':
      return { ...state, selectedElementId: action.payload };

    case 'ADD_STEP':
      return {
        ...state,
        form: {
          ...state.form,
          steps: [...state.form.steps, action.payload],
          updatedAt: new Date(),
        },
        selectedStepId: action.payload.id,
      };

    case 'UPDATE_STEP': {
      const { stepId, updates } = action.payload;
      return {
        ...state,
        form: {
          ...state.form,
          steps: state.form.steps.map((step) =>
            step.id === stepId ? { ...step, ...updates } : step
          ),
          updatedAt: new Date(),
        },
      };
    }

    case 'DELETE_STEP': {
      if (state.form.steps.length === 1) return state;
      const remainingSteps = state.form.steps.filter((step) => step.id !== action.payload);
      return {
        ...state,
        form: {
          ...state.form,
          steps: remainingSteps,
          updatedAt: new Date(),
        },
        selectedStepId: remainingSteps[0].id,
      };
    }

    case 'SELECT_STEP':
      return { ...state, selectedStepId: action.payload };

    case 'SET_DRAGGING':
      return { ...state, isDragging: action.payload };

    default:
      return state;
  }
}

interface FormBuilderContextType extends FormBuilderState {
  dispatch: React.Dispatch<FormBuilderAction>;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  saveForm: () => void;
}

const FormBuilderContext = createContext<FormBuilderContextType | undefined>(undefined);

export function FormBuilderProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(formBuilderReducer, initialState);
  const {
    current,
    push,
    undo: historyUndo,
    redo: historyRedo,
    canUndo,
    canRedo,
  } = useHistory(initialState);

  const isInternalUpdate = useRef(false);

  // Update history when state changes
  useEffect(() => {
    if (!isInternalUpdate.current) {
      push(state);
    }
    isInternalUpdate.current = false;
  }, [state, push]);

  const undo = () => {
    const previousState = historyUndo();
    if (previousState) {
      isInternalUpdate.current = true;
      dispatch({ type: 'SET_STATE', payload: previousState });
    }
  };

  const redo = () => {
    const nextState = historyRedo();
    if (nextState) {
      isInternalUpdate.current = true;
      dispatch({ type: 'SET_STATE', payload: nextState });
    }
  };

  const saveForm = async () => {
    await ApiStorage.saveForm(state.form);
  };

  return (
    <FormBuilderContext.Provider 
      value={{ 
        ...state, 
        dispatch, 
        undo, 
        redo, 
        canUndo, 
        canRedo,
        saveForm 
      }}
    >
      {children}
    </FormBuilderContext.Provider>
  );
}

export function useFormBuilder() {
  const context = useContext(FormBuilderContext);
  if (!context) {
    throw new Error('useFormBuilder must be used within a FormBuilderProvider');
  }
  return context;
}