'use client';

import React, { useState } from 'react';
import { ElementsSidebar } from './ElementsSidebar';
import { FormCanvas } from './FormCanvas';
import { PropertyPanel } from './PropertyPanel';
import { BuilderHeader } from './BuilderHeader';
import { BuilderKeyboardShortcuts } from './BuilderKeyboardShortcuts';
import { Button } from '@/components/ui/button';
import { PanelLeft, PanelRight, X } from 'lucide-react';

export function BuilderLayout() {
  const [leftPanelOpen, setLeftPanelOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);

  return (
    <>
      <BuilderHeader />
      
      {/* Mobile Panel Toggle Buttons */}
      <div className="lg:hidden fixed bottom-4 left-4 right-4 flex justify-between z-50">
        <Button
          onClick={() => setLeftPanelOpen(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white shadow-lg"
          size="sm"
        >
          <PanelLeft className="h-4 w-4 mr-2" />
          Elements
        </Button>
        <Button
          onClick={() => setRightPanelOpen(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white shadow-lg"
          size="sm"
        >
          <PanelRight className="h-4 w-4 mr-2" />
          Properties
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Panel Overlay for Mobile */}
        {leftPanelOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setLeftPanelOpen(false)}
          />
        )}
        
        {/* Right Panel Overlay for Mobile */}
        {rightPanelOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setRightPanelOpen(false)}
          />
        )}

        {/* Elements Sidebar */}
        <div className={`${
          leftPanelOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-50 w-80 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:w-auto`}>
          <ElementsSidebar />
          <button
            onClick={() => setLeftPanelOpen(false)}
            className="absolute top-4 right-4 p-2 text-gray-500 hover:text-gray-700 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Canvas */}
        <div className="flex-1">
          <FormCanvas />
        </div>

        {/* Property Panel */}
        <div className={`${
          rightPanelOpen ? 'translate-x-0' : 'translate-x-full'
        } fixed inset-y-0 right-0 z-50 w-80 transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:w-auto`}>
          <PropertyPanel />
          <button
            onClick={() => setRightPanelOpen(false)}
            className="absolute top-4 left-4 p-2 text-gray-500 hover:text-gray-700 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>
      
      <BuilderKeyboardShortcuts />
    </>
  );
}