'use client';

import React from 'react';
import { useFormBuilder } from '@/contexts/FormBuilderContext';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface FormSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

export function FormSettingsModal({ open, onClose }: FormSettingsModalProps) {
  const { form, dispatch } = useFormBuilder();

  if (!open) return null;

  const updateSettings = (key: string, value: any) => {
    dispatch({
      type: 'UPDATE_FORM_PROPERTY',
      payload: {
        key: 'settings',
        value: {
          ...form.settings,
          [key]: value,
        },
      },
    });
  };

  const updateTheme = (key: string, value: any) => {
    dispatch({
      type: 'UPDATE_FORM_PROPERTY',
      payload: {
        key: 'theme',
        value: {
          ...form.theme,
          [key]: value,
        },
      },
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="text-xl font-semibold">Form Settings</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-6 space-y-8">
          <div>
            <h3 className="text-lg font-medium mb-4">General</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Form Description</label>
                <textarea
                  value={form.description || ''}
                  onChange={(e) => 
                    dispatch({
                      type: 'UPDATE_FORM_PROPERTY',
                      payload: { key: 'description', value: e.target.value },
                    })
                  }
                  placeholder="Describe your form..."
                  rows={3}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Submit Button Text</label>
                <input
                  type="text"
                  value={form.settings.submitButtonText}
                  onChange={(e) => updateSettings('submitButtonText', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Success Message</label>
                <textarea
                  value={form.settings.successMessage}
                  onChange={(e) => updateSettings('successMessage', e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium mb-4">Submission Settings</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="allowMultiple"
                  checked={form.settings.allowMultipleSubmissions}
                  onChange={(e) => updateSettings('allowMultipleSubmissions', e.target.checked)}
                  className="w-4 h-4 text-primary focus:ring-primary rounded"
                />
                <label htmlFor="allowMultiple" className="text-sm">
                  Allow multiple submissions from the same user
                </label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="duplicateProtection"
                  checked={form.settings.duplicateProtection}
                  onChange={(e) => updateSettings('duplicateProtection', e.target.checked)}
                  className="w-4 h-4 text-primary focus:ring-primary rounded"
                />
                <label htmlFor="duplicateProtection" className="text-sm">
                  Enable duplicate submission protection
                </label>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="captcha"
                  checked={form.settings.captchaEnabled}
                  onChange={(e) => updateSettings('captchaEnabled', e.target.checked)}
                  className="w-4 h-4 text-primary focus:ring-primary rounded"
                />
                <label htmlFor="captcha" className="text-sm">
                  Enable CAPTCHA protection
                </label>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium mb-4">Notifications</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email Notifications</label>
                <input
                  type="email"
                  value={form.settings.notifications.email || ''}
                  onChange={(e) =>
                    updateSettings('notifications', {
                      ...form.settings.notifications,
                      email: e.target.value,
                    })
                  }
                  placeholder="admin@example.com"
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Webhook URL</label>
                <input
                  type="url"
                  value={form.settings.notifications.webhook || ''}
                  onChange={(e) =>
                    updateSettings('notifications', {
                      ...form.settings.notifications,
                      webhook: e.target.value,
                    })
                  }
                  placeholder="https://example.com/webhook"
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium mb-4">Theme</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Primary Color</label>
                <input
                  type="color"
                  value={form.theme.primaryColor}
                  onChange={(e) => updateTheme('primaryColor', e.target.value)}
                  className="w-full h-10 rounded-md border"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Background Color</label>
                <input
                  type="color"
                  value={form.theme.backgroundColor}
                  onChange={(e) => updateTheme('backgroundColor', e.target.value)}
                  className="w-full h-10 rounded-md border"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Text Color</label>
                <input
                  type="color"
                  value={form.theme.textColor}
                  onChange={(e) => updateTheme('textColor', e.target.value)}
                  className="w-full h-10 rounded-md border"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Border Radius</label>
                <select
                  value={form.theme.borderRadius}
                  onChange={(e) => updateTheme('borderRadius', e.target.value)}
                  className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="none">None</option>
                  <option value="sm">Small</option>
                  <option value="md">Medium</option>
                  <option value="lg">Large</option>
                  <option value="full">Full</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t flex justify-end">
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    </div>
  );
}