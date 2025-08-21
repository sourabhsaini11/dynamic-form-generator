import { Form, FormResponse } from '@/types/form';
import { apiService, BackendForm } from './api';
import { FormTransformer } from './formTransformer';

export interface StoredForm extends Form {
  savedAt: Date;
}

export class ApiStorage {
  // Form operations
  static async getForms(): Promise<StoredForm[]> {
    try {
      // Note: Backend doesn't have a get all forms endpoint, 
      // so we'll fall back to localStorage for now
      // In a real app, you'd add a GET /forms endpoint
      const forms = localStorage.getItem('forms');
      return forms ? JSON.parse(forms) : [];
    } catch (error) {
      console.error('Error getting forms:', error);
      return [];
    }
  }

  static async saveForm(form: Form): Promise<void> {
    try {
      // Convert to backend format
      const backendFormData = FormTransformer.toBackendForm(form);
      
      let savedForm: BackendForm;
      
      // Check if form has an _id (exists in backend)
      if (form.id.startsWith('6') && form.id.length === 24) {
        // Update existing form
        savedForm = await apiService.updateForm(form.id, {
          title: backendFormData.title,
          description: backendFormData.description,
          isPublic: form.published,
        });
      } else {
        // Create new form
        savedForm = await apiService.createForm(backendFormData);
      }

      // Also save to localStorage for dashboard compatibility
      const forms = await this.getForms();
      const existingIndex = forms.findIndex(f => f.id === form.id || f.id === savedForm._id);
      
      const storedForm: StoredForm = {
        ...FormTransformer.toFrontendForm(savedForm),
        savedAt: new Date(),
      };

      if (existingIndex >= 0) {
        forms[existingIndex] = storedForm;
      } else {
        forms.push(storedForm);
      }

      localStorage.setItem('forms', JSON.stringify(forms));
      localStorage.setItem(`form_${savedForm._id}`, JSON.stringify(storedForm));
      
      console.log('Form saved to backend:', savedForm);
    } catch (error) {
      console.error('Error saving form to backend:', error);
      
      // Fallback to localStorage
      const forms = await this.getForms();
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

      localStorage.setItem('forms', JSON.stringify(forms));
      localStorage.setItem(`form_${form.id}`, JSON.stringify(form));
    }
  }

  static async deleteForm(formId: string): Promise<void> {
    try {
      // Try to delete from backend if it's a backend ID
      if (formId.startsWith('6') && formId.length === 24) {
        await apiService.deleteForm(formId);
      }
    } catch (error) {
      console.error('Error deleting form from backend:', error);
    }
    
    // Always clean up localStorage
    const forms = await this.getForms();
    const filteredForms = forms.filter(f => f.id !== formId);
    localStorage.setItem('forms', JSON.stringify(filteredForms));
    localStorage.removeItem(`form_${formId}`);
  }

  static async getFormById(id: string): Promise<StoredForm | null> {
    try {
      // Try to get from backend first if it's a backend ID
      if (id.startsWith('6') && id.length === 24) {
        const backendForm = await apiService.getFormById(id);
        const frontendForm = FormTransformer.toFrontendForm(backendForm);
        return {
          ...frontendForm,
          savedAt: new Date(backendForm.updatedAt),
        };
      }
    } catch (error) {
      console.error('Error getting form from backend:', error);
    }

    // Fallback to localStorage
    const forms = await this.getForms();
    return forms.find(f => f.id === id) || null;
  }

  // Response operations (still using localStorage for now)
  static getFormResponses(formId: string): FormResponse[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const responses = localStorage.getItem(`responses_${formId}`);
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
      localStorage.setItem(`responses_${formId}`, JSON.stringify(responses));
    } catch (error) {
      console.error('Error saving response to localStorage:', error);
    }
  }

  static getAllResponses(): { formId: string; responses: FormResponse[] }[] {
    if (typeof window === 'undefined') return [];
    
    try {
      const results: { formId: string; responses: FormResponse[] }[] = [];
      const forms = this.getForms();
      
      // This is async but we're in a sync function, so we'll use the localStorage version
      const storedForms = localStorage.getItem('forms');
      const localForms = storedForms ? JSON.parse(storedForms) : [];
      
      localForms.forEach((form: StoredForm) => {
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

  // Test backend connection
  static async testConnection(): Promise<boolean> {
    try {
      const response = await fetch('http://localhost:5000/');
      return response.ok;
    } catch (error) {
      console.error('Backend connection failed:', error);
      return false;
    }
  }
}