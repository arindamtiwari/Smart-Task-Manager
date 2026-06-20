/**
 * Smart Task Manager - Application Main Entry & Router Module
 */

import { store } from './store.js';
import { TaskUI } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize UI
    const ui = new TaskUI();

    // 2. Core DOM Elements cache (only app level controls)
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskPriority = document.getElementById('task-priority');
    const taskSearch = document.getElementById('task-search');
    const filterPriority = document.getElementById('filter-priority');
    const themeToggle = document.getElementById('theme-toggle');
    const tabBtns = document.querySelectorAll('.tab-btn');

    /**
     * Re-render current application state
     */
    function updateApp() {
        const filteredTasks = store.getFilteredTasks();
        const stats = store.getStats();

        // Render Lists & Stats
        ui.renderTasks(filteredTasks, {
            onDelete: (id) => {
                store.deleteTask(id);
                updateApp();
            },
            onToggle: (id) => {
                store.toggleTaskComplete(id);
                updateApp();
            },
            onEditSave: (id, newText) => {
                if (id !== null && newText !== null) {
                    store.editTask(id, newText);
                }
                updateApp();
            }
        });

        ui.renderStats(stats);
    }

    // 3. Setup Initial State from Storage
    
    // Apply Visual Theme
    ui.applyTheme(store.theme);

    // Sync Filter UI state with store values (if saved in LocalStorage)
    if (filterPriority) {
        filterPriority.value = store.priorityFilter;
    }
    
    tabBtns.forEach(btn => {
        const btnFilter = btn.getAttribute('data-filter');
        if (btnFilter === store.filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // 4. Bind Interactions

    // Theme Switch
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const newTheme = store.toggleTheme();
            ui.applyTheme(newTheme);
        });
    }

    // Submit New Task Form
    if (taskForm) {
        taskForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = taskInput.value;
            const priority = taskPriority.value || 'medium';
            
            if (text.trim()) {
                store.addTask(text, priority);
                taskInput.value = '';
                taskPriority.value = 'medium'; // Reset to default medium
                updateApp();
            }
        });
    }

    // Live Search
    if (taskSearch) {
        taskSearch.addEventListener('input', (e) => {
            store.setSearchQuery(e.target.value);
            updateApp();
        });
    }

    // Live Priority Filter Dropdown
    if (filterPriority) {
        filterPriority.addEventListener('change', (e) => {
            store.setPriorityFilter(e.target.value);
            updateApp();
        });
    }

    // Filter Navigation Tabs
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active style from all sibling tabs
            tabBtns.forEach(b => b.classList.remove('active'));
            // Apply to clicked tab
            btn.classList.add('active');

            // Save filter selection & refresh lists
            const selectedFilter = btn.getAttribute('data-filter');
            store.setFilter(selectedFilter);
            updateApp();
        });
    });

    // 5. Initial Rendering Trigger
    updateApp();
});
