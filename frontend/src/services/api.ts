// API Configuration
const API_BASE_URL = 'http://localhost:8000/api';

// Types
export enum Priority {
    LOW = "LOW",
    MEDIUM = "MEDIUM",
    HIGH = "HIGH"
}

export enum Status {
    PENDING = "PENDING",
    COMPLETED = "COMPLETED",
    ARCHIVED = "ARCHIVED"
}

export interface Todo {
    id: number;
    title: string;
    description?: string;
    completed: boolean;
    priority: Priority;
    status: Status;
    due_date?: string;
    created_at?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    size: number;
    pages: number;
}

export interface TodoCreate {
    title: string;
    description?: string;
    completed?: boolean;
    priority?: Priority;
    status?: Status;
    due_date?: string;
}

export interface TodoUpdate {
    title?: string;
    description?: string;
    completed?: boolean;
    priority?: Priority;
    status?: Status;
    due_date?: string;
}

export interface TodoFilters {
    status?: Status;
    priority?: Priority;
    page?: number;
    size?: number;
}

// Helper for Auth Headers
let authToken: string | null = localStorage.getItem('token');

export const setAuthToken = (token: string | null) => {
    authToken = token;
    if (token) {
        localStorage.setItem('token', token);
    } else {
        localStorage.removeItem('token');
    }
};

const getAuthHeaders = () => {
    const headers: any = { 'Content-Type': 'application/json' };
    if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
    }
    return headers;
};

// API Functions
export const api = {
    // Auth Functions
    async login(credentials: any): Promise<any> {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
        });
        if (!response.ok) throw new Error('Login failed');
        return response.json();
    },

    async register(credentials: any): Promise<any> {
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
        });
        if (!response.ok) throw new Error('Registration failed');
        return response.json();
    },

    // Get all TODOs with filters
    async getTodos(filters?: TodoFilters): Promise<PaginatedResponse<Todo>> {
        const params = new URLSearchParams();
        if (filters?.status) params.append('status', filters.status);
        if (filters?.priority) params.append('priority', filters.priority);
        if (filters?.page) params.append('page', filters.page.toString());
        if (filters?.size) params.append('size', filters.size.toString());

        const response = await fetch(`${API_BASE_URL}/todos?${params.toString()}`, {
            headers: getAuthHeaders()
        });
        if (!response.ok) throw new Error('Failed to fetch TODOs');
        return response.json();
    },

    // Create a new TODO
    async createTodo(todo: TodoCreate): Promise<Todo> {
        const response = await fetch(`${API_BASE_URL}/todos`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(todo),
        });
        if (!response.ok) throw new Error('Failed to create TODO');
        return response.json();
    },

    // Update a TODO
    async updateTodo(id: number, updates: TodoUpdate): Promise<Todo> {
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(updates),
        });
        if (!response.ok) throw new Error('Failed to update TODO');
        return response.json();
    },

    // Delete a TODO
    async deleteTodo(id: number): Promise<void> {
        const response = await fetch(`${API_BASE_URL}/todos/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
        if (!response.ok) throw new Error('Failed to delete TODO');
    },
};
