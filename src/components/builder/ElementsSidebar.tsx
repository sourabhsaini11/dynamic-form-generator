'use client';

import React from 'react';
import { FORM_ELEMENTS } from '@/constants/form-elements';
import { cn } from '@/lib/utils';
import { Grip } from 'lucide-react';

export function ElementsSidebar() {
  const handleDragStart = (e: React.DragEvent, elementType: string) => {
    e.dataTransfer.setData('elementType', elementType);
    e.dataTransfer.effectAllowed = 'copy';
  };

  return (
    <div className="w-72 border-r border-gray-200 bg-white p-4 overflow-y-auto">
      <h2 className="text-lg font-semibold mb-4">Form Elements</h2>
      <div className="space-y-2">
        {FORM_ELEMENTS.map((element) => {
          const Icon = element.icon;
          return (
            <div
              key={element.type}
              draggable
              onDragStart={(e) => handleDragStart(e, element.type)}
              className={cn(
                "flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-move",
                "hover:border-yellow-500 hover:shadow-sm transition-all",
                "active:scale-95"
              )}
            >
              <Grip className="h-4 w-4 text-gray-400" />
              <Icon className="h-5 w-5 text-gray-600" />
              <span className="text-sm font-medium">{element.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}