'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, Copy, ExternalLink, Check } from 'lucide-react';
import { toast } from 'sonner';

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  formId: string;
}

export function ShareModal({ open, onClose, formId }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  
  if (!open) return null;

  const formUrl = `${window.location.origin}/preview/${formId}`;
  const embedCode = `<iframe src="${formUrl}" width="100%" height="600" frameborder="0"></iframe>`;

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success(`${type} copied to clipboard!`);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy to clipboard');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4">
        <div className="p-6 border-b flex items-center justify-between">
          <h2 className="text-xl font-semibold">Share Form</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-medium mb-3">Public Link</h3>
            <p className="text-sm text-gray-600 mb-3">
              Share this link to let people fill out your form
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={formUrl}
                readOnly
                className="flex-1 px-3 py-2 border rounded-md bg-gray-50 text-sm"
              />
              <Button
                variant="outline"
                onClick={() => copyToClipboard(formUrl, 'Link')}
                className="shrink-0"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
              <Button
                variant="outline"
                onClick={() => window.open(formUrl, '_blank')}
                className="shrink-0"
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium mb-3">Embed Code</h3>
            <p className="text-sm text-gray-600 mb-3">
              Copy this code to embed the form on your website
            </p>
            <div className="space-y-2">
              <textarea
                value={embedCode}
                readOnly
                rows={3}
                className="w-full px-3 py-2 border rounded-md bg-gray-50 text-sm font-mono"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(embedCode, 'Embed code')}
                className="w-full"
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy Embed Code
              </Button>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-medium mb-3">QR Code</h3>
            <p className="text-sm text-gray-600 mb-3">
              Generate a QR code for easy mobile access
            </p>
            <div className="flex items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-lg">
              <div className="text-center">
                <div className="w-32 h-32 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-gray-500 text-sm">QR Code</span>
                </div>
                <Button variant="outline" size="sm">
                  Generate QR Code
                </Button>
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