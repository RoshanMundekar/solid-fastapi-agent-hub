import { Component, createSignal, onMount, Show } from 'solid-js';
import { JsonRenderer } from './renderer/JsonRenderer';
import { api, Todo, Priority, Status, setAuthToken } from './services/api';
import todoUiConfig from './ui/todo_ui.json';
import loginUiConfig from './ui/login_ui.json';
import registerUiConfig from './ui/register_ui.json';
import './index.css';

const App: Component = () => {
    // Auth State
    const [view, setView] = createSignal<'login' | 'register' | 'todo'>('login');
    const [authEmail, setAuthEmail] = createSignal('');
    const [authPassword, setAuthPassword] = createSignal('');

    // Todo State
    const [todos, setTodos] = createSignal<Todo[]>([]);
    const [todoTitle, setTodoTitle] = createSignal('');
    const [todoDescription, setTodoDescription] = createSignal('');
    const [todoPriority, setTodoPriority] = createSignal<Priority>(Priority.MEDIUM);
    const [todoDueDate, setTodoDueDate] = createSignal('');

    // Pagination State
    const [page, setPage] = createSignal(1);
    const [pageSize, setPageSize] = createSignal(10);
    const [totalTodos, setTotalTodos] = createSignal(0);
    const [totalPages, setTotalPages] = createSignal(0);

    // UI State
    const [isLoading, setIsLoading] = createSignal(false);
    const [errorMsg, setErrorMsg] = createSignal<string | null>(null);
    const [toast, setToast] = createSignal<{ message: string; type: 'success' | 'error' } | null>(null);
    const [isMenuOpen, setIsMenuOpen] = createSignal(false);

    // Toast Helper
    const showToast = (message: string, type: 'success' | 'error' = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    // Initial Auth Check
    onMount(() => {
        const token = localStorage.getItem('token');
        if (token) {
            setAuthToken(token);
            setView('todo');
            loadTodos();
        }
    });

    const loadTodos = async () => {
        setIsLoading(true);
        try {
            const response = await api.getTodos({ page: page(), size: pageSize() });
            console.log('App fetched todos:', response);
            setTodos(response.items);
            setTotalTodos(response.total);
            setTotalPages(response.pages);
        } catch (error) {
            console.error('Failed to load TODOs:', error);
            logout();
        } finally {
            setIsLoading(false);
        }
    };

    // Refresh when page changes
    const changePage = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages()) {
            setPage(newPage);
            loadTodos();
        }
    };

    const logout = () => {
        setAuthToken(null);
        setTodos([]);
        setView('login');
        setIsMenuOpen(false);
        showToast('Logged out successfully', 'success');
    };

    // Actions
    const actions = {
        login: async () => {
            setIsLoading(true);
            setErrorMsg(null);
            try {
                const result = await api.login({ email: authEmail(), password: authPassword() });
                setAuthToken(result.access_token);
                setAuthEmail('');
                setAuthPassword('');
                setView('todo');
                loadTodos();
                showToast('Welcome back!', 'success');
            } catch (err) {
                setErrorMsg('Login failed. Check credentials.');
                showToast('Login failed', 'error');
            } finally {
                setIsLoading(false);
            }
        },

        register: async () => {
            setIsLoading(true);
            setErrorMsg(null);
            try {
                await api.register({ email: authEmail(), password: authPassword() });
                const result = await api.login({ email: authEmail(), password: authPassword() });
                setAuthToken(result.access_token);
                setAuthEmail('');
                setAuthPassword('');
                setView('todo');
                loadTodos();
                showToast('Account created successfully!', 'success');
            } catch (err) {
                setErrorMsg('Registration failed. Email might be taken.');
                showToast('Registration failed', 'error');
            } finally {
                setIsLoading(false);
            }
        },

        switchToRegister: () => setView('register'),
        switchToLogin: () => setView('login'),
        logout: () => logout(),

        addTodo: async () => {
            const title = todoTitle().trim();
            if (!title) return;
            try {
                const newTodo = await api.createTodo({
                    title,
                    description: todoDescription().trim() || undefined,
                    completed: false,
                    priority: todoPriority(),
                    due_date: todoDueDate() || undefined,
                    status: Status.PENDING
                });
                // Reload to update list/pagination
                loadTodos();
                setTodoTitle('');
                setTodoDescription('');
                setTodoPriority(Priority.MEDIUM);
                setTodoDueDate('');
                showToast('Task added successfully', 'success');
            } catch (error) {
                showToast('Failed to create task', 'error');
            }
        },

        toggleTodo: async (todo: Todo) => {
            try {
                const newStatus = !todo.completed ? Status.COMPLETED : Status.PENDING;
                await api.updateTodo(todo.id, {
                    completed: !todo.completed,
                    status: newStatus
                });
                loadTodos(); // Refresh for data consistency
            } catch (error) {
                showToast('Failed to update task', 'error');
            }
        },

        deleteTodo: async (todo: Todo) => {
            if (!confirm('Are you sure you want to delete this task?')) return;
            try {
                await api.deleteTodo(todo.id);
                loadTodos(); // Refresh for pagination
                showToast('Task deleted', 'success');
            } catch (error) {
                showToast('Failed to delete task', 'error');
            }
        },

        // Pagination
        nextPage: () => changePage(page() + 1),
        prevPage: () => changePage(page() - 1),
    };

    const state = {
        authEmail, authPassword, setAuthEmail, setAuthPassword,
        todos, todoTitle, todoDescription, todoPriority, todoDueDate,
        setTodoTitle, setTodoDescription, setTodoPriority, setTodoDueDate,
        page, totalPages, totalTodos
    };

    const getCurrentConfig = () => {
        switch (view()) {
            case 'login': return loginUiConfig;
            case 'register': return registerUiConfig;
            case 'todo': return todoUiConfig;
            default: return loginUiConfig;
        }
    };

    return (
        <div class="app-wrapper">
            {/* Navbar */}
            <nav class="navbar">
                <div class="nav-brand">✨ TodoApp</div>
                <button class="nav-toggle" onClick={() => setIsMenuOpen(!isMenuOpen())}>☰</button>
                <div class={`nav-menu ${isMenuOpen() ? 'open' : ''}`}>
                    {view() === 'todo' ? (
                        <>
                            <span class="nav-item">Dashboard</span>
                            <button class="nav-item btn-link-nav" onClick={logout}>Logout</button>
                        </>
                    ) : (
                        <span class="nav-item">Welcome</span>
                    )}
                </div>
            </nav>

            <div class="main-content">
                {isLoading() && <div class="loading-overlay">Loading...</div>}
                {errorMsg() && <div class="error-banner">{errorMsg()}</div>}
                {toast() && (
                    <div class={`toast toast-${toast()?.type}`}>
                        {toast()?.message}
                    </div>
                )}

                <JsonRenderer
                    config={getCurrentConfig() as any}
                    state={state}
                    actions={actions}
                />
            </div>
        </div>
    );
};

export default App;
