const API_BASE_URL = 'http://localhost:5000/api';

export interface BackendForm {
  _id: string;
  title: string;
  description?: string;
  isPublic: boolean;
  questions: BackendQuestion[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendQuestion {
  _id: string;
  questionText: string;
  type: 'short_text' | 'long_text' | 'multiple_choice' | 'checkbox' | 'dropdown' | 'date' | 'time';
  isRequired: boolean;
  options: BackendOption[];
  createdAt: string;
  updatedAt: string;
}

export interface BackendOption {
  _id: string;
  optionText: string;
  orderIndex: number;
}

export interface CreateFormRequest {
  title: string;
  description?: string;
  questions: Omit<BackendQuestion, '_id' | 'createdAt' | 'updatedAt'>[];
}

export interface UpdateFormRequest {
  title?: string;
  description?: string;
  isPublic?: boolean;
}

class ApiService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response.json();
  }

  // Form endpoints
  async createForm(data: CreateFormRequest): Promise<BackendForm> {
    return this.makeRequest<BackendForm>('/forms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getFormById(id: string): Promise<BackendForm> {
    return this.makeRequest<BackendForm>(`/forms/${id}`);
  }

  async updateForm(id: string, data: UpdateFormRequest): Promise<BackendForm> {
    return this.makeRequest<BackendForm>(`/forms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteForm(id: string): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/forms/${id}`, {
      method: 'DELETE',
    });
  }

  // Question endpoints
  async createQuestion(data: Omit<BackendQuestion, '_id' | 'createdAt' | 'updatedAt'>): Promise<BackendQuestion> {
    return this.makeRequest<BackendQuestion>('/questions', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getQuestionById(id: string): Promise<BackendQuestion> {
    return this.makeRequest<BackendQuestion>(`/questions/${id}`);
  }

  async updateQuestion(id: string, data: Partial<BackendQuestion>): Promise<BackendQuestion> {
    return this.makeRequest<BackendQuestion>(`/questions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteQuestion(id: string): Promise<{ message: string }> {
    return this.makeRequest<{ message: string }>(`/questions/${id}`, {
      method: 'DELETE',
    });
  }
}

export const apiService = new ApiService();
export default apiService;