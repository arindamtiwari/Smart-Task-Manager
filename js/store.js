/**
 * Smart Task Manager - State Management & Storage Module
 */

class TaskStore {
    constructor() {
        this.tasks = [];
        this.filter = 'all'; // 'all', 'pending', 'completed'
        this.searchQuery = '';
        this.priorityFilter = 'all'; // 'all', 'low', 'medium', 'high'
        this.theme = 'dark'; // 'dark', 'light'

        this.loadState();
    }

    /**
     * Load initial state from LocalStorage
     */
    loadState() {
        try {
            const savedTasks = localStorage.getItem('smart_tasks_list');
            this.tasks = savedTasks ? JSON.parse(savedTasks) : [];
        } catch (e) {
            console.error('Error parsing tasks from LocalStorage', e);
            this.tasks = [];
        }

        const savedFilter = localStorage.getItem('smart_tasks_filter');
        this.filter = savedFilter || 'all';

        const savedPriorityFilter = localStorage.getItem('smart_tasks_priority_filter');
        this.priorityFilter = savedPriorityFilter || 'all';

        const savedTheme = localStorage.getItem('smart_tasks_theme');
        this.theme = savedTheme || 'dark';
    }

    /**
     * Save current state to LocalStorage
     */
    saveState() {
        localStorage.setItem('smart_tasks_list', JSON.stringify(this.tasks));
        localStorage.setItem('smart_tasks_filter', this.filter);
        localStorage.setItem('smart_tasks_priority_filter', this.priorityFilter);
        localStorage.setItem('smart_tasks_theme', this.theme);
    }

    /**
     * Add a new task
     * @param {string} text 
     * @param {string} priority ('low', 'medium', 'high')
     * @returns {object} The created task
     */
    addTask(text, priority = 'medium') {
        const cleanedText = text.trim();
        if (!cleanedText) return null;

        const newTask = {
            id: 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
            text: cleanedText,
            completed: false,
            priority: priority,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(newTask); // Add to the top of the list
        this.saveState();
        return newTask;
    }

    /**
     * Delete a task by ID
     * @param {string} id 
     * @returns {boolean} True if successfully deleted
     */
    deleteTask(id) {
        const initialLength = this.tasks.length;
        this.tasks = this.tasks.filter(task => task.id !== id);
        const deleted = this.tasks.length < initialLength;
        if (deleted) {
            this.saveState();
        }
        return deleted;
    }

    /**
     * Toggle task completed status
     * @param {string} id 
     * @returns {object|null} The modified task
     */
    toggleTaskComplete(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveState();
            return task;
        }
        return null;
    }

    /**
     * Edit task text
     * @param {string} id 
     * @param {string} newText 
     * @returns {object|null} The modified task
     */
    editTask(id, newText) {
        const cleanedText = newText.trim();
        if (!cleanedText) return null;

        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.text = cleanedText;
            this.saveState();
            return task;
        }
        return null;
    }

    /**
     * Set status filter
     * @param {string} filter ('all', 'pending', 'completed')
     */
    setFilter(filter) {
        if (['all', 'pending', 'completed'].includes(filter)) {
            this.filter = filter;
            this.saveState();
        }
    }

    /**
     * Set priority filter
     * @param {string} priorityFilter ('all', 'low', 'medium', 'high')
     */
    setPriorityFilter(priorityFilter) {
        if (['all', 'low', 'medium', 'high'].includes(priorityFilter)) {
            this.priorityFilter = priorityFilter;
            this.saveState();
        }
    }

    /**
     * Set search query
     * @param {string} query 
     */
    setSearchQuery(query) {
        this.searchQuery = query.toLowerCase().trim();
    }

    /**
     * Toggle visual theme between dark and light
     * @returns {string} The new theme
     */
    toggleTheme() {
        this.theme = this.theme === 'dark' ? 'light' : 'dark';
        this.saveState();
        return this.theme;
    }

    /**
     * Retrieve list of tasks matching all filter rules
     * @returns {Array} List of filtered tasks
     */
    getFilteredTasks() {
        return this.tasks.filter(task => {
            // 1. Status Filter
            if (this.filter === 'pending' && task.completed) return false;
            if (this.filter === 'completed' && !task.completed) return false;

            // 2. Priority Filter
            if (this.priorityFilter !== 'all' && task.priority !== this.priorityFilter) return false;

            // 3. Search Query Filter
            if (this.searchQuery && !task.text.toLowerCase().includes(this.searchQuery)) return false;

            return true;
        });
    }

    /**
     * Get aggregate statistics of tasks
     * @returns {object} { total, pending, completed }
     */
    getStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.completed).length;
        const pending = total - completed;

        return { total, pending, completed };
    }
}

// Export single instance of the store
export const store = new TaskStore();
