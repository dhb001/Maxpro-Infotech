/**
 * Content Editor Module
 * Handles inline content editing with visual indicators and formatting options
 */

const ContentEditor = {
    // Configuration
    config: {
        editableSelector: '[data-editable]',
        editorClass: 'content-editor',
        activeClass: 'content-editing',
        highlightClass: 'content-editable',
        autoSaveDelay: 2000, // 2 seconds
        maxHistorySize: 50
    },

    // State
    state: {
        isEditMode: false,
        currentEditor: null,
        activeElement: null,
        originalContent: null,
        autoSaveTimer: null,
        history: [],
        historyIndex: -1,
        hasUnsavedChanges: false
    },

    // Initialize content editor
    init() {
        this.createEditorStyles();
        this.bindEvents();
        this.detectEditMode();
        console.log('Content Editor initialized');
    },

    // Detect if we're in edit mode (from URL parameter or admin session)
    detectEditMode() {
        const urlParams = new URLSearchParams(window.location.search);
        const editMode = urlParams.get('edit') === 'true';
        const isAuthenticated = window.AuthManager && window.AuthManager.isAuthenticated();
        
        if (editMode && isAuthenticated) {
            this.enableEditMode();
        }
    },

    // Create CSS styles for the editor
    createEditorStyles() {
        const style = document.createElement('style');
        style.textContent = `
            /* Content Editor Styles */
            .content-editable {
                position: relative;
                outline: 2px dashed transparent;
                transition: outline-color 0.3s ease;
                cursor: pointer;
                border-radius: 4px;
                padding: 4px;
                margin: -4px;
            }
            
            .content-editable:hover {
                outline-color: var(--primary-color);
                background-color: rgba(0, 123, 255, 0.05);
            }
            
            .content-editable::before {
                content: '✏️ Click to edit';
                position: absolute;
                top: -25px;
                left: 0;
                background: var(--primary-color);
                color: white;
                padding: 2px 8px;
                border-radius: 3px;
                font-size: 12px;
                opacity: 0;
                transition: opacity 0.3s ease;
                pointer-events: none;
                z-index: 1000;
            }
            
            .content-editable:hover::before {
                opacity: 1;
            }
            
            .content-editing {
                outline: 2px solid var(--primary-color) !important;
                background-color: rgba(0, 123, 255, 0.1) !important;
            }
            
            .content-editor {
                position: fixed;
                background: white;
                border: 1px solid #ddd;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                z-index: 10000;
                min-width: 300px;
                max-width: 500px;
            }
            
            .editor-toolbar {
                display: flex;
                gap: 4px;
                padding: 8px;
                border-bottom: 1px solid #eee;
                background: #f8f9fa;
                border-radius: 8px 8px 0 0;
            }
            
            .editor-btn {
                background: white;
                border: 1px solid #ddd;
                border-radius: 4px;
                padding: 4px 8px;
                cursor: pointer;
                font-size: 12px;
                transition: all 0.2s ease;
            }
            
            .editor-btn:hover {
                background: #e9ecef;
                border-color: #adb5bd;
            }
            
            .editor-btn.active {
                background: var(--primary-color);
                color: white;
                border-color: var(--primary-color);
            }
            
            .editor-content {
                padding: 12px;
            }
            
            .editor-textarea {
                width: 100%;
                min-height: 100px;
                border: 1px solid #ddd;
                border-radius: 4px;
                padding: 8px;
                font-family: inherit;
                font-size: 14px;
                line-height: 1.5;
                resize: vertical;
            }
            
            .editor-textarea:focus {
                outline: none;
                border-color: var(--primary-color);
                box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
            }
            
            .editor-actions {
                display: flex;
                gap: 8px;
                justify-content: flex-end;
                padding: 12px;
                border-top: 1px solid #eee;
                background: #f8f9fa;
                border-radius: 0 0 8px 8px;
            }
            
            .editor-save {
                background: var(--success-color);
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                font-weight: 500;
                transition: background-color 0.2s ease;
            }
            
            .editor-save:hover {
                background: #218838;
            }
            
            .editor-save:disabled {
                background: #6c757d;
                cursor: not-allowed;
            }
            
            .editor-cancel {
                background: #6c757d;
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                transition: background-color 0.2s ease;
            }
            
            .editor-cancel:hover {
                background: #5a6268;
            }
            
            .editor-status {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 8px 16px;
                border-radius: 4px;
                color: white;
                font-weight: 500;
                z-index: 10001;
                transform: translateX(100%);
                transition: transform 0.3s ease;
            }
            
            .editor-status.show {
                transform: translateX(0);
            }
            
            .editor-status.saving {
                background: var(--warning-color);
            }
            
            .editor-status.saved {
                background: var(--success-color);
            }
            
            .editor-status.error {
                background: var(--danger-color);
            }
            
            .edit-mode-toggle {
                position: fixed;
                bottom: 20px;
                right: 20px;
                background: var(--primary-color);
                color: white;
                border: none;
                padding: 12px 20px;
                border-radius: 50px;
                cursor: pointer;
                font-weight: 500;
                box-shadow: 0 4px 12px rgba(0, 123, 255, 0.3);
                transition: all 0.3s ease;
                z-index: 1000;
            }
            
            .edit-mode-toggle:hover {
                background: #0056b3;
                transform: translateY(-2px);
                box-shadow: 0 6px 16px rgba(0, 123, 255, 0.4);
            }
            
            .edit-mode-indicator {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                background: var(--warning-color);
                color: #212529;
                text-align: center;
                padding: 8px;
                font-weight: 500;
                z-index: 999;
                transform: translateY(-100%);
                transition: transform 0.3s ease;
            }
            
            .edit-mode-indicator.show {
                transform: translateY(0);
            }
        `;
        document.head.appendChild(style);
    },

    // Bind event listeners
    bindEvents() {
        // Listen for authentication changes
        document.addEventListener('auth:login', () => {
            this.showEditModeToggle();
        });

        document.addEventListener('auth:logout', () => {
            this.disableEditMode();
            this.hideEditModeToggle();
        });

        // Listen for keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'e':
                        if (!this.state.currentEditor) {
                            e.preventDefault();
                            this.toggleEditMode();
                        }
                        break;
                    case 's':
                        if (this.state.currentEditor) {
                            e.preventDefault();
                            this.saveCurrentEdit();
                        }
                        break;
                    case 'z':
                        if (this.state.isEditMode && !this.state.currentEditor) {
                            e.preventDefault();
                            if (e.shiftKey) {
                                this.redo();
                            } else {
                                this.undo();
                            }
                        }
                        break;
                }
            }
            
            if (e.key === 'Escape' && this.state.currentEditor) {
                this.cancelCurrentEdit();
            }
        });

        // Listen for clicks outside editor
        document.addEventListener('click', (e) => {
            if (this.state.currentEditor && 
                !this.state.currentEditor.contains(e.target) && 
                !e.target.closest('.content-editable')) {
                this.saveCurrentEdit();
            }
        });

        // Listen for data manager events
        document.addEventListener('data:content-saved', (e) => {
            this.handleContentSaved(e.detail);
        });

        document.addEventListener('data:content-error', (e) => {
            this.handleContentError(e.detail);
        });

        document.addEventListener('data:conflict', (e) => {
            this.handleContentConflict(e.detail);
        });

        document.addEventListener('data:conflict-resolved', (e) => {
            this.handleConflictResolved(e.detail);
        });
    },

    // Enable edit mode
    enableEditMode() {
        if (this.state.isEditMode) return;
        
        this.state.isEditMode = true;
        document.body.classList.add('edit-mode');
        
        // Mark editable elements
        this.markEditableElements();
        
        // Show edit mode indicator
        this.showEditModeIndicator();
        
        // Bind edit events
        this.bindEditEvents();
        
        console.log('Edit mode enabled');
        
        // Dispatch event
        document.dispatchEvent(new CustomEvent('contenteditor:enabled'));
    },

    // Disable edit mode
    disableEditMode() {
        if (!this.state.isEditMode) return;
        
        // Cancel any active editing
        if (this.state.currentEditor) {
            this.cancelCurrentEdit();
        }
        
        this.state.isEditMode = false;
        document.body.classList.remove('edit-mode');
        
        // Remove editable markers
        this.unmarkEditableElements();
        
        // Hide edit mode indicator
        this.hideEditModeIndicator();
        
        console.log('Edit mode disabled');
        
        // Dispatch event
        document.dispatchEvent(new CustomEvent('contenteditor:disabled'));
    },

    // Toggle edit mode
    toggleEditMode() {
        if (this.state.isEditMode) {
            this.disableEditMode();
        } else {
            this.enableEditMode();
        }
    },

    // Mark elements as editable
    markEditableElements() {
        // Define editable selectors based on content structure
        const editableSelectors = [
            '.hero-title',
            '.hero-subtitle',
            '.section-title',
            '.section-subtitle',
            '.about-description',
            '.service-title',
            '.service-description',
            '.footer-description',
            'p:not(.copyright)',
            'h1, h2, h3, h4, h5, h6'
        ];
        
        editableSelectors.forEach(selector => {
            const elements = document.querySelectorAll(selector);
            elements.forEach((element, index) => {
                if (!element.hasAttribute('data-editable')) {
                    element.setAttribute('data-editable', `${selector.replace(/[^a-zA-Z0-9]/g, '_')}_${index}`);
                    element.classList.add('content-editable');
                }
            });
        });
    },

    // Remove editable markers
    unmarkEditableElements() {
        const editableElements = document.querySelectorAll('.content-editable');
        editableElements.forEach(element => {
            element.classList.remove('content-editable');
        });
    },

    // Bind edit events to editable elements
    bindEditEvents() {
        document.addEventListener('click', (e) => {
            if (this.state.isEditMode && e.target.classList.contains('content-editable')) {
                e.preventDefault();
                this.startEditing(e.target);
            }
        });
    },

    // Start editing an element
    startEditing(element) {
        // Cancel any existing edit
        if (this.state.currentEditor) {
            this.saveCurrentEdit();
        }
        
        this.state.activeElement = element;
        this.state.originalContent = element.innerHTML;
        
        // Add editing class
        element.classList.add('content-editing');
        
        // Create editor
        this.createEditor(element);
        
        // Add to history
        this.addToHistory({
            element: element,
            content: this.state.originalContent,
            timestamp: Date.now()
        });
        
        console.log('Started editing:', element);
    },

    // Create editor interface
    createEditor(element) {
        const editor = document.createElement('div');
        editor.className = 'content-editor';
        
        // Position editor near the element
        const rect = element.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
        
        editor.style.left = Math.min(rect.left + scrollLeft, window.innerWidth - 320) + 'px';
        editor.style.top = (rect.bottom + scrollTop + 10) + 'px';
        
        // Create editor content
        editor.innerHTML = `
            <div class="editor-toolbar">
                <button class="editor-btn" data-command="bold" title="Bold (Ctrl+B)">
                    <strong>B</strong>
                </button>
                <button class="editor-btn" data-command="italic" title="Italic (Ctrl+I)">
                    <em>I</em>
                </button>
                <button class="editor-btn" data-command="underline" title="Underline (Ctrl+U)">
                    <u>U</u>
                </button>
                <button class="editor-btn" data-command="removeFormat" title="Clear Formatting">
                    Clear
                </button>
            </div>
            <div class="editor-content">
                <textarea class="editor-textarea" placeholder="Enter your content...">${this.getPlainText(element.innerHTML)}</textarea>
            </div>
            <div class="editor-actions">
                <button class="editor-cancel">Cancel</button>
                <button class="editor-save">Save</button>
            </div>
        `;
        
        document.body.appendChild(editor);
        this.state.currentEditor = editor;
        
        // Focus textarea
        const textarea = editor.querySelector('.editor-textarea');
        textarea.focus();
        textarea.select();
        
        // Bind editor events
        this.bindEditorEvents(editor, element);
        
        // Start auto-save timer
        this.startAutoSave();
    },

    // Bind events to editor
    bindEditorEvents(editor, element) {
        const textarea = editor.querySelector('.editor-textarea');
        const saveBtn = editor.querySelector('.editor-save');
        const cancelBtn = editor.querySelector('.editor-cancel');
        const toolbarBtns = editor.querySelectorAll('.editor-btn[data-command]');
        
        // Toolbar buttons
        toolbarBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const command = btn.getAttribute('data-command');
                this.applyFormatting(textarea, command);
                btn.classList.toggle('active');
            });
        });
        
        // Save button
        saveBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.saveCurrentEdit();
        });
        
        // Cancel button
        cancelBtn.addEventListener('click', (e) => {
            e.preventDefault();
            this.cancelCurrentEdit();
        });
        
        // Textarea events
        textarea.addEventListener('input', () => {
            this.state.hasUnsavedChanges = true;
            this.updatePreview(element, textarea.value);
            this.resetAutoSave();
        });
        
        // Keyboard shortcuts in textarea
        textarea.addEventListener('keydown', (e) => {
            if (e.ctrlKey || e.metaKey) {
                switch (e.key) {
                    case 'b':
                        e.preventDefault();
                        this.applyFormatting(textarea, 'bold');
                        break;
                    case 'i':
                        e.preventDefault();
                        this.applyFormatting(textarea, 'italic');
                        break;
                    case 'u':
                        e.preventDefault();
                        this.applyFormatting(textarea, 'underline');
                        break;
                }
            }
        });
    },

    // Apply formatting to selected text
    applyFormatting(textarea, command) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selectedText = textarea.value.substring(start, end);
        
        if (!selectedText) return;
        
        let formattedText = selectedText;
        
        switch (command) {
            case 'bold':
                formattedText = `<strong>${selectedText}</strong>`;
                break;
            case 'italic':
                formattedText = `<em>${selectedText}</em>`;
                break;
            case 'underline':
                formattedText = `<u>${selectedText}</u>`;
                break;
            case 'removeFormat':
                formattedText = this.getPlainText(selectedText);
                break;
        }
        
        // Replace selected text
        const newValue = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
        textarea.value = newValue;
        
        // Update selection
        const newEnd = start + formattedText.length;
        textarea.setSelectionRange(newEnd, newEnd);
        
        // Trigger input event
        textarea.dispatchEvent(new Event('input'));
    },

    // Update real-time preview
    updatePreview(element, content) {
        // Sanitize and update element content
        const sanitizedContent = this.sanitizeHTML(content);
        element.innerHTML = sanitizedContent;
    },

    // Save current edit
    async saveCurrentEdit() {
        if (!this.state.currentEditor || !this.state.activeElement) return;
        
        const textarea = this.state.currentEditor.querySelector('.editor-textarea');
        const newContent = textarea.value;
        
        // Show saving status using UserFeedback if available
        if (typeof UserFeedback !== 'undefined') {
            UserFeedback.loading('Saving content...', { id: 'content-save' });
        } else {
            this.showStatus('Saving...', 'saving');
        }
        
        try {
            // Update element content
            const sanitizedContent = this.sanitizeHTML(newContent);
            this.state.activeElement.innerHTML = sanitizedContent;
            
            // Save to data manager
            await this.saveToDataManager(this.state.activeElement, sanitizedContent);
            
            // Show success status
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.hideLoading('content-save');
                UserFeedback.success('Content saved successfully!');
            } else {
                this.showStatus('Saved!', 'saved');
            }
            
            // Clean up
            this.cleanupEditor();
            
            this.state.hasUnsavedChanges = false;
            
            console.log('Content saved successfully');
            
        } catch (error) {
            console.error('Error saving content:', error);
            
            // Hide loading and show error
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.hideLoading('content-save');
                UserFeedback.error('Failed to save content. Please try again.');
            } else {
                this.showStatus('Save failed!', 'error');
            }
            
            // Handle error through error handler
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.CONTENT_SAVE,
                    message: 'Content editor save failed',
                    stack: error.stack,
                    context: { 
                        elementId: this.state.activeElement.getAttribute('data-editable'),
                        content: newContent 
                    },
                    timestamp: Date.now(),
                    recoverable: true
                });
            }
            
            // Revert content
            this.state.activeElement.innerHTML = this.state.originalContent;
        }
    },

    // Cancel current edit
    cancelCurrentEdit() {
        if (!this.state.currentEditor || !this.state.activeElement) return;
        
        // Revert content
        this.state.activeElement.innerHTML = this.state.originalContent;
        
        // Clean up
        this.cleanupEditor();
        
        this.state.hasUnsavedChanges = false;
        
        console.log('Edit cancelled');
    },

    // Clean up editor
    cleanupEditor() {
        if (this.state.currentEditor) {
            this.state.currentEditor.remove();
            this.state.currentEditor = null;
        }
        
        if (this.state.activeElement) {
            this.state.activeElement.classList.remove('content-editing');
            this.state.activeElement = null;
        }
        
        this.state.originalContent = null;
        this.clearAutoSave();
    },

    // Save to data manager
    async saveToDataManager(element, content) {
        if (!window.DataManager) {
            throw new Error('DataManager not available');
        }
        
        // Determine content path based on element
        const contentPath = this.getContentPath(element);
        const elementId = element.getAttribute('data-editable');
        
        if (contentPath) {
            // Dispatch content save event for enhanced persistence
            document.dispatchEvent(new CustomEvent('contenteditor:save', {
                detail: {
                    path: contentPath,
                    content: this.getPlainText(content),
                    elementId: elementId,
                    timestamp: Date.now()
                }
            }));
        } else {
            // Fallback to direct update for unmapped elements
            console.warn('No content path mapping found for element, using direct update');
            window.DataManager.updateContent('unmapped.' + elementId, this.getPlainText(content));
            await window.DataManager.saveSiteData();
        }
    },

    // Get content path for data manager
    getContentPath(element) {
        const editableId = element.getAttribute('data-editable');
        
        // Map element types to data paths
        const pathMap = {
            'hero-title': 'hero.headline',
            'hero-subtitle': 'hero.subtext',
            'about-description': 'about.description'
        };
        
        // Check for specific mappings
        for (const [key, path] of Object.entries(pathMap)) {
            if (editableId && editableId.includes(key.replace('-', '_'))) {
                return path;
            }
        }
        
        // For section titles, try to determine section
        if (element.classList.contains('section-title')) {
            const section = element.closest('section');
            if (section) {
                const sectionId = section.id;
                return `${sectionId}.title`;
            }
        }
        
        return null;
    },

    // Auto-save functionality
    startAutoSave() {
        this.clearAutoSave();
        this.state.autoSaveTimer = setTimeout(() => {
            if (this.state.hasUnsavedChanges) {
                this.saveCurrentEdit();
            }
        }, this.config.autoSaveDelay);
    },

    resetAutoSave() {
        this.startAutoSave();
    },

    clearAutoSave() {
        if (this.state.autoSaveTimer) {
            clearTimeout(this.state.autoSaveTimer);
            this.state.autoSaveTimer = null;
        }
    },

    // History management
    addToHistory(entry) {
        // Remove any entries after current index
        this.state.history = this.state.history.slice(0, this.state.historyIndex + 1);
        
        // Add new entry
        this.state.history.push(entry);
        this.state.historyIndex = this.state.history.length - 1;
        
        // Limit history size
        if (this.state.history.length > this.config.maxHistorySize) {
            this.state.history.shift();
            this.state.historyIndex--;
        }
    },

    undo() {
        if (this.state.historyIndex > 0) {
            this.state.historyIndex--;
            const entry = this.state.history[this.state.historyIndex];
            entry.element.innerHTML = entry.content;
            this.showStatus('Undone', 'saved');
        }
    },

    redo() {
        if (this.state.historyIndex < this.state.history.length - 1) {
            this.state.historyIndex++;
            const entry = this.state.history[this.state.historyIndex];
            entry.element.innerHTML = entry.content;
            this.showStatus('Redone', 'saved');
        }
    },

    // Utility functions
    sanitizeHTML(html) {
        // Basic HTML sanitization - remove script tags and dangerous attributes
        const temp = document.createElement('div');
        temp.innerHTML = html;
        
        // Remove script tags
        const scripts = temp.querySelectorAll('script');
        scripts.forEach(script => script.remove());
        
        // Remove dangerous attributes
        const allElements = temp.querySelectorAll('*');
        allElements.forEach(el => {
            const dangerousAttrs = ['onclick', 'onload', 'onerror', 'onmouseover'];
            dangerousAttrs.forEach(attr => {
                if (el.hasAttribute(attr)) {
                    el.removeAttribute(attr);
                }
            });
        });
        
        return temp.innerHTML;
    },

    getPlainText(html) {
        const temp = document.createElement('div');
        temp.innerHTML = html;
        return temp.textContent || temp.innerText || '';
    },

    // UI helper functions
    showStatus(message, type) {
        // Remove existing status
        const existingStatus = document.querySelector('.editor-status');
        if (existingStatus) {
            existingStatus.remove();
        }
        
        // Create new status
        const status = document.createElement('div');
        status.className = `editor-status ${type}`;
        status.textContent = message;
        
        document.body.appendChild(status);
        
        // Show status
        setTimeout(() => status.classList.add('show'), 100);
        
        // Hide after delay
        setTimeout(() => {
            status.classList.remove('show');
            setTimeout(() => status.remove(), 300);
        }, 3000);
    },

    showEditModeToggle() {
        if (document.querySelector('.edit-mode-toggle')) return;
        
        const toggle = document.createElement('button');
        toggle.className = 'edit-mode-toggle';
        toggle.textContent = 'Edit Mode';
        toggle.title = 'Toggle edit mode (Ctrl+E)';
        
        toggle.addEventListener('click', () => {
            this.toggleEditMode();
            toggle.textContent = this.state.isEditMode ? 'Exit Edit' : 'Edit Mode';
        });
        
        document.body.appendChild(toggle);
    },

    hideEditModeToggle() {
        const toggle = document.querySelector('.edit-mode-toggle');
        if (toggle) {
            toggle.remove();
        }
    },

    showEditModeIndicator() {
        if (document.querySelector('.edit-mode-indicator')) return;
        
        const indicator = document.createElement('div');
        indicator.className = 'edit-mode-indicator';
        indicator.innerHTML = '✏️ Edit Mode Active - Click on any text to edit';
        
        document.body.appendChild(indicator);
        
        setTimeout(() => indicator.classList.add('show'), 100);
        
        // Add status indicator for pending changes and conflicts
        this.createStatusIndicator();
    },

    hideEditModeIndicator() {
        const indicator = document.querySelector('.edit-mode-indicator');
        if (indicator) {
            indicator.classList.remove('show');
            setTimeout(() => indicator.remove(), 300);
        }
        
        // Remove status indicator
        this.removeStatusIndicator();
    },

    // Create status indicator for pending changes and conflicts
    createStatusIndicator() {
        if (document.querySelector('.editor-status-indicator')) return;
        
        const statusIndicator = document.createElement('div');
        statusIndicator.className = 'editor-status-indicator';
        statusIndicator.innerHTML = `
            <div class="status-item" id="online-status">
                <span class="status-icon">🌐</span>
                <span class="status-text">Online</span>
            </div>
            <div class="status-item" id="pending-changes" style="display: none;">
                <span class="status-icon">⏳</span>
                <span class="status-text">Pending: <span class="count">0</span></span>
            </div>
            <div class="status-item" id="conflicts" style="display: none;">
                <span class="status-icon">⚠️</span>
                <span class="status-text">Conflicts: <span class="count">0</span></span>
            </div>
        `;
        
        // Add styles for status indicator
        const style = document.createElement('style');
        style.textContent = `
            .editor-status-indicator {
                position: fixed;
                top: 50px;
                right: 20px;
                background: white;
                border: 1px solid #ddd;
                border-radius: 8px;
                padding: 10px;
                box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
                z-index: 999;
                font-size: 12px;
            }
            
            .status-item {
                display: flex;
                align-items: center;
                gap: 5px;
                margin-bottom: 5px;
            }
            
            .status-item:last-child {
                margin-bottom: 0;
            }
            
            .status-icon {
                font-size: 14px;
            }
            
            .status-text {
                font-weight: 500;
            }
            
            #online-status.offline .status-text {
                color: var(--danger-color);
            }
            
            #pending-changes {
                color: var(--warning-color);
            }
            
            #conflicts {
                color: var(--danger-color);
            }
        `;
        
        if (!document.querySelector('#editor-status-styles')) {
            style.id = 'editor-status-styles';
            document.head.appendChild(style);
        }
        
        document.body.appendChild(statusIndicator);
        
        // Update status periodically
        this.updateStatusIndicator();
        this.statusUpdateInterval = setInterval(() => {
            this.updateStatusIndicator();
        }, 5000);
    },

    // Remove status indicator
    removeStatusIndicator() {
        const indicator = document.querySelector('.editor-status-indicator');
        if (indicator) {
            indicator.remove();
        }
        
        if (this.statusUpdateInterval) {
            clearInterval(this.statusUpdateInterval);
            this.statusUpdateInterval = null;
        }
    },

    // Update status indicator
    updateStatusIndicator() {
        const indicator = document.querySelector('.editor-status-indicator');
        if (!indicator) return;
        
        const onlineStatus = indicator.querySelector('#online-status');
        const pendingChanges = indicator.querySelector('#pending-changes');
        const conflicts = indicator.querySelector('#conflicts');
        
        // Update online status
        const isOnline = this.isOnline();
        onlineStatus.classList.toggle('offline', !isOnline);
        onlineStatus.querySelector('.status-text').textContent = isOnline ? 'Online' : 'Offline';
        onlineStatus.querySelector('.status-icon').textContent = isOnline ? '🌐' : '📴';
        
        // Update pending changes
        const pendingCount = this.getPendingChangesCount();
        if (pendingCount > 0) {
            pendingChanges.style.display = 'flex';
            pendingChanges.querySelector('.count').textContent = pendingCount;
        } else {
            pendingChanges.style.display = 'none';
        }
        
        // Update conflicts
        const conflictCount = this.getConflictCount();
        if (conflictCount > 0) {
            conflicts.style.display = 'flex';
            conflicts.querySelector('.count').textContent = conflictCount;
        } else {
            conflicts.style.display = 'none';
        }
    },

    // Handle content saved event
    handleContentSaved(detail) {
        const { elementId } = detail;
        
        // Update element if it's currently being edited
        if (this.state.activeElement && 
            this.state.activeElement.getAttribute('data-editable') === elementId) {
            this.state.hasUnsavedChanges = false;
        }
        
        console.log('Content saved successfully:', elementId);
    },

    // Handle content error event
    handleContentError(detail) {
        const { elementId, error } = detail;
        
        console.error('Content save error:', error);
        
        // Show error to user
        this.showStatus(`Save failed: ${error}`, 'error');
        
        // If it's the current element, keep editor open
        if (this.state.activeElement && 
            this.state.activeElement.getAttribute('data-editable') === elementId) {
            // Don't clean up editor, let user retry
            console.log('Keeping editor open for retry');
        }
    },

    // Handle content conflict event
    handleContentConflict(detail) {
        const { elementId, clientContent, serverContent } = detail;
        
        console.log('Content conflict detected:', elementId);
        
        // If it's the current element, show conflict indicator
        if (this.state.activeElement && 
            this.state.activeElement.getAttribute('data-editable') === elementId) {
            
            // Add conflict indicator to editor
            this.showConflictInEditor(clientContent, serverContent);
        }
    },

    // Handle conflict resolved event
    handleConflictResolved(detail) {
        const { elementId, content } = detail;
        
        console.log('Conflict resolved:', elementId);
        
        // Update element content
        const element = document.querySelector(`[data-editable="${elementId}"]`);
        if (element) {
            element.innerHTML = content;
        }
        
        // If it's the current element, update editor
        if (this.state.activeElement && 
            this.state.activeElement.getAttribute('data-editable') === elementId) {
            
            const textarea = this.state.currentEditor?.querySelector('.editor-textarea');
            if (textarea) {
                textarea.value = this.getPlainText(content);
            }
            
            this.state.hasUnsavedChanges = false;
        }
        
        this.showStatus('Conflict resolved', 'saved');
    },

    // Show conflict indicator in editor
    showConflictInEditor(clientContent, serverContent) {
        if (!this.state.currentEditor) return;
        
        // Add conflict warning to editor
        const existingWarning = this.state.currentEditor.querySelector('.conflict-warning');
        if (existingWarning) return;
        
        const warning = document.createElement('div');
        warning.className = 'conflict-warning';
        warning.innerHTML = `
            <div style="background: var(--warning-color); color: #212529; padding: 8px; margin: 8px; border-radius: 4px; font-size: 12px;">
                ⚠️ Content conflict detected! Another user has modified this content.
                <br>Please resolve the conflict before continuing.
            </div>
        `;
        
        const toolbar = this.state.currentEditor.querySelector('.editor-toolbar');
        toolbar.after(warning);
    },

    // Enhanced content path mapping
    getContentPath(element) {
        const editableId = element.getAttribute('data-editable');
        const classList = Array.from(element.classList);
        
        // Enhanced mapping based on element classes and context
        const pathMappings = {
            'hero-title': 'hero.headline',
            'hero-subtitle': 'hero.subtext',
            'section-title': this.getSectionTitlePath(element),
            'section-subtitle': this.getSectionSubtitlePath(element),
            'about-description': 'about.description',
            'service-title': this.getServicePath(element, 'title'),
            'service-description': this.getServicePath(element, 'description'),
            'footer-description': 'footer.description'
        };
        
        // Check class-based mappings
        for (const className of classList) {
            if (pathMappings[className]) {
                return pathMappings[className];
            }
        }
        
        // Check editable ID mappings
        if (editableId) {
            for (const [key, path] of Object.entries(pathMappings)) {
                if (editableId.includes(key.replace('-', '_'))) {
                    return typeof path === 'function' ? path : path;
                }
            }
        }
        
        return null;
    },

    // Get section title path based on context
    getSectionTitlePath(element) {
        const section = element.closest('section');
        if (section) {
            const sectionId = section.id;
            return `${sectionId}.title`;
        }
        return null;
    },

    // Get section subtitle path based on context
    getSectionSubtitlePath(element) {
        const section = element.closest('section');
        if (section) {
            const sectionId = section.id;
            return `${sectionId}.subtitle`;
        }
        return null;
    },

    // Get service-specific path
    getServicePath(element, field) {
        const serviceCard = element.closest('.service-card');
        if (serviceCard) {
            const serviceId = serviceCard.getAttribute('data-service-id');
            if (serviceId) {
                // Find service index in data
                const services = window.DataManager?.getSiteData()?.services || [];
                const serviceIndex = services.findIndex(s => s.id === serviceId);
                if (serviceIndex !== -1) {
                    return `services.${serviceIndex}.${field}`;
                }
            }
        }
        return null;
    },

    // Public API
    isEditModeActive() {
        return this.state.isEditMode;
    },

    hasUnsavedChanges() {
        return this.state.hasUnsavedChanges;
    },

    getCurrentEditor() {
        return this.state.currentEditor;
    },

    // Get pending changes count from DataManager
    getPendingChangesCount() {
        return window.DataManager?.getPendingChangesCount() || 0;
    },

    // Get conflict count from DataManager
    getConflictCount() {
        return window.DataManager?.getConflictCount() || 0;
    },

    // Check if online
    isOnline() {
        return window.DataManager?.isOnline() || navigator.onLine;
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ContentEditor.init());
} else {
    ContentEditor.init();
}

// Export for use by other modules
window.ContentEditor = ContentEditor;