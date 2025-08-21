import { FormResponse } from '@/types/form';
import { StoredForm } from './storage';

export function exportToCSV(responses: FormResponse[], forms: StoredForm[], filename?: string) {
  if (responses.length === 0) {
    throw new Error('No responses to export');
  }

  // Get all unique field names across all responses
  const allFields = new Set<string>();
  responses.forEach(response => {
    Object.keys(response.data).forEach(field => allFields.add(field));
  });

  // Create headers
  const headers = [
    'Response ID',
    'Form Name',
    'Submitted At',
    'User Agent',
    'IP Address',
    ...Array.from(allFields)
  ];

  // Create rows
  const rows = responses.map(response => {
    const form = forms.find(f => f.id === response.formId);
    const row = [
      response.id,
      form?.title || 'Unknown Form',
      new Date(response.submittedAt).toLocaleString(),
      response.userAgent || '',
      response.ipAddress || '',
    ];

    // Add field values in the same order as headers
    allFields.forEach(field => {
      const value = response.data[field];
      if (Array.isArray(value)) {
        row.push(value.join('; '));
      } else if (typeof value === 'object' && value !== null) {
        row.push(JSON.stringify(value));
      } else {
        row.push(String(value || ''));
      }
    });

    return row;
  });

  // Convert to CSV format
  const csvContent = [headers, ...rows]
    .map(row => 
      row.map(cell => {
        // Escape quotes and wrap in quotes if needed
        const cellStr = String(cell);
        if (cellStr.includes(',') || cellStr.includes('"') || cellStr.includes('\n')) {
          return `"${cellStr.replace(/"/g, '""')}"`;
        }
        return cellStr;
      }).join(',')
    )
    .join('\n');

  // Download the file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename || `form-responses-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}