import { Form, FormResponse } from '@/types/form';

export const STORAGE_KEYS = {
  FORMS: 'forms',
  RESPONSES: 'responses',
} as const;

export interface StoredForm extends Form {
  savedAt: Date;
}

export class LocalStorage {
  static getForms(): StoredForm[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const forms = localStorage.getItem(STORAGE_KEYS.FORMS);
      return forms ? JSON.parse(forms) : [];
    } catch (error) {
      console.error('Error getting forms from localStorage:', error);
      return [];
    }
  }

  static saveForm(form: Form): void {
    if (typeof window === 'undefined') return;
    
    try {
      const forms = this.getForms();
      const existingIndex = forms.findIndex(f => f.id === form.id);
      
      const storedForm: StoredForm = {
        ...form,
        savedAt: new Date(),
      };

      if (existingIndex >= 0) {
        forms[existingIndex] = storedForm;
      } else {
        forms.push(storedForm);
      }

      localStorage.setItem(STORAGE_KEYS.FORMS, JSON.stringify(forms));
      
      // Also save individual form for preview compatibility
      localStorage.setItem(`form_${form.id}`, JSON.stringify(form));
    } catch (error) {
      console.error('Error saving form to localStorage:', error);
    }
  }

  static deleteForm(formId: string): void {
    if (typeof window === 'undefined') return;
    
    try {
      const forms = this.getForms().filter(f => f.id !== formId);
      localStorage.setItem(STORAGE_KEYS.FORMS, JSON.stringify(forms));
      localStorage.removeItem(`form_${formId}`);
    } catch (error) {
      console.error('Error deleting form from localStorage:', error);
    }
  }

  static getFormResponses(formId: string): FormResponse[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const responses = localStorage.getItem(`${STORAGE_KEYS.RESPONSES}_${formId}`);
      return responses ? JSON.parse(responses) : [];
    } catch (error) {
      console.error('Error getting responses from localStorage:', error);
      return [];
    }
  }

  static saveFormResponse(formId: string, response: FormResponse): void {
    if (typeof window === 'undefined') return;
    
    try {
      const responses = this.getFormResponses(formId);
      responses.push(response);
      localStorage.setItem(`${STORAGE_KEYS.RESPONSES}_${formId}`, JSON.stringify(responses));
    } catch (error) {
      console.error('Error saving response to localStorage:', error);
    }
  }

  static getAllResponses(): { formId: string; responses: FormResponse[] }[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const results: { formId: string; responses: FormResponse[] }[] = [];
      const forms = this.getForms();
      
      forms.forEach(form => {
        const responses = this.getFormResponses(form.id);
        if (responses.length > 0) {
          results.push({ formId: form.id, responses });
        }
      });
      
      return results;
    } catch (error) {
      console.error('Error getting all responses from localStorage:', error);
      return [];
    }
  }

  static getFormById(id: string): StoredForm | null {
    const forms = this.getForms();
    return forms.find(f => f.id === id) || null;
  }
}