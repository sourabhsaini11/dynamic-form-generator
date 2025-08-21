import { FormElementType } from '@/types/form';
import {
  Type,
  Mail,
  Hash,
  AlignLeft,
  ChevronDown,
  CircleDot,
  CheckSquare,
  ToggleLeft,
  Calendar,
  Star,
  Upload,
  Phone,
  PenTool,
} from 'lucide-react';

export interface ElementTemplate {
  type: FormElementType;
  label: string;
  icon: any;
  defaultProps: {
    label: string;
    placeholder?: string;
    required: boolean;
    validation: any[];
  };
}

export const FORM_ELEMENTS: ElementTemplate[] = [
  {
    type: 'text',
    label: 'Text Input',
    icon: Type,
    defaultProps: {
      label: 'Text Field',
      placeholder: 'Enter text...',
      required: false,
      validation: [],
    },
  },
  {
    type: 'email',
    label: 'Email',
    icon: Mail,
    defaultProps: {
      label: 'Email Address',
      placeholder: 'email@example.com',
      required: false,
      validation: [
        {
          type: 'email',
          message: 'Please enter a valid email address',
        },
      ],
    },
  },
  {
    type: 'number',
    label: 'Number',
    icon: Hash,
    defaultProps: {
      label: 'Number Field',
      placeholder: 'Enter number...',
      required: false,
      validation: [],
    },
  },
  {
    type: 'textarea',
    label: 'Text Area',
    icon: AlignLeft,
    defaultProps: {
      label: 'Text Area',
      placeholder: 'Enter long text...',
      required: false,
      validation: [],
    },
  },
  {
    type: 'dropdown',
    label: 'Dropdown',
    icon: ChevronDown,
    defaultProps: {
      label: 'Dropdown',
      placeholder: 'Select an option',
      required: false,
      validation: [],
    },
  },
  {
    type: 'radio',
    label: 'Radio Group',
    icon: CircleDot,
    defaultProps: {
      label: 'Radio Group',
      required: false,
      validation: [],
    },
  },
  {
    type: 'checkbox',
    label: 'Checkbox',
    icon: CheckSquare,
    defaultProps: {
      label: 'Checkbox',
      required: false,
      validation: [],
    },
  },
  {
    type: 'toggle',
    label: 'Toggle',
    icon: ToggleLeft,
    defaultProps: {
      label: 'Toggle Switch',
      required: false,
      validation: [],
    },
  },
  {
    type: 'date',
    label: 'Date Picker',
    icon: Calendar,
    defaultProps: {
      label: 'Date',
      placeholder: 'Select date',
      required: false,
      validation: [],
    },
  },
  {
    type: 'rating',
    label: 'Rating',
    icon: Star,
    defaultProps: {
      label: 'Rating',
      required: false,
      validation: [],
    },
  },
  {
    type: 'file',
    label: 'File Upload',
    icon: Upload,
    defaultProps: {
      label: 'File Upload',
      placeholder: 'Choose file...',
      required: false,
      validation: [],
    },
  },
  {
    type: 'phone',
    label: 'Phone Number',
    icon: Phone,
    defaultProps: {
      label: 'Phone Number',
      placeholder: '+1 (555) 000-0000',
      required: false,
      validation: [
        {
          type: 'phone',
          message: 'Please enter a valid phone number',
        },
      ],
    },
  },
  {
    type: 'signature',
    label: 'Signature',
    icon: PenTool,
    defaultProps: {
      label: 'Signature',
      required: false,
      validation: [],
    },
  },
];