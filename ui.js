/**
 * Smart Task Manager - DOM Rendering & User Interface Module
 */

export class TaskUI {
    constructor() {
        // DOM Cache
        this.taskList = document.getElementById('task-list');
        this.statsTotal = document.getElementById('stats-total');
        this.statsPending = document.getElementById('stats-pending');
        this.statsCompleted = document.getElementById('stats-completed');
        this.emptyState = document.getElementById('empty-state');
        this.htmlElement = document.documentElement;

        // Editing ID tracking
        this.editingTaskId = null;
    }

    /**
     * Set the current task that is being inline edited
     * @param {string|null} id 
     */
    setEditingTaskId(id) {
        this.editingTaskId = id;
    }

    /**
     * Escape HTML content to prevent XSS issues
     * @param {string} str 
     * @returns {string} Safe string
     */
    escapeHtml(str) {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    }

    /**
     * Format ISO datetime into elegant human-readable date/time
     * @param {string} isoString 
     * @returns {string} Formatted string
     */
    formatDate(isoString) {
        if (!isoString) return '';
        const date = new Date(isoString);
        
        // Example: Oct 24, 2023 at 5:10 PM
        const dateOptions = { month: 'short', day: 'numeric' };
        const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
        
        return `${date.toLocaleDateString(undefined, dateOptions)} at ${date.toLocaleTimeString(undefined, timeOptions)}`;
    }

    /**
     * Apply theme class to HTML element
     * @param {string} theme ('dark', 'light')
     */
    applyTheme(theme) {
        this.htmlElement.setAttribute('data-theme', theme);
    }

    /**
     * Render the active stats counts in dashboard cards
     * @param {object} stats { total, pending, completed }
     */
    renderStats(stats) {
        if (this.statsTotal) this.statsTotal.textContent = stats.total;
        if (this.statsPending) this.statsPending.textContent = stats.pending;
        if (this.statsCompleted) this.statsCompleted.textContent = stats.completed;
    }

    /**
     * Render lists of tasks matching active search/filter settings
     * @param {Array} tasks List of tasks
     * @param {object} callbacks Event callback handlers
     */
    renderTasks(tasks, callbacks = {}) {
        const { onDelete, onToggle, onEditSave } = callbacks;

        if (!this.taskList) return;

        // Toggle Empty State Visibility
        if (tasks.length === 0) {
            this.taskList.style.display = 'none';
            if (this.emptyState) this.emptyState.style.display = 'flex';
            this.taskList.innerHTML = '';
            return;
        }

        this.taskList.style.display = 'flex';
        if (this.emptyState) this.emptyState.style.display = 'none';

        // Reuse elements or clear list and build nodes
        this.taskList.innerHTML = '';

        tasks.forEach(task => {
            const isEditing = this.editingTaskId === task.id;

            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.setAttribute('data-id', task.id);

            li.innerHTML = `
                <div class="task-left">
                    <label class="checkbox-container" aria-label="Toggle task completed">
                        <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                    <div class="task-details">
                        ${isEditing ? `
                            <input type="text" class="edit-task-input" value="${this.escapeHtml(task.text)}" aria-label="Edit task name">
                        ` : `
                            <span class="task-text">${this.escapeHtml(task.text)}</span>
                        `}
                        <div class="task-meta">
                            <span class="priority-badge ${task.priority}">${task.priority}</span>
                            <span class="task-date">${this.formatDate(task.createdAt)}</span>
                        </div>
                    </div>
                </div>
                <div class="task-actions">
                    ${isEditing ? `
                        <button class="edit-btn save-btn" aria-label="Save changes">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </button>
                    ` : `
                        <button class="edit-btn" aria-label="Edit task name">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>
                        </button>
                    `}
                    <button class="delete-btn" aria-label="Delete task">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                </div>
            `;

            // Event Attachment
            
            // 1. Toggle Checkbox
            const checkbox = li.querySelector('.task-checkbox');
            if (checkbox) {
                checkbox.addEventListener('change', () => {
                    if (onToggle) onToggle(task.id);
                });
            }

            // 2. Edit Action
            const editBtn = li.querySelector('.edit-btn');
            if (editBtn) {
                editBtn.addEventListener('click', () => {
                    if (isEditing) {
                        // Saving
                        const input = li.querySelector('.edit-task-input');
                        const newText = input ? input.value : '';
                        this.editingTaskId = null;
                        if (onEditSave) onEditSave(task.id, newText);
                    } else {
                        // Turning edit mode on
                        this.editingTaskId = task.id;
                        if (onEditSave) onEditSave(null, null); // Trigger render update
                    }
                });
            }

            // 3. Edit Input Events (Enter / Escape)
            if (isEditing) {
                const editInput = li.querySelector('.edit-task-input');
                if (editInput) {
                    editInput.focus();
                    // Select all text in input to make editing quick
                    editInput.select();

                    editInput.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter') {
                            const newText = editInput.value;
                            this.editingTaskId = null;
                            if (onEditSave) onEditSave(task.id, newText);
                        } else if (e.key === 'Escape') {
                            this.editingTaskId = null;
                            if (onEditSave) onEditSave(null, null); // Trigger rerender without save
                        }
                    });
                }
            }

            // 4. Delete Action (with fade-out)
            const deleteBtn = li.querySelector('.delete-btn');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', () => {
                    // Trigger CSS fade-out transition
                    li.classList.add('fade-out');
                    // Wait for normal transition speed (300ms) before deleting from state
                    setTimeout(() => {
                        if (onDelete) onDelete(task.id);
                    }, 300);
                });
            }

            this.taskList.appendChild(li);
        });
    }
}
