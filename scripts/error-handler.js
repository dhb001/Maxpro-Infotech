/**
 * Error Handler Module
 * Provides comprehensive error handling and logging for the application
 */

const ErrorHandler = {
    // Configuration
    config: {
        logToConsole: true,
        logToStorage: true,
        maxStoredErrors: 100,
        showUserFriendlyMessages: true,
        enableRetry: true,
        maxRetryAttempts: 3,
        retryDelay: 1000,
        storageKey: 'maxpro_error_log'
    },

    // Error types
    errorTypes: {
        NETWORK: 'network',
        AUTHENTICATION: 'authentication',
        VALIDATION: 'validation',
        FILE_UPLOAD: 'file_upload',
        CONTENT_SAVE: 'content_save',
        PERMISSION: 'permission',
        SYSTEM: 'system',
        USER_INPUT: 'user_input'
    },

    // State
    state: {
        errorLog: [],
        retryQueue: new Map(),
        isOnline: navigator.onLine
    },

    // Initialize error handler
    init() {
        this.loadStoredErrors();
        this.bindGlobalErrorHandlers();
        this.bindNetworkEvents();
        this.bindCustomEvents();
        console.log('Error Handler initialized');
    },

    // Bind global error handlers
    bindGlobalErrorHandlers() {
        // Global JavaScript error handler
        window.addEventListener('error', (event) => {
            this.handleError({
                type: this.errorTypes.SYSTEM,
                message: event.message,
                source: event.filename,
                line: event.lineno,
                column: event.colno,
                stack: event.error?.stack,
                timestamp: Date.now()
            });
        });

        // Unhandled promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError({
                type: this.errorTypes.SYSTEM,
                message: 'Unhandled Promise Rejection: ' + event.reason,
                stack: event.reason?.stack,
                timestamp: Date.now()
            });
        });

        // Network error handler for fetch requests
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            try {
                const response = await originalFetch(...args);
                
                if (!response.ok) {
                    this.handleError({
                        type: this.errorTypes.NETWORK,
                        message: `HTTP ${response.status}: ${response.statusText}`,
                        url: args[0],
                        status: response.status,
                        timestamp: Date.now()
                    });
                }
                
                return response;
            } catch (error) {
                this.handleError({
                    type: this.errorTypes.NETWORK,
                    message: error.message,
                    url: args[0],
                    stack: error.stack,
                    timestamp: Date.now()
                });
                throw error;
            }
        };
    },

    // Bind network status events
    bindNetworkEvents() {
        window.addEventListener('online', () => {
            this.state.isOnline = true;
            this.processRetryQueue();
            this.showUserMessage('Connection restored', 'success');
        });

        window.addEventListener('offline', () => {
            this.state.isOnline = false;
            this.showUserMessage('Connection lost. Changes will be saved when connection is restored.', 'warning');
        });
    },

    // Bind custom application events
    bindCustomEvents() {
        // Authentication errors
        document.addEventListener('auth:error', (e) => {
            this.handleError({
                type: this.errorTypes.AUTHENTICATION,
                message: e.detail.message || 'Authentication failed',
                context: e.detail,
                timestamp: Date.now()
            });
        });

        // Content save errors
        document.addEventListener('data:content-error', (e) => {
            this.handleError({
                type: this.errorTypes.CONTENT_SAVE,
                message: e.detail.error || 'Failed to save content',
                context: e.detail,
                timestamp: Date.now(),
                recoverable: true
            });
        });

        // File upload errors
        document.addEventListener('image:upload-error', (e) => {
            this.handleError({
                type: this.errorTypes.FILE_UPLOAD,
                message: e.detail.error || 'File upload failed',
                context: e.detail,
                timestamp: Date.now(),
                recoverable: true
            });
        });

        // Validation errors
        document.addEventListener('validation:error', (e) => {
            this.handleError({
                type: this.errorTypes.VALIDATION,
                message: e.detail.message || 'Validation failed',
                context: e.detail,
                timestamp: Date.now(),
                userFriendly: true
            });
        });
    },

    // Main error handling function
    handleError(errorInfo) {
        // Enhance error info
        const enhancedError = this.enhanceErrorInfo(errorInfo);
        
        // Log error
        this.logError(enhancedError);
        
        // Store error
        if (this.config.logToStorage) {
            this.storeError(enhancedError);
        }
        
        // Show user-friendly message
        if (this.config.showUserFriendlyMessages) {
            this.showUserFriendlyError(enhancedError);
        }
        
        // Handle recovery if possible
        if (enhancedError.recoverable) {
            this.handleRecovery(enhancedError);
        }
        
        // Dispatch error event for other modules
        document.dispatchEvent(new CustomEvent('errorhandler:error', {
            detail: enhancedError
        }));
        
        return enhancedError.id;
    },

    // Enhance error information
    enhanceErrorInfo(errorInfo) {
        const enhanced = {
            id: this.generateErrorId(),
            timestamp: errorInfo.timestamp || Date.now(),
            type: errorInfo.type || this.errorTypes.SYSTEM,
            message: errorInfo.message || 'Unknown error occurred',
            severity: this.determineSeverity(errorInfo),
            userAgent: navigator.userAgent,
            url: window.location.href,
            ...errorInfo
        };

        // Add context information
        enhanced.context = {
            ...enhanced.context,
            isOnline: this.state.isOnline,
            timestamp: new Date(enhanced.timestamp).toISOString(),
            sessionId: this.getSessionId()
        };

        return enhanced;
    },

    // Determine error severity
    determineSeverity(errorInfo) {
        const severityMap = {
            [this.errorTypes.SYSTEM]: 'high',
            [this.errorTypes.NETWORK]: 'medium',
            [this.errorTypes.AUTHENTICATION]: 'high',
            [this.errorTypes.CONTENT_SAVE]: 'medium',
            [this.errorTypes.FILE_UPLOAD]: 'low',
            [this.errorTypes.VALIDATION]: 'low',
            [this.errorTypes.USER_INPUT]: 'low',
            [this.errorTypes.PERMISSION]: 'high'
        };

        return errorInfo.severity || severityMap[errorInfo.type] || 'medium';
    },

    // Log error to console
    logError(errorInfo) {
        if (!this.config.logToConsole) return;

        const logMethod = this.getLogMethod(errorInfo.severity);
        const logMessage = `[${errorInfo.type.toUpperCase()}] ${errorInfo.message}`;
        
        logMethod(logMessage, errorInfo);
    },

    // Get appropriate console log method
    getLogMethod(severity) {
        switch (severity) {
            case 'high':
                return console.error;
            case 'medium':
                return console.warn;
            case 'low':
                return console.info;
            default:
                return console.log;
        }
    },

    // Store error in local storage
    storeError(errorInfo) {
        try {
            this.state.errorLog.push(errorInfo);
            
            // Limit stored errors
            if (this.state.errorLog.length > this.config.maxStoredErrors) {
                this.state.errorLog = this.state.errorLog.slice(-this.config.maxStoredErrors);
            }
            
            localStorage.setItem(this.config.storageKey, JSON.stringify(this.state.errorLog));
        } catch (error) {
            console.error('Failed to store error log:', error);
        }
    },

    // Load stored errors
    loadStoredErrors() {
        try {
            const stored = localStorage.getItem(this.config.storageKey);
            if (stored) {
                this.state.errorLog = JSON.parse(stored);
            }
        } catch (error) {
            console.error('Failed to load stored errors:', error);
            this.state.errorLog = [];
        }
    },

    // Show user-friendly error message
    showUserFriendlyError(errorInfo) {
        const userMessage = this.getUserFriendlyMessage(errorInfo);
        const actions = this.getErrorActions(errorInfo);
        
        this.showUserMessage(userMessage, 'error', actions);
    },

    // Get user-friendly error message
    getUserFriendlyMessage(errorInfo) {
        const messageMap = {
            [this.errorTypes.NETWORK]: 'Connection problem. Please check your internet connection and try again.',
            [this.errorTypes.AUTHENTICATION]: 'Authentication failed. Please log in again.',
            [this.errorTypes.CONTENT_SAVE]: 'Failed to save your changes. Your work has been preserved and will be saved when the connection is restored.',
            [this.errorTypes.FILE_UPLOAD]: 'File upload failed. Please check the file size and format, then try again.',
            [this.errorTypes.VALIDATION]: errorInfo.message, // Use original message for validation errors
            [this.errorTypes.PERMISSION]: 'You don\'t have permission to perform this action.',
            [this.errorTypes.SYSTEM]: 'An unexpected error occurred. Please refresh the page and try again.'
        };

        return errorInfo.userFriendlyMessage || messageMap[errorInfo.type] || 'An error occurred. Please try again.';
    },

    // Get available actions for error recovery
    getErrorActions(errorInfo) {
        const actions = [];

        if (errorInfo.recoverable && this.config.enableRetry) {
            actions.push({
                text: 'Retry',
                action: () => this.retryOperation(errorInfo)
            });
        }

        if (errorInfo.type === this.errorTypes.AUTHENTICATION) {
            actions.push({
                text: 'Login',
                action: () => this.redirectToLogin()
            });
        }

        if (errorInfo.type === this.errorTypes.CONTENT_SAVE) {
            actions.push({
                text: 'Save Later',
                action: () => this.saveForLater(errorInfo)
            });
        }

        return actions;
    },

    // Handle error recovery
    handleRecovery(errorInfo) {
        if (!this.config.enableRetry) return;

        // Add to retry queue if not already there
        if (!this.state.retryQueue.has(errorInfo.id)) {
            this.state.retryQueue.set(errorInfo.id, {
                ...errorInfo,
                attempts: 0,
                nextRetry: Date.now() + this.config.retryDelay
            });
        }

        // Process retry queue
        this.processRetryQueue();
    },

    // Process retry queue
    processRetryQueue() {
        if (!this.state.isOnline) return;

        const now = Date.now();
        
        for (const [errorId, retryInfo] of this.state.retryQueue) {
            if (retryInfo.nextRetry <= now && retryInfo.attempts < this.config.maxRetryAttempts) {
                this.attemptRetry(errorId, retryInfo);
            } else if (retryInfo.attempts >= this.config.maxRetryAttempts) {
                // Remove from queue after max attempts
                this.state.retryQueue.delete(errorId);
                this.showUserMessage('Maximum retry attempts reached. Please try again manually.', 'warning');
            }
        }
    },

    // Attempt to retry an operation
    async attemptRetry(errorId, retryInfo) {
        retryInfo.attempts++;
        retryInfo.nextRetry = Date.now() + (this.config.retryDelay * retryInfo.attempts);

        try {
            // Dispatch retry event for the specific error type
            const retryEvent = new CustomEvent(`errorhandler:retry:${retryInfo.type}`, {
                detail: retryInfo
            });
            
            document.dispatchEvent(retryEvent);
            
            // If retry was successful, remove from queue
            // This will be handled by success event listeners
            
        } catch (error) {
            console.error('Retry attempt failed:', error);
        }
    },

    // Retry specific operation types
    retryOperation(errorInfo) {
        switch (errorInfo.type) {
            case this.errorTypes.CONTENT_SAVE:
                this.retryContentSave(errorInfo);
                break;
            case this.errorTypes.FILE_UPLOAD:
                this.retryFileUpload(errorInfo);
                break;
            case this.errorTypes.NETWORK:
                this.retryNetworkRequest(errorInfo);
                break;
            default:
                console.warn('No retry handler for error type:', errorInfo.type);
        }
    },

    // Retry content save operation
    retryContentSave(errorInfo) {
        if (window.DataManager && errorInfo.context) {
            const { path, content, elementId } = errorInfo.context;
            
            document.dispatchEvent(new CustomEvent('contenteditor:save', {
                detail: { path, content, elementId, timestamp: Date.now() }
            }));
        }
    },

    // Retry file upload operation
    retryFileUpload(errorInfo) {
        if (window.ImageManager && errorInfo.context) {
            // Re-trigger file upload
            document.dispatchEvent(new CustomEvent('imagemanager:retry-upload', {
                detail: errorInfo.context
            }));
        }
    },

    // Retry network request
    retryNetworkRequest(errorInfo) {
        // This would need to be implemented based on the specific request
        console.log('Retrying network request:', errorInfo.url);
    },

    // Show user message with actions
    showUserMessage(message, type = 'info', actions = []) {
        // Use existing notification system if available
        if (window.MaxProApp && window.MaxProApp.showNotification) {
            window.MaxProApp.showNotification(message, type);
        } else {
            // Fallback notification system
            this.showFallbackNotification(message, type, actions);
        }
    },

    // Fallback notification system
    showFallbackNotification(message, type, actions = []) {
        const notification = document.createElement('div');
        notification.className = `error-notification error-notification-${type}`;
        
        const messageEl = document.createElement('div');
        messageEl.className = 'error-message';
        messageEl.textContent = message;
        notification.appendChild(messageEl);
        
        if (actions.length > 0) {
            const actionsEl = document.createElement('div');
            actionsEl.className = 'error-actions';
            
            actions.forEach(action => {
                const button = document.createElement('button');
                button.className = 'error-action-btn';
                button.textContent = action.text;
                button.addEventListener('click', () => {
                    action.action();
                    notification.remove();
                });
                actionsEl.appendChild(button);
            });
            
            notification.appendChild(actionsEl);
        }
        
        // Add close button
        const closeBtn = document.createElement('button');
        closeBtn.className = 'error-close-btn';
        closeBtn.innerHTML = '×';
        closeBtn.addEventListener('click', () => notification.remove());
        notification.appendChild(closeBtn);
        
        // Style the notification
        this.styleNotification(notification, type);
        
        document.body.appendChild(notification);
        
        // Auto-remove after delay (unless it has actions)
        if (actions.length === 0) {
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.remove();
                }
            }, 5000);
        }
    },

    // Style notification element
    styleNotification(notification, type) {
        const colors = {
            error: '#dc3545',
            warning: '#ffc107',
            success: '#28a745',
            info: '#17a2b8'
        };
        
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            maxWidth: '400px',
            padding: '16px',
            backgroundColor: colors[type] || colors.info,
            color: type === 'warning' ? '#212529' : 'white',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            zIndex: '10000',
            fontFamily: 'inherit',
            fontSize: '14px',
            lineHeight: '1.4'
        });
        
        // Style message
        const messageEl = notification.querySelector('.error-message');
        if (messageEl) {
            messageEl.style.marginBottom = '8px';
        }
        
        // Style actions
        const actionsEl = notification.querySelector('.error-actions');
        if (actionsEl) {
            Object.assign(actionsEl.style, {
                display: 'flex',
                gap: '8px',
                marginTop: '12px'
            });
            
            actionsEl.querySelectorAll('.error-action-btn').forEach(btn => {
                Object.assign(btn.style, {
                    background: 'rgba(255, 255, 255, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.3)',
                    color: 'inherit',
                    padding: '6px 12px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px'
                });
            });
        }
        
        // Style close button
        const closeBtn = notification.querySelector('.error-close-btn');
        if (closeBtn) {
            Object.assign(closeBtn.style, {
                position: 'absolute',
                top: '8px',
                right: '8px',
                background: 'none',
                border: 'none',
                color: 'inherit',
                fontSize: '18px',
                cursor: 'pointer',
                padding: '0',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            });
        }
    },

    // Utility functions
    generateErrorId() {
        return 'error_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    getSessionId() {
        let sessionId = sessionStorage.getItem('maxpro_session_id');
        if (!sessionId) {
            sessionId = 'session_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            sessionStorage.setItem('maxpro_session_id', sessionId);
        }
        return sessionId;
    },

    redirectToLogin() {
        if (window.MaxProApp && window.MaxProApp.redirectToAdminLogin) {
            window.MaxProApp.redirectToAdminLogin();
        } else {
            window.location.href = 'admin/index.html';
        }
    },

    saveForLater(errorInfo) {
        // Save content to local storage for later retry
        const pendingKey = 'maxpro_pending_content';
        try {
            const pending = JSON.parse(localStorage.getItem(pendingKey) || '[]');
            pending.push({
                ...errorInfo.context,
                timestamp: Date.now(),
                errorId: errorInfo.id
            });
            localStorage.setItem(pendingKey, JSON.stringify(pending));
            this.showUserMessage('Content saved locally. It will be uploaded when connection is restored.', 'info');
        } catch (error) {
            console.error('Failed to save content for later:', error);
        }
    },

    // Public API methods
    reportError(type, message, context = {}) {
        return this.handleError({
            type,
            message,
            context,
            timestamp: Date.now(),
            userReported: true
        });
    },

    getErrorLog() {
        return [...this.state.errorLog];
    },

    clearErrorLog() {
        this.state.errorLog = [];
        localStorage.removeItem(this.config.storageKey);
    },

    getRetryQueueSize() {
        return this.state.retryQueue.size;
    },

    isOnline() {
        return this.state.isOnline;
    }
};

// Export for use by other modules
window.ErrorHandler = ErrorHandler;