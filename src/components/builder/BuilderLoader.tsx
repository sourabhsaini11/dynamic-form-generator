'use client';

import React, { useEffect } from 'react';
import { BuilderLayout } from './BuilderLayout';
import { FormBuilderProvider, useFormBuilder } from '@/contexts/FormBuilderContext';
import { ApiStorage } from '@/lib/apiStorage';

interface BuilderLoaderProps {
  formId: string | null;
}

function LoaderContent({ formId }: BuilderLoaderProps) {
  const { dispatch } = useFormBuilder();

  useEffect(() => {
    if (formId) {
      ApiStorage.getFormById(formId).then(savedForm => {
        if (savedForm) {
          dispatch({
            type: 'SET_FORM',
            payload: savedForm,
          });
        }
      });
    }
  }, [formId, dispatch]);

  return (
    <div className="flex flex-col h-screen">
      <BuilderLayout />
    </div>
  );
}

export function BuilderLoader({ formId }: BuilderLoaderProps) {
  return (
    <FormBuilderProvider>
      <LoaderContent formId={formId} />
    </FormBuilderProvider>
  );
}