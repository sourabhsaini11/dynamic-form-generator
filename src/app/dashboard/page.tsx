'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ApiStorage, StoredForm } from '@/lib/apiStorage';
import { FormResponse } from '@/types/form';
import { exportToCSV } from '@/lib/export';
import { 
  Plus, 
  FileText, 
  Eye, 
  Edit3, 
  Copy, 
  Trash2, 
  Share2,
  BarChart3,
  Clock,
  Users,
  TrendingUp,
  ChevronRight,
  Search,
  Filter,
  MoreVertical,
  Calendar,
  Download,
  Settings,
  Bell,
  Menu,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { formatDistanceToNow, format } from 'date-fns';

export default function Dashboard() {
  const [forms, setForms] = useState<StoredForm[]>([]);
  const [responses, setResponses] = useState<{ formId: string; responses: FormResponse[] }[]>([]);
  const [activeTab, setActiveTab] = useState<'forms' | 'responses'>('forms');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedForm, setSelectedForm] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const savedForms = await ApiStorage.getForms();
    const allResponses = ApiStorage.getAllResponses();
    setForms(savedForms);
    setResponses(allResponses);
  };

  const handleDeleteForm = async (formId: string) => {
    if (confirm('Are you sure you want to delete this form? This action cannot be undone.')) {
      await ApiStorage.deleteForm(formId);
      loadData();
      toast.success('Form deleted successfully');
    }
  };

  const handleDuplicateForm = async (form: StoredForm) => {
    const newForm = {
      ...form,
      id: `form_${Date.now()}`,
      title: `${form.title} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await ApiStorage.saveForm(newForm);
    loadData();
    toast.success('Form duplicated successfully');
  };

  const handleExportCSV = () => {
    try {
      const selectedResponses = selectedForm 
        ? responses.find(r => r.formId === selectedForm)?.responses || []
        : responses.flatMap(r => r.responses);
      
      if (selectedResponses.length === 0) {
        toast.error('No responses to export');
        return;
      }

      const filename = selectedForm 
        ? `${forms.find(f => f.id === selectedForm)?.title || 'form'}-responses.csv`
        : 'all-form-responses.csv';

      exportToCSV(selectedResponses, forms, filename);
      toast.success('CSV exported successfully!');
    } catch (error) {
      toast.error('Failed to export CSV');
      console.error(error);
    }
  };

  const filteredForms = forms.filter(form =>
    form.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalForms = forms.length;
  const totalResponses = responses.reduce((sum, r) => sum + r.responses.length, 0);
  const totalViews = forms.reduce((sum, form) => sum + (form.steps[0]?.elements.length || 0) * 10, 0);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
        {/* Logo */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-yellow-500 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-slate-900" />
            </div>
            <div>
              <h1 className="text-white font-semibold text-lg">Form Builder</h1>
              <p className="text-slate-400 text-xs">Create & Manage</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 p-4">
          <nav className="space-y-2">
            <button
              onClick={() => setActiveTab('forms')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                activeTab === 'forms'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <FileText className="h-5 w-5" />
              <span>Forms</span>
              <span className="ml-auto text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">
                {totalForms}
              </span>
            </button>
            
            <button
              onClick={() => setActiveTab('responses')}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${
                activeTab === 'responses'
                  ? 'bg-slate-800 text-white'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BarChart3 className="h-5 w-5" />
              <span>Responses</span>
              <span className="ml-auto text-xs bg-slate-700 text-slate-300 px-2 py-1 rounded-full">
                {totalResponses}
              </span>
            </button>
          </nav>
        </div>

        {/* User section */}
        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">U</span>
            </div>
            <div className="flex-1">
              <p className="text-white text-sm font-medium">User</p>
              <p className="text-slate-400 text-xs">Administrator</p>
            </div>
            <Settings className="h-4 w-4 text-slate-400" />
          </div>
        </div>
        
        {/* Mobile Close Button */}
        <button
          onClick={() => setSidebarOpen(false)}
          className="absolute top-4 right-4 p-2 text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="p-2 text-gray-600 hover:text-gray-900 lg:hidden"
              >
                <Menu className="h-6 w-6" />
              </button>
              
              <div>
                <h2 className="text-xl lg:text-2xl font-bold text-gray-900">
                  {activeTab === 'forms' ? 'Forms' : 'Responses'}
                </h2>
                <p className="text-gray-600 mt-1 text-sm lg:text-base">
                  {activeTab === 'forms' 
                    ? 'Create and manage your forms'
                    : 'View and analyze form responses'
                  }
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2 lg:space-x-4">
              <Button variant="outline" size="sm" className="hidden sm:flex">
                <Bell className="h-4 w-4" />
              </Button>
              
              {activeTab === 'forms' ? (
                <Link href="/builder">
                  <Button className="bg-yellow-500 hover:bg-yellow-600 text-slate-900" size="sm">
                    <Plus className="h-4 w-4 mr-0 sm:mr-2" />
                    <span className="hidden sm:inline">Create Form</span>
                  </Button>
                </Link>
              ) : (
                <Button 
                  onClick={handleExportCSV}
                  className="bg-yellow-500 hover:bg-yellow-600 text-slate-900"
                  size="sm"
                  disabled={totalResponses === 0}
                >
                  <Download className="h-4 w-4 mr-0 sm:mr-2" />
                  <span className="hidden sm:inline">Export CSV</span>
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Stats Cards */}
        <div className="p-4 lg:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6 mb-6 lg:mb-8">
            <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Forms</p>
                  <p className="text-2xl font-bold text-gray-900">{totalForms}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Responses</p>
                  <p className="text-2xl font-bold text-gray-900">{totalResponses}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold text-gray-900">{totalViews}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-3 lg:gap-4 mb-4 lg:mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm lg:text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              />
            </div>
            <Button variant="outline" className="border-gray-300" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              <span className="hidden sm:inline">Filters</span>
            </Button>
          </div>

          {/* Content */}
          {activeTab === 'forms' ? (
            <FormsTab 
              forms={filteredForms} 
              onDelete={handleDeleteForm}
              onDuplicate={handleDuplicateForm}
            />
          ) : (
            <ResponsesTab 
              responses={responses} 
              forms={forms}
              selectedForm={selectedForm}
              onSelectForm={setSelectedForm}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function FormsTab({ 
  forms, 
  onDelete, 
  onDuplicate 
}: { 
  forms: StoredForm[]; 
  onDelete: (id: string) => void;
  onDuplicate: (form: StoredForm) => void;
}) {
  if (forms.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No forms yet</h3>
        <p className="text-gray-500 mb-6">Create your first form to get started</p>
        <Link href="/builder">
          <Button className="bg-yellow-500 hover:bg-yellow-600 text-slate-900">
            <Plus className="h-4 w-4 mr-2" />
            Create Form
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
      {forms.map((form) => (
        <FormCard 
          key={form.id} 
          form={form} 
          onDelete={onDelete}
          onDuplicate={onDuplicate}
        />
      ))}
    </div>
  );
}

function FormCard({ 
  form, 
  onDelete, 
  onDuplicate 
}: { 
  form: StoredForm; 
  onDelete: (id: string) => void;
  onDuplicate: (form: StoredForm) => void;
}) {
  const responses = ApiStorage.getFormResponses(form.id);
  const responseCount = responses.length;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
              {form.title}
            </h3>
            <p className="text-sm text-gray-600 mb-3 line-clamp-2">
              {form.description || 'No description'}
            </p>
          </div>
          <FormDropdown form={form} onDelete={onDelete} onDuplicate={onDuplicate} />
        </div>

        <div className="flex items-center text-sm text-gray-500 mb-4">
          <Clock className="h-4 w-4 mr-1" />
          {formatDistanceToNow(new Date(form.savedAt), { addSuffix: true })}
        </div>

        <div className="flex items-center justify-between mb-4 text-xs sm:text-sm">
          <div className="flex items-center">
            <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1 text-gray-400" />
            <span className="text-gray-600">{responseCount} responses</span>
          </div>
          <div className="flex items-center">
            <FileText className="h-3 w-3 sm:h-4 sm:w-4 mr-1 text-gray-400" />
            <span className="text-gray-600">{form.steps.reduce((sum, step) => sum + step.elements.length, 0)} fields</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Link href={`/preview/${form.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full border-gray-300 text-xs sm:text-sm">
              <Eye className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Preview</span>
              <span className="sm:hidden">View</span>
            </Button>
          </Link>
          <Link href={`/builder?id=${form.id}`} className="flex-1">
            <Button size="sm" className="w-full bg-yellow-500 hover:bg-yellow-600 text-slate-900 text-xs sm:text-sm">
              <Edit3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              Edit
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function FormDropdown({ 
  form, 
  onDelete, 
  onDuplicate 
}: { 
  form: StoredForm; 
  onDelete: (id: string) => void;
  onDuplicate: (form: StoredForm) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const handleShare = () => {
    const url = `${window.location.origin}/preview/${form.id}`;
    navigator.clipboard.writeText(url);
    toast.success('Form link copied to clipboard!');
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setIsOpen(!isOpen)}
        className="text-gray-400 hover:text-gray-600"
      >
        <MoreVertical className="h-4 w-4" />
      </Button>
      
      {isOpen && (
        <div className="absolute right-0 top-8 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
          <button
            onClick={() => { onDuplicate(form); setIsOpen(false); }}
            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 rounded-t-lg"
          >
            <Copy className="h-4 w-4 inline mr-2" />
            Duplicate
          </button>
          <button
            onClick={handleShare}
            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
          >
            <Share2 className="h-4 w-4 inline mr-2" />
            Share
          </button>
          <button
            onClick={() => { onDelete(form.id); setIsOpen(false); }}
            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-50 rounded-b-lg"
          >
            <Trash2 className="h-4 w-4 inline mr-2" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}

function ResponsesTab({ 
  responses, 
  forms,
  selectedForm,
  onSelectForm
}: { 
  responses: { formId: string; responses: FormResponse[] }[];
  forms: StoredForm[];
  selectedForm: string | null;
  onSelectForm: (formId: string | null) => void;
}) {
  if (responses.length === 0) {
    return (
      <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
        <BarChart3 className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No responses yet</h3>
        <p className="text-gray-500">Responses will appear here when users submit your forms</p>
      </div>
    );
  }

  const selectedResponses = selectedForm 
    ? responses.find(r => r.formId === selectedForm)?.responses || []
    : responses.flatMap(r => r.responses);

  return (
    <div className="space-y-6">
      {/* Form Selector */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={selectedForm === null ? "default" : "outline"}
          onClick={() => onSelectForm(null)}
          className={selectedForm === null ? "bg-yellow-500 hover:bg-yellow-600 text-slate-900" : "border-gray-300"}
        >
          All Forms ({responses.reduce((sum, r) => sum + r.responses.length, 0)})
        </Button>
        {responses.map(({ formId, responses: formResponses }) => {
          const form = forms.find(f => f.id === formId);
          return (
            <Button
              key={formId}
              variant={selectedForm === formId ? "default" : "outline"}
              onClick={() => onSelectForm(formId)}
              className={`text-xs sm:text-sm ${selectedForm === formId ? "bg-yellow-500 hover:bg-yellow-600 text-slate-900" : "border-gray-300"}`}
            >
              <span className="truncate max-w-[150px] sm:max-w-none">
                {form?.title || 'Unknown Form'} ({formResponses.length})
              </span>
            </Button>
          );
        })}
      </div>

      {/* Responses List */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              Responses ({selectedResponses.length})
            </h3>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {selectedResponses.map((response) => {
            const form = forms.find(f => f.id === response.formId);
            return (
              <div key={response.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {form?.title || 'Unknown Form'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {format(new Date(response.submittedAt), 'MMM d, yyyy at h:mm a')}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4 text-xs sm:text-sm">
                  {Object.entries(response.data).slice(0, 6).map(([key, value]) => (
                    <div key={key}>
                      <span className="text-gray-500 block sm:inline">{key}:</span>
                      <span className="text-gray-900 ml-0 sm:ml-1 block sm:inline truncate">
                        {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}