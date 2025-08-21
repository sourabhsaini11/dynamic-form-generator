'use client';

import React, { useEffect, useState } from 'react';
import { Form, FormResponse } from '@/types/form';
import { FormElementRenderer } from '@/components/form/FormElementRenderer';
import { Button } from '@/components/ui/button';
import { ApiStorage } from '@/lib/apiStorage';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export default function PreviewPage({ params }: { params: { id: string } }) {
  const [form, setForm] = useState<Form | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [formData, setFormData] = useState<Record<string, any>>({});

  useEffect(() => {
    ApiStorage.getFormById(params.id).then(savedForm => {
      if (savedForm) {
        setForm(savedForm);
      } else {
        // Fallback to localStorage
        const localForm = localStorage.getItem('form_' + params.id);
        if (localForm) {
          setForm(JSON.parse(localForm));
        }
      }
    });
  }, [params.id]);

  const handleFieldChange = (fieldName: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleSubmit = () => {
    if (!form) return;
    
    const response: FormResponse = {
      id: uuidv4(),
      formId: form.id,
      data: formData,
      submittedAt: new Date(),
      userAgent: navigator.userAgent,
      ipAddress: 'localhost', // Mock IP for demo
    };
    
    ApiStorage.saveFormResponse(form.id, response);
    console.log('Form submitted:', formData);
    alert(form.settings.successMessage || 'Thank you for your submission!');
  };

  const handleNextStep = () => {
    if (form && currentStepIndex < form.steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Form not found</p>
      </div>
    );
  }

  const currentStep = form.steps[currentStepIndex];
  const isLastStep = currentStepIndex === form.steps.length - 1;
  const isFirstStep = currentStepIndex === 0;

  return (
    <div className="min-h-screen bg-gray-50 py-6 lg:py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-4 lg:p-6 border-b">
            <h1 className="text-xl lg:text-2xl font-bold">{form.title}</h1>
            {form.description && (
              <p className="text-gray-600 mt-2 text-sm lg:text-base">{form.description}</p>
            )}
            
            {form.steps.length > 1 && (
              <div className="mt-4">
                <div className="flex justify-between text-xs lg:text-sm text-gray-600 mb-2">
                  <span>Step {currentStepIndex + 1} of {form.steps.length}</span>
                  <span className="truncate ml-2">{currentStep.title}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentStepIndex + 1) / form.steps.length) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="p-4 lg:p-6">
            <div className="space-y-4 lg:space-y-6">
              {currentStep.elements.map((element) => (
                <FormElementRenderer
                  key={element.id}
                  element={element}
                  value={formData[element.name]}
                  onChange={(value) => handleFieldChange(element.name, value)}
                  preview={false}
                />
              ))}
            </div>

            <div className="mt-6 lg:mt-8 flex flex-col sm:flex-row justify-between gap-3">
              {form.steps.length > 1 && (
                <Button
                  variant="outline"
                  onClick={handlePrevStep}
                  disabled={isFirstStep}
                  className="w-full sm:w-auto"
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>
              )}

              {!isLastStep ? (
                <Button
                  onClick={handleNextStep}
                  className="w-full sm:w-auto sm:ml-auto"
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  className="w-full sm:w-auto sm:ml-auto"
                >
                  {form.settings.submitButtonText || 'Submit'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}