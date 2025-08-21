'use client';

import React from 'react';
import { FormElement } from '@/types/form';
import { cn } from '@/lib/utils';
import { Info } from 'lucide-react';

interface FormElementRendererProps {
  element: FormElement;
  value?: any;
  onChange?: (value: any) => void;
  error?: string;
  preview?: boolean;
}

export function FormElementRenderer({ 
  element, 
  value, 
  onChange, 
  error,
  preview = false 
}: FormElementRendererProps) {
  const renderElement = () => {
    const baseInputClasses = "w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors";
    const disabled = preview;

    switch (element.type) {
      case 'text':
      case 'email':
      case 'number':
      case 'phone':
        return (
          <input
            type={element.type === 'phone' ? 'tel' : element.type}
            placeholder={element.placeholder}
            value={value || ''}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={disabled}
            className={cn(baseInputClasses, error && "border-destructive")}
          />
        );

      case 'textarea':
        return (
          <textarea
            placeholder={element.placeholder}
            value={value || ''}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={disabled}
            rows={4}
            className={cn(baseInputClasses, "resize-y", error && "border-destructive")}
          />
        );

      case 'dropdown':
        return (
          <select
            value={value || ''}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={disabled}
            className={cn(baseInputClasses, error && "border-destructive")}
          >
            <option value="">{element.placeholder || 'Select an option'}</option>
            {element.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'radio':
        return (
          <div className="space-y-2">
            {element.options?.map((option) => (
              <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name={element.name}
                  value={option.value}
                  checked={value === option.value}
                  onChange={(e) => onChange?.(e.target.value)}
                  disabled={disabled}
                  className="w-4 h-4 text-primary focus:ring-primary"
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-2">
            {element.options?.map((option) => (
              <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  value={option.value}
                  checked={value?.includes?.(option.value) || false}
                  onChange={(e) => {
                    const currentValues = value || [];
                    if (e.target.checked) {
                      onChange?.([...currentValues, option.value]);
                    } else {
                      onChange?.(currentValues.filter((v: string) => v !== option.value));
                    }
                  }}
                  disabled={disabled}
                  className="w-4 h-4 text-primary focus:ring-primary rounded"
                />
                <span className="text-sm">{option.label}</span>
              </label>
            ))}
          </div>
        );

      case 'toggle':
        return (
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={value || false}
              onChange={(e) => onChange?.(e.target.checked)}
              disabled={disabled}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </label>
        );

      case 'date':
        return (
          <input
            type="date"
            value={value || ''}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={disabled}
            className={cn(baseInputClasses, error && "border-destructive")}
          />
        );

      case 'rating':
        return (
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => onChange?.(star)}
                disabled={disabled}
                className={cn(
                  "text-2xl transition-colors",
                  star <= (value || 0) ? "text-yellow-400" : "text-gray-300",
                  !disabled && "hover:text-yellow-400"
                )}
              >
                ★
              </button>
            ))}
          </div>
        );

      case 'file':
        return (
          <input
            type="file"
            onChange={(e) => onChange?.(e.target.files?.[0])}
            disabled={disabled}
            className={cn(
              "w-full px-3 py-2 border rounded-md file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20",
              error && "border-destructive"
            )}
          />
        );

      case 'signature':
        return (
          <div className="border rounded-md p-4 bg-gray-50 text-center text-sm text-gray-500">
            Signature pad (preview only)
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={cn("space-y-2", element.width === 'half' && "sm:w-1/2", element.width === 'third' && "sm:w-1/3")}>
      <div className="flex items-start gap-2">
        <label className="block text-sm font-medium">
          {element.label}
          {element.required && <span className="text-destructive ml-1">*</span>}
        </label>
        {element.infoTooltip && (
          <div className="group relative">
            <Info className="h-4 w-4 text-gray-400 cursor-help" />
            <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-10">
              <div className="bg-gray-900 text-white text-xs rounded-md py-1 px-2 max-w-xs">
                {element.infoTooltip}
              </div>
            </div>
          </div>
        )}
      </div>
      
      {element.description && (
        <p className="text-sm text-gray-600">{element.description}</p>
      )}
      
      {renderElement()}
      
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  );
}