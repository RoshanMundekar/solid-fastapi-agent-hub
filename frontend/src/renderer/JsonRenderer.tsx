import { Component, For, Show } from 'solid-js';
import { Todo } from '../services/api';

interface UIConfig {
    type: string;
    className?: string;
    text?: string;
    children?: UIConfig[];
    binding?: string;
    action?: string;
    inputType?: string;
    id?: string;
    placeholder?: string;
    emptyState?: UIConfig;
    itemTemplate?: UIConfig;
    completedClass?: string;
    hideIfEmpty?: boolean;
    options?: { label: string; value: string }[];
    classMap?: Record<string, string>;
}

interface JsonRendererProps {
    config: UIConfig;
    state: any;
    actions: any;
    item?: any;
}

export const JsonRenderer: Component<JsonRendererProps> = (props) => {
    const renderElement = (config: UIConfig, item?: any): any => {
        const { type, className, text, children, binding, action, inputType, id, placeholder, emptyState, itemTemplate, completedClass, hideIfEmpty } = config;

        // Get value from binding
        const getValue = () => {
            if (!binding) return text;
            if (item) return item[binding];
            const value = props.state[binding];
            // If it's a signal function, call it to get the value
            return typeof value === 'function' ? value() : value;
        };

        // Handle different element types
        switch (type) {
            case 'container':
            case 'div':
                const divValue = getValue();
                return (
                    <div class={className}>
                        {divValue}
                        {children?.map(child => renderElement(child, item))}
                    </div>
                );

            case 'header':
                return (
                    <header class={className}>
                        {children?.map(child => renderElement(child))}
                    </header>
                );

            case 'h1':
                return <h1 class={className}>{text}</h1>;

            case 'p':
                return <p class={className}>{text}</p>;

            case 'card':
                return (
                    <div class={className}>
                        {children?.map(child => renderElement(child))}
                    </div>
                );

            case 'input-group':
                return (
                    <div class={className}>
                        {children?.map(child => renderElement(child))}
                    </div>
                );

            case 'input':
                return (
                    <input
                        type={inputType || 'text'}
                        id={id}
                        class={className}
                        placeholder={placeholder}
                        value={getValue()}
                        onInput={(e) => {
                            if (binding && props.state[`set${binding.charAt(0).toUpperCase()}${binding.slice(1)}`]) {
                                props.state[`set${binding.charAt(0).toUpperCase()}${binding.slice(1)}`](e.currentTarget.value);
                            }
                        }}
                    />
                );

            case 'button':
                return (
                    <button
                        class={className}
                        onClick={() => {
                            if (action && props.actions[action]) {
                                props.actions[action](item);
                            }
                        }}
                    >
                        {text}
                    </button>
                );

            case 'select':
                return (
                    <select
                        class={className}
                        value={getValue()}
                        onChange={(e) => {
                            if (binding && props.state[`set${binding.charAt(0).toUpperCase()}${binding.slice(1)}`]) {
                                props.state[`set${binding.charAt(0).toUpperCase()}${binding.slice(1)}`](e.currentTarget.value);
                            }
                        }}
                    >
                        {config.options?.map((opt: any) => (
                            <option value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                );

            case 'date':
                return (
                    <input
                        type="date"
                        class={className}
                        value={getValue() || ''}
                        onInput={(e) => {
                            if (binding && props.state[`set${binding.charAt(0).toUpperCase()}${binding.slice(1)}`]) {
                                props.state[`set${binding.charAt(0).toUpperCase()}${binding.slice(1)}`](e.currentTarget.value);
                            }
                        }}
                    />
                );

            case 'badge':
                const badgeValue = getValue();
                const badgeClass = `${className} ${config.classMap ? config.classMap[badgeValue] || '' : ''}`;
                return <span class={badgeClass}>{badgeValue}</span>;

            case 'checkbox':
                return (
                    <input
                        type="checkbox"
                        class={className}
                        checked={getValue()}
                        onChange={() => {
                            if (action && props.actions[action]) {
                                props.actions[action](item);
                            }
                        }}
                    />
                );

            case 'table':
                const getTableData = () => {
                    const val = props.state[binding || 'todos'];
                    const list = typeof val === 'function' ? val() : val;
                    return Array.isArray(list) ? list : [];
                };

                const columns = config.children || []; // We use children as columns def

                // Pagination accessors
                const currentPage = typeof props.state.page === 'function' ? props.state.page() : 1;
                const totalPages = typeof props.state.totalPages === 'function' ? props.state.totalPages() : 1;

                return (
                    <div class="table-container">
                        <table class={className}>
                            <thead>
                                <tr>
                                    <For each={columns}>
                                        {(col) => <th>{col.text}</th>}
                                    </For>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                <For each={getTableData()}>
                                    {(item) => (
                                        <tr>
                                            <For each={columns}>
                                                {(col) => (
                                                    <td>
                                                        {col.type ? renderElement(col, item) : (item[col.binding || ''] || '')}
                                                    </td>
                                                )}
                                            </For>
                                            <td>
                                                <div class="action-buttons">
                                                    <button class="btn-icon" onClick={() => props.actions.toggleTodo(item)}>
                                                        {item.completed ? '↩️' : '✅'}
                                                    </button>
                                                    <button class="btn-icon delete" onClick={() => props.actions.deleteTodo(item)}>
                                                        🗑️
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </For>
                            </tbody>
                        </table>

                        {/* Pagination Controls */}
                        <div class="pagination-controls">
                            <button
                                class="btn btn-secondary"
                                disabled={currentPage <= 1}
                                onClick={() => props.actions.prevPage()}
                            >
                                Previous
                            </button>
                            <span class="page-info">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                class="btn btn-secondary"
                                disabled={currentPage >= totalPages}
                                onClick={() => props.actions.nextPage()}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                );

            case 'todo-list':
                // Create a derived accessor for the list
                const getTodosList = () => {
                    const val = props.state[binding || 'todos'];
                    const list = typeof val === 'function' ? val() : val;
                    console.log('JsonRenderer todo-list:', list); // Debug log
                    return Array.isArray(list) ? list : [];
                };

                return (
                    <div class={className}>
                        <Show
                            when={getTodosList().length > 0}
                            fallback={emptyState ? renderElement(emptyState) : null}
                        >
                            <For each={getTodosList()}>
                                {(todo) => {
                                    if (!itemTemplate) return null;
                                    return renderTodoItem(itemTemplate, todo);
                                }}
                            </For>
                        </Show>
                    </div>
                );

            case 'empty-state':
                return (
                    <div class={className}>
                        {children?.map(child => renderElement(child))}
                    </div>
                );

            case 'todo-item':
                const isCompleted = item?.completed;
                const itemClass = isCompleted && completedClass
                    ? `${className} ${completedClass}`
                    : className;
                return (
                    <div class={itemClass}>
                        {children?.map(child => renderElement(child, item))}
                    </div>
                );

            default:
                // For unknown types, render as div with text content
                const value = getValue();
                if (hideIfEmpty && (!value || value === '')) return null;
                return <div class={className}>{value || text}</div>;
        }
    };

    const renderTodoItem = (template: UIConfig, todo: Todo) => {
        return renderElement(template, todo);
    };

    return <>{renderElement(props.config)}</>;
};
