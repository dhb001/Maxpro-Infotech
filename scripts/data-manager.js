/**
 * Data Manager Module
 * Handles loading, saving, and managing website content data
 */

const DataManager = {
    // Configuration
    config: {
        contentFile: 'data/site-content.json',
        backupKey: 'maxpro_content_backup',
        maxBackups: 5
    },

    // State
    state: {
        siteData: null,
        isLoaded: false,
        lastModified: null,
        pendingChanges: new Map(),
        conflictQueue: [],
        isOnline: navigator.onLine
    },

    // Initialize data manager
    init() {
        this.loadSiteData();
        this.bindEvents();
        this.enhancedInit();
        console.log('DataManager initialized');
    },

    // Bind data events
    bindEvents() {
        // Listen for content update events
        document.addEventListener('content:update', (e) => {
            this.updateContent(e.detail.path, e.detail.value);
        });

        // Listen for save events
        document.addEventListener('content:save', () => {
            this.saveSiteData();
        });

        // Auto-backup periodically
        setInterval(() => {
            if (this.state.siteData) {
                this.createBackup();
            }
        }, 5 * 60 * 1000); // Every 5 minutes

        // Monitor online status
        window.addEventListener('online', () => {
            this.state.isOnline = true;
            this.processPendingChanges();
        });

        window.addEventListener('offline', () => {
            this.state.isOnline = false;
        });

        // Listen for content editor events
        document.addEventListener('contenteditor:save', (e) => {
            this.handleContentSave(e.detail);
        });

        // Periodic conflict check
        setInterval(() => {
            this.checkForConflicts();
        }, 30000); // Every 30 seconds
    },

    // Load site data from JSON file
    async loadSiteData() {
        try {
            const response = await fetch(this.config.contentFile);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.state.siteData = data;
            this.state.isLoaded = true;
            this.state.lastModified = data.metadata?.lastModified || new Date().toISOString();
            
            // Dispatch data loaded event
            document.dispatchEvent(new CustomEvent('data:loaded', {
                detail: { data: this.state.siteData }
            }));
            
            console.log('Site data loaded successfully');
            return data;
        } catch (error) {
            console.error('Error loading site data:', error);
            
            // Try to load from backup
            const backupData = this.loadFromBackup();
            if (backupData) {
                this.state.siteData = backupData;
                this.state.isLoaded = true;
                console.log('Loaded from backup');
                return backupData;
            }
            
            // Use default data structure
            this.state.siteData = this.getDefaultData();
            this.state.isLoaded = true;
            console.log('Using default data structure');
            return this.state.siteData;
        }
    },

    // Save site data (in a real app, this would save to server)
    async saveSiteData() {
        if (!this.state.siteData) {
            const errorMsg = 'No data to save';
            console.error(errorMsg);
            
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.CONTENT_SAVE,
                    message: errorMsg,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
            
            return false;
        }

        try {
            // Show saving feedback
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.loading('Saving changes...', { id: 'data-save' });
            }
            
            // Update metadata
            this.state.siteData.metadata.lastModified = new Date().toISOString();
            this.state.siteData.metadata.version = this.incrementVersion(
                this.state.siteData.metadata.version
            );

            // Create backup before saving
            this.createBackup();

            // In a real application, this would send data to server
            // For now, we'll just store in localStorage and show success
            localStorage.setItem('maxpro_site_data', JSON.stringify(this.state.siteData));
            
            // Hide loading and show success
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.hideLoading('data-save');
                UserFeedback.success('Changes saved successfully!');
            }
            
            // Dispatch save event
            document.dispatchEvent(new CustomEvent('data:saved', {
                detail: { data: this.state.siteData }
            }));
            
            console.log('Site data saved successfully');
            return true;
        } catch (error) {
            console.error('Error saving site data:', error);
            
            // Hide loading feedback
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.hideLoading('data-save');
            }
            
            // Handle error through error handler
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.CONTENT_SAVE,
                    message: 'Failed to save site data',
                    stack: error.stack,
                    timestamp: Date.now(),
                    recoverable: true,
                    severity: 'high'
                });
            }
            
            // Dispatch error event
            document.dispatchEvent(new CustomEvent('data:error', {
                detail: { error: error.message }
            }));
            
            return false;
        }
    },

    // Update specific content by path
    updateContent(path, value) {
        if (!this.state.siteData) {
            console.error('No data loaded');
            return false;
        }

        try {
            // Navigate to the path and update value
            const pathArray = path.split('.');
            let current = this.state.siteData;
            
            // Navigate to parent object
            for (let i = 0; i < pathArray.length - 1; i++) {
                if (!current[pathArray[i]]) {
                    current[pathArray[i]] = {};
                }
                current = current[pathArray[i]];
            }
            
            // Set the value
            const lastKey = pathArray[pathArray.length - 1];
            current[lastKey] = value;
            
            // Dispatch update event
            document.dispatchEvent(new CustomEvent('data:updated', {
                detail: { path, value, data: this.state.siteData }
            }));
            
            console.log(`Content updated at path: ${path}`);
            return true;
        } catch (error) {
            console.error('Error updating content:', error);
            return false;
        }
    },

    // Get content by path
    getContent(path) {
        if (!this.state.siteData) {
            console.error('No data loaded');
            return null;
        }

        try {
            const pathArray = path.split('.');
            let current = this.state.siteData;
            
            for (const key of pathArray) {
                if (current[key] === undefined) {
                    return null;
                }
                current = current[key];
            }
            
            return current;
        } catch (error) {
            console.error('Error getting content:', error);
            return null;
        }
    },

    // Create backup of current data
    createBackup() {
        if (!this.state.siteData) return;

        try {
            const backups = this.getBackups();
            const newBackup = {
                timestamp: Date.now(),
                data: JSON.parse(JSON.stringify(this.state.siteData)) // Deep copy
            };
            
            backups.unshift(newBackup);
            
            // Keep only max number of backups
            if (backups.length > this.config.maxBackups) {
                backups.splice(this.config.maxBackups);
            }
            
            localStorage.setItem(this.config.backupKey, JSON.stringify(backups));
            console.log('Backup created');
        } catch (error) {
            console.error('Error creating backup:', error);
        }
    },

    // Get all backups
    getBackups() {
        try {
            const backups = localStorage.getItem(this.config.backupKey);
            return backups ? JSON.parse(backups) : [];
        } catch (error) {
            console.error('Error getting backups:', error);
            return [];
        }
    },

    // Load from most recent backup
    loadFromBackup() {
        const backups = this.getBackups();
        
        if (backups.length > 0) {
            return backups[0].data;
        }
        
        return null;
    },

    // Restore from specific backup
    restoreFromBackup(timestamp) {
        const backups = this.getBackups();
        const backup = backups.find(b => b.timestamp === timestamp);
        
        if (backup) {
            this.state.siteData = backup.data;
            
            // Dispatch restore event
            document.dispatchEvent(new CustomEvent('data:restored', {
                detail: { data: this.state.siteData, timestamp }
            }));
            
            console.log('Data restored from backup');
            return true;
        }
        
        return false;
    },

    // Validate data structure
    validateData(data) {
        const requiredFields = [
            'metadata',
            'header',
            'hero',
            'services',
            'about',
            'contact',
            'footer'
        ];
        
        for (const field of requiredFields) {
            if (!data[field]) {
                console.error(`Missing required field: ${field}`);
                return false;
            }
        }
        
        return true;
    },

    // Get default data structure
    getDefaultData() {
        return {
            metadata: {
                title: "MaxPro InfoTech",
                description: "Professional IT Solutions",
                lastModified: new Date().toISOString(),
                version: "1.0.0"
            },
            header: {
                logo: "assets/images/logo.png",
                navigation: [
                    {"label": "Home", "url": "#home"},
                    {"label": "Services", "url": "#services"},
                    {"label": "About", "url": "#about"},
                    {"label": "Contact", "url": "#contact"}
                ]
            },
            hero: {
                headline: "Professional IT Solutions",
                subtext: "Empowering businesses with cutting-edge technology"
            },
            services: [],
            about: {
                title: "About MaxPro InfoTech",
                description: "Leading IT service provider"
            },
            contact: {
                title: "Contact Us",
                email: "info@maxproinfotech.com"
            },
            footer: {
                copyright: "© 2024 MaxPro InfoTech. All rights reserved."
            }
        };
    },

    // Increment version number
    incrementVersion(version) {
        const parts = version.split('.');
        const patch = parseInt(parts[2] || 0) + 1;
        return `${parts[0]}.${parts[1]}.${patch}`;
    },

    // Handle content save from editor
    handleContentSave(detail) {
        const { path, content, elementId, timestamp } = detail;
        
        // Add to pending changes if offline
        if (!this.state.isOnline) {
            this.state.pendingChanges.set(path, {
                content,
                elementId,
                timestamp,
                retryCount: 0
            });
            
            // Store in localStorage for persistence
            this.storePendingChanges();
            return;
        }
        
        // Process immediately if online
        this.processContentChange(path, content, elementId, timestamp);
    },

    // Process content change
    async processContentChange(path, content, elementId, timestamp) {
        try {
            // Show saving feedback
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.loading('Saving content...', { id: `content-save-${elementId}` });
            }
            
            // Check for conflicts
            const conflict = await this.checkContentConflict(path, timestamp);
            
            if (conflict) {
                // Hide loading feedback
                if (typeof UserFeedback !== 'undefined') {
                    UserFeedback.hideLoading(`content-save-${elementId}`);
                }
                
                this.handleConflict(path, content, elementId, conflict);
                return;
            }
            
            // Update content
            this.updateContent(path, content);
            
            // Save data
            await this.saveSiteData();
            
            // Hide loading and show success
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.hideLoading(`content-save-${elementId}`);
                UserFeedback.success('Content saved successfully!');
            }
            
            // Dispatch success event
            document.dispatchEvent(new CustomEvent('data:content-saved', {
                detail: { path, content, elementId }
            }));
            
        } catch (error) {
            console.error('Error processing content change:', error);
            
            // Hide loading feedback
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.hideLoading(`content-save-${elementId}`);
            }
            
            // Handle error through error handler
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.CONTENT_SAVE,
                    message: 'Failed to save content changes',
                    context: { path, content, elementId },
                    stack: error.stack,
                    timestamp: Date.now(),
                    recoverable: true,
                    severity: 'medium'
                });
            }
            
            // Add to pending changes for retry
            this.state.pendingChanges.set(path, {
                content,
                elementId,
                timestamp,
                retryCount: (this.state.pendingChanges.get(path)?.retryCount || 0) + 1
            });
            
            this.storePendingChanges();
            
            // Dispatch error event
            document.dispatchEvent(new CustomEvent('data:content-error', {
                detail: { path, content, elementId, error: error.message }
            }));
        }
    },

    // Check for content conflicts
    async checkContentConflict(path, timestamp) {
        // In a real application, this would check server timestamp
        // For now, simulate conflict detection
        const lastModified = this.getContentTimestamp(path);
        
        if (lastModified && lastModified > timestamp) {
            return {
                serverContent: this.getContent(path),
                serverTimestamp: lastModified,
                clientTimestamp: timestamp
            };
        }
        
        return null;
    },

    // Handle content conflict
    handleConflict(path, clientContent, elementId, conflict) {
        this.state.conflictQueue.push({
            path,
            clientContent,
            serverContent: conflict.serverContent,
            elementId,
            clientTimestamp: conflict.clientTimestamp,
            serverTimestamp: conflict.serverTimestamp
        });
        
        // Dispatch conflict event
        document.dispatchEvent(new CustomEvent('data:conflict', {
            detail: {
                path,
                clientContent,
                serverContent: conflict.serverContent,
                elementId
            }
        }));
        
        // Show conflict resolution UI
        this.showConflictResolution(path, clientContent, conflict.serverContent, elementId);
    },

    // Show conflict resolution UI
    showConflictResolution(path, clientContent, serverContent, elementId) {
        // Use UserFeedback confirmation dialog if available
        if (typeof UserFeedback !== 'undefined') {
            this.showModernConflictResolution(path, clientContent, serverContent, elementId);
            return;
        }
        
        // Fallback to original modal
        // Create conflict resolution modal
        const modal = document.createElement('div');
        modal.className = 'conflict-modal';
        modal.innerHTML = `
            <div class="conflict-overlay"></div>
            <div class="conflict-dialog">
                <div class="conflict-header">
                    <h3>Content Conflict Detected</h3>
                    <p>The content you're editing has been modified by another user.</p>
                </div>
                <div class="conflict-content">
                    <div class="conflict-option">
                        <h4>Your Version:</h4>
                        <div class="conflict-preview client-version">${this.escapeHTML(clientContent)}</div>
                        <button class="conflict-btn use-client">Use My Version</button>
                    </div>
                    <div class="conflict-option">
                        <h4>Server Version:</h4>
                        <div class="conflict-preview server-version">${this.escapeHTML(serverContent)}</div>
                        <button class="conflict-btn use-server">Use Server Version</button>
                    </div>
                </div>
                <div class="conflict-actions">
                    <button class="conflict-btn merge-manual">Merge Manually</button>
                    <button class="conflict-btn cancel-conflict">Cancel</button>
                </div>
            </div>
        `;
        
        // Add styles
        this.addConflictStyles();
        
        document.body.appendChild(modal);
        
        // Bind events
        this.bindConflictEvents(modal, path, clientContent, serverContent, elementId);
    },

    // Show modern conflict resolution using UserFeedback
    async showModernConflictResolution(path, clientContent, serverContent, elementId) {
        const message = `
            <div style="margin-bottom: 16px;">
                <strong>Your version:</strong><br>
                <div style="background: #f8f9fa; padding: 8px; border-radius: 4px; margin: 8px 0; font-family: monospace; font-size: 12px;">
                    ${this.escapeHTML(clientContent.substring(0, 100))}${clientContent.length > 100 ? '...' : ''}
                </div>
            </div>
            <div style="margin-bottom: 16px;">
                <strong>Server version:</strong><br>
                <div style="background: #f8f9fa; padding: 8px; border-radius: 4px; margin: 8px 0; font-family: monospace; font-size: 12px;">
                    ${this.escapeHTML(serverContent.substring(0, 100))}${serverContent.length > 100 ? '...' : ''}
                </div>
            </div>
            <p>Which version would you like to keep?</p>
        `;
        
        // Show notification with actions
        UserFeedback.showNotification({
            title: 'Content Conflict Detected',
            message: message,
            type: 'warning',
            persistent: true,
            actions: [
                {
                    text: 'Use My Version',
                    callback: () => this.resolveConflict(path, clientContent, elementId),
                    style: 'primary'
                },
                {
                    text: 'Use Server Version',
                    callback: () => this.resolveConflict(path, serverContent, elementId),
                    style: 'secondary'
                }
            ]
        });
    },

    // Add conflict resolution styles
    addConflictStyles() {
        if (document.querySelector('#conflict-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'conflict-styles';
        style.textContent = `
            .conflict-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            
            .conflict-overlay {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
            }
            
            .conflict-dialog {
                position: relative;
                background: white;
                border-radius: 8px;
                max-width: 800px;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            }
            
            .conflict-header {
                padding: 20px;
                border-bottom: 1px solid #eee;
            }
            
            .conflict-header h3 {
                margin: 0 0 10px 0;
                color: var(--danger-color);
            }
            
            .conflict-content {
                padding: 20px;
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
            }
            
            .conflict-option h4 {
                margin: 0 0 10px 0;
                color: var(--text-primary);
            }
            
            .conflict-preview {
                border: 1px solid #ddd;
                border-radius: 4px;
                padding: 15px;
                background: #f8f9fa;
                margin-bottom: 15px;
                max-height: 200px;
                overflow-y: auto;
                font-family: var(--font-family-mono);
                font-size: 14px;
                line-height: 1.4;
            }
            
            .client-version {
                border-left: 4px solid var(--primary-color);
            }
            
            .server-version {
                border-left: 4px solid var(--warning-color);
            }
            
            .conflict-btn {
                background: var(--primary-color);
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 4px;
                cursor: pointer;
                margin-right: 10px;
                transition: background-color 0.2s ease;
            }
            
            .conflict-btn:hover {
                background: #0056b3;
            }
            
            .conflict-btn.use-server {
                background: var(--warning-color);
                color: #212529;
            }
            
            .conflict-btn.use-server:hover {
                background: #e0a800;
            }
            
            .conflict-btn.cancel-conflict {
                background: var(--secondary-color);
            }
            
            .conflict-btn.cancel-conflict:hover {
                background: #5a6268;
            }
            
            .conflict-actions {
                padding: 20px;
                border-top: 1px solid #eee;
                text-align: right;
            }
        `;
        
        document.head.appendChild(style);
    },

    // Bind conflict resolution events
    bindConflictEvents(modal, path, clientContent, serverContent, elementId) {
        const useClientBtn = modal.querySelector('.use-client');
        const useServerBtn = modal.querySelector('.use-server');
        const mergeBtn = modal.querySelector('.merge-manual');
        const cancelBtn = modal.querySelector('.cancel-conflict');
        
        useClientBtn.addEventListener('click', () => {
            this.resolveConflict(path, clientContent, elementId);
            modal.remove();
        });
        
        useServerBtn.addEventListener('click', () => {
            this.resolveConflict(path, serverContent, elementId);
            modal.remove();
        });
        
        mergeBtn.addEventListener('click', () => {
            this.showManualMerge(path, clientContent, serverContent, elementId);
            modal.remove();
        });
        
        cancelBtn.addEventListener('click', () => {
            modal.remove();
        });
        
        // Close on overlay click
        modal.querySelector('.conflict-overlay').addEventListener('click', () => {
            modal.remove();
        });
    },

    // Resolve conflict with chosen content
    async resolveConflict(path, content, elementId) {
        try {
            this.updateContent(path, content);
            await this.saveSiteData();
            
            // Update UI element
            const element = document.querySelector(`[data-editable="${elementId}"]`);
            if (element) {
                element.innerHTML = content;
            }
            
            // Remove from conflict queue
            this.state.conflictQueue = this.state.conflictQueue.filter(c => c.path !== path);
            
            // Dispatch resolution event
            document.dispatchEvent(new CustomEvent('data:conflict-resolved', {
                detail: { path, content, elementId }
            }));
            
        } catch (error) {
            console.error('Error resolving conflict:', error);
        }
    },

    // Show manual merge interface
    showManualMerge(path, clientContent, serverContent, elementId) {
        // Create merge editor
        const mergeModal = document.createElement('div');
        mergeModal.className = 'merge-modal';
        mergeModal.innerHTML = `
            <div class="conflict-overlay"></div>
            <div class="merge-dialog">
                <div class="merge-header">
                    <h3>Manual Merge</h3>
                    <p>Edit the content below to merge both versions:</p>
                </div>
                <div class="merge-content">
                    <textarea class="merge-textarea">${this.escapeHTML(clientContent)}</textarea>
                </div>
                <div class="merge-actions">
                    <button class="conflict-btn save-merge">Save Merged Content</button>
                    <button class="conflict-btn cancel-merge">Cancel</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(mergeModal);
        
        // Bind merge events
        const saveBtn = mergeModal.querySelector('.save-merge');
        const cancelBtn = mergeModal.querySelector('.cancel-merge');
        const textarea = mergeModal.querySelector('.merge-textarea');
        
        saveBtn.addEventListener('click', () => {
            this.resolveConflict(path, textarea.value, elementId);
            mergeModal.remove();
        });
        
        cancelBtn.addEventListener('click', () => {
            mergeModal.remove();
        });
        
        // Focus textarea
        textarea.focus();
    },

    // Process pending changes when back online
    async processPendingChanges() {
        if (this.state.pendingChanges.size === 0) return;
        
        console.log('Processing pending changes...');
        
        for (const [path, change] of this.state.pendingChanges) {
            try {
                await this.processContentChange(
                    path, 
                    change.content, 
                    change.elementId, 
                    change.timestamp
                );
                
                // Remove from pending if successful
                this.state.pendingChanges.delete(path);
                
            } catch (error) {
                console.error(`Failed to process pending change for ${path}:`, error);
                
                // Increment retry count
                change.retryCount++;
                
                // Remove if too many retries
                if (change.retryCount > 3) {
                    this.state.pendingChanges.delete(path);
                    console.warn(`Giving up on pending change for ${path} after 3 retries`);
                }
            }
        }
        
        // Update stored pending changes
        this.storePendingChanges();
    },

    // Store pending changes in localStorage
    storePendingChanges() {
        try {
            const pendingArray = Array.from(this.state.pendingChanges.entries());
            localStorage.setItem('maxpro_pending_changes', JSON.stringify(pendingArray));
        } catch (error) {
            console.error('Error storing pending changes:', error);
        }
    },

    // Load pending changes from localStorage
    loadPendingChanges() {
        try {
            const stored = localStorage.getItem('maxpro_pending_changes');
            if (stored) {
                const pendingArray = JSON.parse(stored);
                this.state.pendingChanges = new Map(pendingArray);
            }
        } catch (error) {
            console.error('Error loading pending changes:', error);
        }
    },

    // Check for conflicts periodically
    async checkForConflicts() {
        if (!this.state.isOnline || this.state.conflictQueue.length > 0) return;
        
        // In a real application, this would check server for updates
        // For now, we'll simulate occasional conflicts
        if (Math.random() < 0.01) { // 1% chance
            console.log('Simulated conflict check - no conflicts detected');
        }
    },

    // Get content timestamp
    getContentTimestamp(path) {
        // In a real application, this would track individual content timestamps
        return this.state.lastModified ? new Date(this.state.lastModified).getTime() : null;
    },

    // Escape HTML for display
    escapeHTML(html) {
        const div = document.createElement('div');
        div.textContent = html;
        return div.innerHTML;
    },

    // Enhanced initialization
    enhancedInit() {
        this.loadPendingChanges();
        
        // Process pending changes if online
        if (this.state.isOnline) {
            setTimeout(() => this.processPendingChanges(), 1000);
        }
    },

    // Public API methods
    getSiteData() {
        return this.state.siteData;
    },

    isDataLoaded() {
        return this.state.isLoaded;
    },

    getLastModified() {
        return this.state.lastModified;
    },

    getPendingChangesCount() {
        return this.state.pendingChanges.size;
    },

    getConflictCount() {
        return this.state.conflictQueue.length;
    },

    isOnline() {
        return this.state.isOnline;
    }
};

// Export for use by other modules
window.DataManager = DataManager;