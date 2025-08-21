'use client';

import React, { useState } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { useFormBuilder } from '@/contexts/FormBuilderContext';
import { FormElement } from '@/types/form';
import { FORM_ELEMENTS } from '@/constants/form-elements';
import { cn } from '@/lib/utils';
import { Trash2, GripVertical, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { v4 as uuidv4 } from 'uuid';
import { FormElementRenderer } from '@/components/form/FormElementRenderer';

export function FormCanvas() {
  const { form, selectedElementId, selectedStepId, dispatch } = useFormBuilder();
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  
  const currentStep = form.steps.find(step => step.id === selectedStepId);

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    setDragOverIndex(null);
    
    const elementType = e.dataTransfer.getData('elementType');
    if (!elementType) return;

    const template = FORM_ELEMENTS.find(el => el.type === elementType);
    if (!template) return;

    const newElement: FormElement = {
      id: uuidv4(),
      type: template.type,
      name: `field_${Date.now()}`,
      ...template.defaultProps,
      validation: template.defaultProps.validation || [],
      required: false,
      options: ['dropdown', 'radio', 'checkbox'].includes(template.type) 
        ? [
            { label: 'Option 1', value: 'option1' },
            { label: 'Option 2', value: 'option2' },
            { label: 'Option 3', value: 'option3' },
          ]
        : undefined,
    };

    dispatch({
      type: 'ADD_ELEMENT',
      payload: { stepId: selectedStepId, element: newElement, index },
    });
  };

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || !currentStep) return;

    dispatch({
      type: 'REORDER_ELEMENTS',
      payload: {
        stepId: selectedStepId,
        sourceIndex: result.source.index,
        destinationIndex: result.destination.index,
      },
    });
  };

  const handleElementClick = (elementId: string) => {
    dispatch({ type: 'SELECT_ELEMENT', payload: elementId });
  };

  const handleDeleteElement = (elementId: string) => {
    dispatch({
      type: 'DELETE_ELEMENT',
      payload: { stepId: selectedStepId, elementId },
    });
  };

  const handleDuplicateElement = (element: FormElement) => {
    const newElement: FormElement = {
      ...element,
      id: uuidv4(),
      name: `${element.name}_copy`,
    };

    const elementIndex = currentStep?.elements.findIndex(el => el.id === element.id) || 0;
    dispatch({
      type: 'ADD_ELEMENT',
      payload: { stepId: selectedStepId, element: newElement, index: elementIndex + 1 },
    });
  };

  if (!currentStep) return null;

  return (
    <div className="flex-1 bg-gray-50 overflow-auto">
      <div className="max-w-2xl mx-auto p-8">
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold">{form.title}</h1>
            {form.description && (
              <p className="text-gray-600 mt-2">{form.description}</p>
            )}
          </div>

          <div className="p-6">
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="form-elements">
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={cn(
                      "space-y-4 min-h-[200px]",
                      snapshot.isDraggingOver && "bg-blue-50/50 rounded-lg transition-colors"
                    )}
                  >
                    {currentStep.elements.length === 0 && (
                      <div
                        onDragOver={(e) => handleDragOver(e, 0)}
                        onDragLeave={handleDragLeave}
                        onDrop={(e) => handleDrop(e, 0)}
                        className={cn(
                          "border-2 border-dashed rounded-lg p-12 text-center transition-colors",
                          dragOverIndex === 0 ? "border-primary bg-primary/5" : "border-gray-300"
                        )}
                      >
                        <p className="text-gray-500">
                          Drag and drop form elements here
                        </p>
                      </div>
                    )}

                    {currentStep.elements.map((element, index) => (
                      <React.Fragment key={element.id}>
                        <div
                          onDragOver={(e) => handleDragOver(e, index)}
                          onDragLeave={handleDragLeave}
                          onDrop={(e) => handleDrop(e, index)}
                          className={cn(
                            "h-2 transition-all",
                            dragOverIndex === index && "bg-primary/20"
                          )}
                        />
                        
                        <Draggable draggableId={element.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              onClick={() => handleElementClick(element.id)}
                              className={cn(
                                "group relative rounded-lg border p-4 bg-white cursor-pointer transition-all",
                                selectedElementId === element.id && "ring-2 ring-primary",
                                snapshot.isDragging && "shadow-lg opacity-90"
                              )}
                            >
                              <div className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <div
                                  {...provided.dragHandleProps}
                                  className="p-1 hover:bg-gray-100 rounded cursor-move"
                                >
                                  <GripVertical className="h-4 w-4 text-gray-400" />
                                </div>
                              </div>

                              <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDuplicateElement(element);
                                  }}
                                >
                                  <Copy className="h-3.5 w-3.5" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-8 w-8 hover:text-destructive"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteElement(element.id);
                                  }}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>

                              <div className="pl-8">
                                <FormElementRenderer element={element} preview />
                              </div>
                            </div>
                          )}
                        </Draggable>

                        {index === currentStep.elements.length - 1 && (
                          <div
                            onDragOver={(e) => handleDragOver(e, index + 1)}
                            onDragLeave={handleDragLeave}
                            onDrop={(e) => handleDrop(e, index + 1)}
                            className={cn(
                              "h-2 transition-all",
                              dragOverIndex === index + 1 && "bg-primary/20"
                            )}
                          />
                        )}
                      </React.Fragment>
                    ))}

                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          </div>
        </div>
      </div>
    </div>
  );
}