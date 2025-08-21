'use client';

import React, { useState } from 'react';
import { useFormBuilder } from '@/contexts/FormBuilderContext';
import { Button } from '@/components/ui/button';
import { 
  Save, 
  Eye, 
  Undo2, 
  Redo2, 
  Settings,
  ChevronDown,
  Share2,
  Download,
  Plus,
  Check,
  Copy,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { FormSettingsModal } from './FormSettingsModal';
import { ShareModal } from './ShareModal';
import { BackButton } from './BackButton';

export function BuilderHeader() {
  const { form, dispatch, undo, redo, canUndo, canRedo, saveForm } = useFormBuilder();
  const [showSteps, setShowSteps] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      saveForm();
      toast.success('Form saved successfully!');
    } catch (error) {
      toast.error('Failed to save form');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreview = () => {
    handleSave();
    window.open(`/preview/${form.id}`, '_blank');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(form, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `${form.title.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    toast.success('Form exported successfully!');
  };

  const addStep = () => {
    dispatch({
      type: 'ADD_STEP',
      payload: {
        id: `step_${Date.now()}`,
        title: `Step ${form.steps.length + 1}`,
        elements: [],
      },
    });
  };

  return (
    <>
      <header className="border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-4">
            <BackButton />
            <div className="h-6 w-px bg-gray-300" />
            <input
              type="text"
              value={form.title}
              onChange={(e) => 
                dispatch({ 
                  type: 'UPDATE_FORM_PROPERTY', 
                  payload: { key: 'title', value: e.target.value } 
                })
              }
              className="text-xl font-semibold bg-transparent border-none focus:outline-none focus:ring-2 focus:ring-primary rounded px-2 py-1"
            />
            
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSteps(!showSteps)}
                className="flex items-center gap-2"
              >
                Steps ({form.steps.length})
                <ChevronDown className={cn(
                  "h-4 w-4 transition-transform",
                  showSteps && "rotate-180"
                )} />
              </Button>
              
              {showSteps && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border z-50">
                  <div className="p-2 space-y-1">
                    {form.steps.map((step, index) => (
                      <button
                        key={step.id}
                        onClick={() => {
                          dispatch({ type: 'SELECT_STEP', payload: step.id });
                          setShowSteps(false);
                        }}
                        className="w-full text-left px-3 py-2 text-sm rounded hover:bg-gray-100 transition-colors"
                      >
                        Step {index + 1}: {step.title}
                      </button>
                    ))}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={addStep}
                      className="w-full justify-start"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Step
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="icon"
              onClick={undo}
              disabled={!canUndo}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon"
              onClick={redo}
              disabled={!canRedo}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="h-4 w-4" />
            </Button>
            
            <div className="mx-2 h-6 w-px bg-gray-300" />
            
            <Button variant="ghost" size="sm" onClick={handlePreview}>
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            
            <Button variant="ghost" size="sm" onClick={() => setShowSettings(true)}>
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
            
            <Button variant="ghost" size="sm" onClick={() => setShowShare(true)}>
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            
            <Button variant="ghost" size="sm" onClick={handleExport}>
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            
            <Button 
              onClick={handleSave} 
              disabled={isSaving}
              className="bg-yellow-500 hover:bg-yellow-600 text-slate-900"
            >
              {isSaving ? (
                <Check className="h-4 w-4 mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isSaving ? 'Saved' : 'Save'}
            </Button>
          </div>
        </div>
      </header>

      <FormSettingsModal 
        open={showSettings} 
        onClose={() => setShowSettings(false)} 
      />

      <ShareModal
        open={showShare}
        onClose={() => setShowShare(false)}
        formId={form.id}
      />
    </>
  );
}