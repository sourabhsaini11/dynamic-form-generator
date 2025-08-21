import { Form, FormElement, FormElementType } from '@/types/form';
import { BackendForm, BackendQuestion, CreateFormRequest } from './api';
import { v4 as uuidv4 } from 'uuid';

// Map frontend element types to backend question types
const ELEMENT_TYPE_MAP: Record<FormElementType, BackendQuestion['type']> = {
  'text': 'short_text',
  'email': 'short_text',
  'number': 'short_text',
  'phone': 'short_text',
  'textarea': 'long_text',
  'dropdown': 'dropdown',
  'radio': 'multiple_choice',
  'checkbox': 'checkbox',
  'toggle': 'checkbox',
  'date': 'date',
  'rating': 'short_text',
  'file': 'short_text',
  'signature': 'short_text',
};

// Map backend question types to frontend element types
const QUESTION_TYPE_MAP: Record<BackendQuestion['type'], FormElementType> = {
  'short_text': 'text',
  'long_text': 'textarea',
  'multiple_choice': 'radio',
  'checkbox': 'checkbox',
  'dropdown': 'dropdown',
  'date': 'date',
  'time': 'text',
};

export class FormTransformer {
  // Convert frontend form to backend format for creation
  static toBackendForm(form: Form): CreateFormRequest {
    const questions = form.steps.flatMap(step => 
      step.elements.map((element, index) => ({
        questionText: element.label,
        type: ELEMENT_TYPE_MAP[element.type] || 'short_text',
        isRequired: element.required,
        options: element.options ? element.options.map((option, optionIndex) => ({
          optionText: option.label,
          orderIndex: optionIndex,
        })) : [],
      }))
    );

    return {
      title: form.title,
      description: form.description,
      questions,
    };
  }

  // Convert backend form to frontend format
  static toFrontendForm(backendForm: BackendForm): Form {
    const elements: FormElement[] = backendForm.questions.map((question, index) => ({
      id: question._id,
      type: QUESTION_TYPE_MAP[question.type] || 'text',
      name: `field_${question._id}`,
      label: question.questionText,
      placeholder: this.getDefaultPlaceholder(QUESTION_TYPE_MAP[question.type] || 'text'),
      required: question.isRequired,
      validation: this.getDefaultValidation(QUESTION_TYPE_MAP[question.type] || 'text'),
      options: question.options?.map(option => ({
        label: option.optionText,
        value: option._id,
      })),
    }));

    return {
      id: backendForm._id,
      title: backendForm.title,
      description: backendForm.description || '',
      theme: {
        primaryColor: '#F59E0B',
        backgroundColor: '#FFFFFF',
        textColor: '#1F2937',
        borderColor: '#E5E7EB',
        errorColor: '#EF4444',
        successColor: '#10B981',
        fontFamily: 'Inter',
        borderRadius: 'md',
      },
      steps: [
        {
          id: uuidv4(),
          title: 'Step 1',
          elements,
        },
      ],
      settings: {
        allowMultipleSubmissions: false,
        requireAuthentication: false,
        submitButtonText: 'Submit',
        successMessage: 'Thank you for your submission!',
        notifications: {},
        duplicateProtection: true,
        captchaEnabled: false,
      },
      createdAt: new Date(backendForm.createdAt),
      updatedAt: new Date(backendForm.updatedAt),
      published: backendForm.isPublic,
    };
  }

  private static getDefaultPlaceholder(type: FormElementType): string {
    const placeholders: Record<FormElementType, string> = {
      'text': 'Enter text...',
      'email': 'email@example.com',
      'number': 'Enter number...',
      'phone': '+1 (555) 000-0000',
      'textarea': 'Enter long text...',
      'dropdown': 'Select an option',
      'radio': '',
      'checkbox': '',
      'toggle': '',
      'date': 'Select date',
      'rating': '',
      'file': 'Choose file...',
      'signature': '',
    };
    return placeholders[type] || '';
  }

  private static getDefaultValidation(type: FormElementType) {
    const validations: Record<FormElementType, any[]> = {
      'email': [{ type: 'email', message: 'Please enter a valid email address' }],
      'phone': [{ type: 'phone', message: 'Please enter a valid phone number' }],
      'text': [],
      'number': [],
      'textarea': [],
      'dropdown': [],
      'radio': [],
      'checkbox': [],
      'toggle': [],
      'date': [],
      'rating': [],
      'file': [],
      'signature': [],
    };
    return validations[type] || [];
  }

  // Convert single element to backend question
  static elementToQuestion(element: FormElement): Omit<BackendQuestion, '_id' | 'createdAt' | 'updatedAt'> {
    return {
      questionText: element.label,
      type: ELEMENT_TYPE_MAP[element.type] || 'short_text',
      isRequired: element.required,
      options: element.options ? element.options.map((option, index) => ({
        optionText: option.label,
        orderIndex: index,
      })) : [],
    };
  }

  // Convert backend question to frontend element
  static questionToElement(question: BackendQuestion): FormElement {
    return {
      id: question._id,
      type: QUESTION_TYPE_MAP[question.type] || 'text',
      name: `field_${question._id}`,
      label: question.questionText,
      placeholder: this.getDefaultPlaceholder(QUESTION_TYPE_MAP[question.type] || 'text'),
      required: question.isRequired,
      validation: this.getDefaultValidation(QUESTION_TYPE_MAP[question.type] || 'text'),
      options: question.options?.map(option => ({
        label: option.optionText,
        value: option._id,
      })),
    };
  }
}