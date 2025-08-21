'use client';

import React from 'react';
import { useFormBuilder } from '@/contexts/FormBuilderContext';
import { FormElement, FormElementOption } from '@/types/form';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

export function PropertyPanel() {
  const { form, selectedElementId, selectedStepId, dispatch } = useFormBuilder();
  
  const currentStep = form.steps.find(step => step.id === selectedStepId);
  const selectedElement = currentStep?.elements.find(el => el.id === selectedElementId);

  const updateElement = (updates: Partial<FormElement>) => {
    if (!selectedElementId) return;
    dispatch({
      type: 'UPDATE_ELEMENT',
      payload: { elementId: selectedElementId, updates },
    });
  };

  const addOption = () => {
    if (!selectedElement) return;
    const newOption: FormElementOption = {
      label: `Option ${(selectedElement.options?.length || 0) + 1}`,
      value: `option_${uuidv4()}`,
    };
    updateElement({
      options: [...(selectedElement.options || []), newOption],
    });
  };

  const updateOption = (index: number, updates: Partial<FormElementOption>) => {
    if (!selectedElement?.options) return;
    const newOptions = [...selectedElement.options];
    newOptions[index] = { ...newOptions[index], ...updates };
    updateElement({ options: newOptions });
  };

  const deleteOption = (index: number) => {
    if (!selectedElement?.options) return;
    const newOptions = selectedElement.options.filter((_, i) => i !== index);
    updateElement({ options: newOptions });
  };

  if (!selectedElement) {
    return (
      <div className="w-80 border-l border-gray-200 bg-white p-6">
        <div className="text-center text-gray-500">
          <p className="text-sm">Select an element to edit its properties</p>
        </div>
      </div>
    );
  }

  const hasOptions = ['dropdown', 'radio', 'checkbox'].includes(selectedElement.type);

  return (
    <div className="w-80 border-l border-gray-200 bg-white overflow-y-auto">
      <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        <h3 className="font-semibold">Element Properties</h3>
        <Button
          size="icon"
          variant="ghost"
          onClick={() => dispatch({ type: 'SELECT_ELEMENT', payload: null })}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Label</label>
          <input
            type="text"
            value={selectedElement.label}
            onChange={(e) => updateElement({ label: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Field Name</label>
          <input
            type="text"
            value={selectedElement.name}
            onChange={(e) => updateElement({ name: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {!hasOptions && selectedElement.type !== 'toggle' && selectedElement.type !== 'rating' && (
          <div>
            <label className="block text-sm font-medium mb-2">Placeholder</label>
            <input
              type="text"
              value={selectedElement.placeholder || ''}
              onChange={(e) => updateElement({ placeholder: e.target.value })}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <textarea
            value={selectedElement.description || ''}
            onChange={(e) => updateElement({ description: e.target.value })}
            rows={2}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Info Tooltip</label>
          <input
            type="text"
            value={selectedElement.infoTooltip || ''}
            onChange={(e) => updateElement({ infoTooltip: e.target.value })}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Width</label>
          <select
            value={selectedElement.width || 'full'}
            onChange={(e) => updateElement({ width: e.target.value as any })}
            className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="full">Full Width</option>
            <option value="half">Half Width</option>
            <option value="third">Third Width</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="required"
            checked={selectedElement.required}
            onChange={(e) => updateElement({ required: e.target.checked })}
            className="w-4 h-4 text-primary focus:ring-primary rounded"
          />
          <label htmlFor="required" className="text-sm font-medium cursor-pointer">
            Required Field
          </label>
        </div>

        {hasOptions && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">Options</label>
              <Button 
                size="sm" 
                onClick={addOption}
                className="bg-yellow-500 hover:bg-yellow-600 text-slate-900"
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Option
              </Button>
            </div>
            <div className="space-y-2">
              {selectedElement.options?.map((option, index) => (
                <div key={option.value} className="flex gap-2">
                  <input
                    type="text"
                    value={option.label}
                    onChange={(e) => updateOption(index, { label: e.target.value })}
                    placeholder="Label"
                    className="flex-1 px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <input
                    type="text"
                    value={option.value}
                    onChange={(e) => updateOption(index, { value: e.target.value })}
                    placeholder="Value"
                    className="flex-1 px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteOption(index)}
                    className="h-9 w-9"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-2">Validation</label>
          <div className="space-y-2">
            {selectedElement.type === 'email' && (
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="email-validation"
                  checked={selectedElement.validation.some(v => v.type === 'email')}
                  onChange={(e) => {
                    if (e.target.checked) {
                      updateElement({
                        validation: [...selectedElement.validation, {
                          type: 'email',
                          message: 'Please enter a valid email address',
                        }],
                      });
                    } else {
                      updateElement({
                        validation: selectedElement.validation.filter(v => v.type !== 'email'),
                      });
                    }
                  }}
                  className="w-4 h-4 text-primary focus:ring-primary rounded"
                />
                <label htmlFor="email-validation" className="text-sm cursor-pointer">
                  Email Validation
                </label>
              </div>
            )}
            
            {(selectedElement.type === 'text' || selectedElement.type === 'textarea') && (
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    id="min-length"
                    checked={selectedElement.validation.some(v => v.type === 'minLength')}
                    onChange={(e) => {
                      if (e.target.checked) {
                        updateElement({
                          validation: [...selectedElement.validation, {
                            type: 'minLength',
                            value: 5,
                            message: 'Minimum 5 characters required',
                          }],
                        });
                      } else {
                        updateElement({
                          validation: selectedElement.validation.filter(v => v.type !== 'minLength'),
                        });
                      }
                    }}
                    className="w-4 h-4 text-primary focus:ring-primary rounded"
                  />
                  <label htmlFor="min-length" className="text-sm cursor-pointer">
                    Minimum Length
                  </label>
                </div>
                {selectedElement.validation.some(v => v.type === 'minLength') && (
                  <input
                    type="number"
                    value={selectedElement.validation.find(v => v.type === 'minLength')?.value || 5}
                    onChange={(e) => {
                      const newValidation = selectedElement.validation.map(v => 
                        v.type === 'minLength' 
                          ? { ...v, value: parseInt(e.target.value) || 0 }
                          : v
                      );
                      updateElement({ validation: newValidation });
                    }}
                    className="w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}