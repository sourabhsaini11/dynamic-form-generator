export type FormElementType = 
  | 'text'
  | 'email'
  | 'number'
  | 'textarea'
  | 'dropdown'
  | 'radio'
  | 'checkbox'
  | 'toggle'
  | 'date'
  | 'rating'
  | 'file'
  | 'phone'
  | 'signature';

export interface ValidationRule {
  type: 'required' | 'pattern' | 'min' | 'max' | 'minLength' | 'maxLength' | 'email' | 'phone';
  value?: any;
  message: string;
}

export interface FormElementOption {
  label: string;
  value: string;
}

export interface FormElement {
  id: string;
  type: FormElementType;
  label: string;
  name: string;
  placeholder?: string;
  description?: string;
  required: boolean;
  validation: ValidationRule[];
  options?: FormElementOption[];
  defaultValue?: any;
  icon?: string;
  alignment?: 'left' | 'center' | 'right';
  errorMessage?: string;
  infoTooltip?: string;
  conditionalLogic?: ConditionalLogic;
  width?: 'full' | 'half' | 'third';
}

export interface ConditionalLogic {
  enabled: boolean;
  conditions: Condition[];
  action: 'show' | 'hide';
}

export interface Condition {
  fieldId: string;
  operator: 'equals' | 'not_equals' | 'contains' | 'greater_than' | 'less_than';
  value: any;
}

export interface FormStep {
  id: string;
  title: string;
  description?: string;
  elements: FormElement[];
}

export interface Form {
  id: string;
  title: string;
  description?: string;
  theme: FormTheme;
  steps: FormStep[];
  settings: FormSettings;
  createdAt: Date;
  updatedAt: Date;
  published: boolean;
  publicUrl?: string;
}

export interface FormTheme {
  primaryColor: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  errorColor: string;
  successColor: string;
  fontFamily: string;
  borderRadius: 'none' | 'sm' | 'md' | 'lg' | 'full';
}

export interface FormSettings {
  allowMultipleSubmissions: boolean;
  requireAuthentication: boolean;
  password?: string;
  submitButtonText: string;
  successMessage: string;
  redirectUrl?: string;
  notifications: {
    email?: string;
    webhook?: string;
  };
  duplicateProtection: boolean;
  captchaEnabled: boolean;
}

export interface FormResponse {
  id: string;
  formId: string;
  data: Record<string, any>;
  submittedAt: Date;
  userAgent?: string;
  ipAddress?: string;
}