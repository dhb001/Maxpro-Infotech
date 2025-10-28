/**
 * User Feedback Module
 * Provides loading states, progress indicators, notifications, and confirmation dialogs
 */

const UserFeedback = {
    // Configuration
    config: {
        defaultDuration: 5000,
        progressAnimationSpeed: 300,
        confirmationTimeout: 30000,
        maxNotifications: 5,
        notificationPosition: 'top-right'
    },

    // State
    state: {
        activeNotifications: new Map(),
        activeLoaders: new Map(),
        activeProgress: new Map(),
        confirmationQueue: []
    },

    // Initialize user feedback system
    init() {
        this.createStyles();
        this.bindEvents();
        this.createNotificationContainer();
        console.log('User Feedback system initialized');
    },

    // Create CSS styles
    createStyles() {
        const style = document.createElement('style');
        style.id = 'user-feedback-styles';
        style.textContent = `
            /* User Feedback Styles */
            .feedback-notification-container {
                position: fixed;
                z-index: 10000;
                pointer-events: none;
            }
            
            .feedback-notification-container.top-right {
                top: 20px;
                right: 20px;
            }
            
            .feedback-notification-container.top-left {
                top: 20px;
                left: 20px;
            }
            
            .feedback-notification-container.bottom-right {
                bottom: 20px;
                right: 20px;
            }
            
            .feedback-notification-container.bottom-left {
                bottom: 20px;
                left: 20px;
            }
            
            .feedback-notification {
                background: white;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                margin-bottom: 12px;
                max-width: 400px;
                min-width: 300px;
                overflow: hidden;
                pointer-events: auto;
                transform: translateX(100%);
                transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                border-left: 4px solid #007bff;
            }
            
            .feedback-notification.show {
                transform: translateX(0);
            }
            
            .feedback-notification.success {
                border-left-color: #28a745;
            }
            
            .feedback-notification.error {
                border-left-color: #dc3545;
            }
            
            .feedback-notification.warning {
                border-left-color: #ffc107;
            }
            
            .feedback-notification.info {
                border-left-color: #17a2b8;
            }
            
            .notification-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 16px 16px 0 16px;
            }
            
            .notification-icon {
                font-size: 20px;
                margin-right: 12px;
                flex-shrink: 0;
            }
            
            .notification-title {
                font-weight: 600;
                color: #212529;
                font-size: 14px;
                flex: 1;
            }
            
            .notification-close {
                background: none;
                border: none;
                font-size: 18px;
                color: #6c757d;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
                transition: background-color 0.2s ease;
            }
            
            .notification-close:hover {
                background-color: #f8f9fa;
            }
            
            .notification-content {
                padding: 8px 16px 16px 16px;
            }
            
            .notification-message {
                color: #495057;
                font-size: 13px;
                line-height: 1.4;
                margin: 0;
            }
            
            .notification-actions {
                display: flex;
                gap: 8px;
                margin-top: 12px;
            }
            
            .notification-action {
                background: #007bff;
                color: white;
                border: none;
                padding: 6px 12px;
                border-radius: 4px;
                font-size: 12px;
                cursor: pointer;
                transition: background-color 0.2s ease;
            }
            
            .notification-action:hover {
                background: #0056b3;
            }
            
            .notification-action.secondary {
                background: #6c757d;
            }
            
            .notification-action.secondary:hover {
                background: #545b62;
            }
            
            .notification-progress {
                height: 3px;
                background: #e9ecef;
                overflow: hidden;
            }
            
            .notification-progress-bar {
                height: 100%;
                background: #007bff;
                transition: width 0.3s ease;
                width: 0%;
            }
            
            .notification-progress-bar.success {
                background: #28a745;
            }
            
            .notification-progress-bar.error {
                background: #dc3545;
            }
            
            .notification-progress-bar.warning {
                background: #ffc107;
            }
            
            /* Loading Overlay */
            .feedback-loading-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                opacity: 0;
                transition: opacity 0.3s ease;
            }
            
            .feedback-loading-overlay.show {
                opacity: 1;
            }
            
            .feedback-loading-content {
                background: white;
                border-radius: 12px;
                padding: 32px;
                text-align: center;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
                max-width: 300px;
                transform: scale(0.9);
                transition: transform 0.3s ease;
            }
            
            .feedback-loading-overlay.show .feedback-loading-content {
                transform: scale(1);
            }
            
            .feedback-spinner {
                width: 40px;
                height: 40px;
                border: 4px solid #f3f3f3;
                border-top: 4px solid #007bff;
                border-radius: 50%;
                animation: feedback-spin 1s linear infinite;
                margin: 0 auto 16px auto;
            }
            
            @keyframes feedback-spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
            
            .feedback-loading-text {
                color: #495057;
                font-size: 16px;
                font-weight: 500;
                margin: 0;
            }
            
            .feedback-loading-subtext {
                color: #6c757d;
                font-size: 14px;
                margin: 8px 0 0 0;
            }
            
            /* Progress Bar */
            .feedback-progress-bar {
                background: #e9ecef;
                border-radius: 10px;
                height: 20px;
                overflow: hidden;
                position: relative;
                margin: 16px 0;
            }
            
            .feedback-progress-fill {
                background: linear-gradient(90deg, #007bff, #0056b3);
                height: 100%;
                border-radius: 10px;
                transition: width 0.3s ease;
                position: relative;
                overflow: hidden;
            }
            
            .feedback-progress-fill::after {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(
                    90deg,
                    transparent,
                    rgba(255, 255, 255, 0.3),
                    transparent
                );
                animation: feedback-progress-shine 2s infinite;
            }
            
            @keyframes feedback-progress-shine {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
            
            .feedback-progress-text {
                text-align: center;
                font-size: 14px;
                color: #495057;
                margin-top: 8px;
            }
            
            /* Confirmation Dialog */
            .feedback-confirmation-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.6);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10001;
                opacity: 0;
                transition: opacity 0.3s ease;
            }
            
            .feedback-confirmation-overlay.show {
                opacity: 1;
            }
            
            .feedback-confirmation-dialog {
                background: white;
                border-radius: 12px;
                max-width: 500px;
                width: 90%;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                transform: scale(0.9);
                transition: transform 0.3s ease;
            }
            
            .feedback-confirmation-overlay.show .feedback-confirmation-dialog {
                transform: scale(1);
            }
            
            .confirmation-header {
                padding: 24px 24px 0 24px;
                display: flex;
                align-items: center;
            }
            
            .confirmation-icon {
                font-size: 24px;
                margin-right: 16px;
                flex-shrink: 0;
            }
            
            .confirmation-icon.warning {
                color: #ffc107;
            }
            
            .confirmation-icon.danger {
                color: #dc3545;
            }
            
            .confirmation-icon.info {
                color: #17a2b8;
            }
            
            .confirmation-title {
                font-size: 18px;
                font-weight: 600;
                color: #212529;
                margin: 0;
            }
            
            .confirmation-content {
                padding: 16px 24px 24px 24px;
            }
            
            .confirmation-message {
                color: #495057;
                font-size: 14px;
                line-height: 1.5;
                margin: 0 0 24px 0;
            }
            
            .confirmation-actions {
                display: flex;
                gap: 12px;
                justify-content: flex-end;
            }
            
            .confirmation-btn {
                padding: 10px 20px;
                border: none;
                border-radius: 6px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
                min-width: 80px;
            }
            
            .confirmation-btn.primary {
                background: #007bff;
                color: white;
            }
            
            .confirmation-btn.primary:hover {
                background: #0056b3;
            }
            
            .confirmation-btn.danger {
                background: #dc3545;
                color: white;
            }
            
            .confirmation-btn.danger:hover {
                background: #c82333;
            }
            
            .confirmation-btn.secondary {
                background: #6c757d;
                color: white;
            }
            
            .confirmation-btn.secondary:hover {
                background: #545b62;
            }
            
            /* Inline Loading States */
            .feedback-inline-loading {
                display: inline-flex;
                align-items: center;
                gap: 8px;
            }
            
            .feedback-inline-spinner {
                width: 16px;
                height: 16px;
                border: 2px solid #f3f3f3;
                border-top: 2px solid #007bff;
                border-radius: 50%;
                animation: feedback-spin 1s linear infinite;
            }
            
            /* Button Loading States */
            .btn-loading {
                position: relative;
                pointer-events: none;
            }
            
            .btn-loading::after {
                content: '';
                position: absolute;
                top: 50%;
                left: 50%;
                width: 16px;
                height: 16px;
                margin: -8px 0 0 -8px;
                border: 2px solid transparent;
                border-top: 2px solid currentColor;
                border-radius: 50%;
                animation: feedback-spin 1s linear infinite;
            }
            
            .btn-loading .btn-text {
                opacity: 0;
            }
            
            /* Toast Notifications */
            .feedback-toast {
                position: fixed;
                bottom: 20px;
                left: 50%;
                transform: translateX(-50%) translateY(100%);
                background: #333;
                color: white;
                padding: 12px 20px;
                border-radius: 25px;
                font-size: 14px;
                z-index: 10000;
                transition: transform 0.3s ease;
                max-width: 300px;
                text-align: center;
            }
            
            .feedback-toast.show {
                transform: translateX(-50%) translateY(0);
            }
            
            /* Responsive Design */
            @media (max-width: 768px) {
                .feedback-notification-container {
                    left: 10px !important;
                    right: 10px !important;
                    top: 10px !important;
                }
                
                .feedback-notification {
                    min-width: auto;
                    max-width: none;
                }
                
                .feedback-confirmation-dialog {
                    margin: 20px;
                    width: calc(100% - 40px);
                }
                
                .feedback-loading-content {
                    margin: 20px;
                    max-width: calc(100% - 40px);
                }
            }
        `;
        document.head.appendChild(style);
    },

    // Create notification container
    createNotificationContainer() {
        if (document.querySelector('.feedback-notification-container')) return;
        
        const container = document.createElement('div');
        container.className = `feedback-notification-container ${this.config.notificationPosition}`;
        document.body.appendChild(container);
    },

    // Bind events
    bindEvents() {
        // Listen for custom events from other modules
        document.addEventListener('feedback:notify', (e) => {
            this.showNotification(e.detail);
        });

        document.addEventListener('feedback:loading', (e) => {
            if (e.detail.show) {
                this.showLoading(e.detail);
            } else {
                this.hideLoading(e.detail.id);
            }
        });

        document.addEventListener('feedback:progress', (e) => {
            this.updateProgress(e.detail);
        });

        document.addEventListener('feedback:confirm', (e) => {
            this.showConfirmation(e.detail);
        });

        // Handle escape key for dialogs
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeTopDialog();
            }
        });
    },

    // Show notification
    showNotification(options) {
        const {
            message,
            title,
            type = 'info',
            duration = this.config.defaultDuration,
            actions = [],
            persistent = false,
            progress = false
        } = options;

        const id = this.generateId();
        const container = document.querySelector('.feedback-notification-container');
        
        // Remove oldest notification if at max
        if (this.state.activeNotifications.size >= this.config.maxNotifications) {
            const oldestId = this.state.activeNotifications.keys().next().value;
            this.hideNotification(oldestId);
        }

        const notification = document.createElement('div');
        notification.className = `feedback-notification ${type}`;
        notification.setAttribute('data-id', id);

        const iconMap = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        notification.innerHTML = `
            <div class="notification-header">
                <div style="display: flex; align-items: center; flex: 1;">
                    <span class="notification-icon">${iconMap[type] || iconMap.info}</span>
                    <span class="notification-title">${title || this.getDefaultTitle(type)}</span>
                </div>
                <button class="notification-close" aria-label="Close notification">×</button>
            </div>
            <div class="notification-content">
                <p class="notification-message">${message}</p>
                ${actions.length > 0 ? `
                    <div class="notification-actions">
                        ${actions.map((action, index) => `
                            <button class="notification-action ${action.style || ''}" data-action="${index}">
                                ${action.text}
                            </button>
                        `).join('')}
                    </div>
                ` : ''}
            </div>
            ${progress ? '<div class="notification-progress"><div class="notification-progress-bar"></div></div>' : ''}
        `;

        container.appendChild(notification);

        // Bind events
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => this.hideNotification(id));

        // Bind action buttons
        actions.forEach((action, index) => {
            const btn = notification.querySelector(`[data-action="${index}"]`);
            if (btn) {
                btn.addEventListener('click', () => {
                    if (action.callback) {
                        action.callback();
                    }
                    if (action.closeOnClick !== false) {
                        this.hideNotification(id);
                    }
                });
            }
        });

        // Store notification
        this.state.activeNotifications.set(id, {
            element: notification,
            type,
            persistent,
            timer: null
        });

        // Show with animation
        setTimeout(() => notification.classList.add('show'), 10);

        // Auto-hide if not persistent
        if (!persistent && duration > 0) {
            const timer = setTimeout(() => this.hideNotification(id), duration);
            this.state.activeNotifications.get(id).timer = timer;
        }

        return id;
    },

    // Hide notification
    hideNotification(id) {
        const notificationData = this.state.activeNotifications.get(id);
        if (!notificationData) return;

        const { element, timer } = notificationData;
        
        if (timer) {
            clearTimeout(timer);
        }

        element.classList.remove('show');
        setTimeout(() => {
            if (element.parentNode) {
                element.parentNode.removeChild(element);
            }
        }, 300);

        this.state.activeNotifications.delete(id);
    },

    // Update notification progress
    updateNotificationProgress(id, progress, type = 'info') {
        const notificationData = this.state.activeNotifications.get(id);
        if (!notificationData) return;

        const progressBar = notificationData.element.querySelector('.notification-progress-bar');
        if (progressBar) {
            progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
            progressBar.className = `notification-progress-bar ${type}`;
        }
    },

    // Show loading overlay
    showLoading(options = {}) {
        const {
            id = 'default',
            message = 'Loading...',
            subtext = '',
            cancellable = false,
            onCancel = null
        } = options;

        // Remove existing loader with same ID
        this.hideLoading(id);

        const overlay = document.createElement('div');
        overlay.className = 'feedback-loading-overlay';
        overlay.setAttribute('data-id', id);

        overlay.innerHTML = `
            <div class="feedback-loading-content">
                <div class="feedback-spinner"></div>
                <p class="feedback-loading-text">${message}</p>
                ${subtext ? `<p class="feedback-loading-subtext">${subtext}</p>` : ''}
                ${cancellable ? '<button class="confirmation-btn secondary" id="cancel-loading">Cancel</button>' : ''}
            </div>
        `;

        document.body.appendChild(overlay);

        // Bind cancel button
        if (cancellable) {
            const cancelBtn = overlay.querySelector('#cancel-loading');
            cancelBtn.addEventListener('click', () => {
                if (onCancel) {
                    onCancel();
                }
                this.hideLoading(id);
            });
        }

        // Store loader
        this.state.activeLoaders.set(id, overlay);

        // Show with animation
        setTimeout(() => overlay.classList.add('show'), 10);

        return id;
    },

    // Hide loading overlay
    hideLoading(id = 'default') {
        const overlay = this.state.activeLoaders.get(id);
        if (!overlay) return;

        overlay.classList.remove('show');
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.parentNode.removeChild(overlay);
            }
        }, 300);

        this.state.activeLoaders.delete(id);
    },

    // Show progress bar
    showProgress(options = {}) {
        const {
            id = 'default',
            message = 'Processing...',
            progress = 0,
            container = null
        } = options;

        let progressContainer = container;
        if (!progressContainer) {
            progressContainer = document.createElement('div');
            progressContainer.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: white;
                padding: 24px;
                border-radius: 8px;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                min-width: 300px;
                z-index: 9999;
            `;
            document.body.appendChild(progressContainer);
        }

        progressContainer.innerHTML = `
            <p style="margin: 0 0 16px 0; font-weight: 500; color: #495057;">${message}</p>
            <div class="feedback-progress-bar">
                <div class="feedback-progress-fill" style="width: ${progress}%"></div>
            </div>
            <p class="feedback-progress-text">${Math.round(progress)}%</p>
        `;

        this.state.activeProgress.set(id, progressContainer);
        return id;
    },

    // Update progress
    updateProgress(options = {}) {
        const {
            id = 'default',
            progress = 0,
            message = null
        } = options;

        const progressContainer = this.state.activeProgress.get(id);
        if (!progressContainer) return;

        const progressFill = progressContainer.querySelector('.feedback-progress-fill');
        const progressText = progressContainer.querySelector('.feedback-progress-text');
        const messageEl = progressContainer.querySelector('p');

        if (progressFill) {
            progressFill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
        }

        if (progressText) {
            progressText.textContent = `${Math.round(progress)}%`;
        }

        if (message && messageEl) {
            messageEl.textContent = message;
        }
    },

    // Hide progress
    hideProgress(id = 'default') {
        const progressContainer = this.state.activeProgress.get(id);
        if (!progressContainer) return;

        if (progressContainer.parentNode) {
            progressContainer.parentNode.removeChild(progressContainer);
        }

        this.state.activeProgress.delete(id);
    },

    // Show confirmation dialog
    showConfirmation(options = {}) {
        const {
            title = 'Confirm Action',
            message = 'Are you sure you want to proceed?',
            type = 'warning',
            confirmText = 'Confirm',
            cancelText = 'Cancel',
            onConfirm = null,
            onCancel = null,
            destructive = false
        } = options;

        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'feedback-confirmation-overlay';

            const iconMap = {
                warning: '⚠️',
                danger: '🚨',
                info: 'ℹ️',
                question: '❓'
            };

            overlay.innerHTML = `
                <div class="feedback-confirmation-dialog">
                    <div class="confirmation-header">
                        <span class="confirmation-icon ${type}">${iconMap[type] || iconMap.warning}</span>
                        <h3 class="confirmation-title">${title}</h3>
                    </div>
                    <div class="confirmation-content">
                        <p class="confirmation-message">${message}</p>
                        <div class="confirmation-actions">
                            <button class="confirmation-btn secondary" id="cancel-btn">${cancelText}</button>
                            <button class="confirmation-btn ${destructive ? 'danger' : 'primary'}" id="confirm-btn">${confirmText}</button>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(overlay);

            const confirmBtn = overlay.querySelector('#confirm-btn');
            const cancelBtn = overlay.querySelector('#cancel-btn');

            const cleanup = () => {
                overlay.classList.remove('show');
                setTimeout(() => {
                    if (overlay.parentNode) {
                        overlay.parentNode.removeChild(overlay);
                    }
                }, 300);
            };

            confirmBtn.addEventListener('click', () => {
                if (onConfirm) {
                    onConfirm();
                }
                cleanup();
                resolve(true);
            });

            cancelBtn.addEventListener('click', () => {
                if (onCancel) {
                    onCancel();
                }
                cleanup();
                resolve(false);
            });

            // Close on overlay click
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    if (onCancel) {
                        onCancel();
                    }
                    cleanup();
                    resolve(false);
                }
            });

            // Show with animation
            setTimeout(() => overlay.classList.add('show'), 10);

            // Auto-close after timeout
            if (this.config.confirmationTimeout > 0) {
                setTimeout(() => {
                    if (overlay.parentNode) {
                        if (onCancel) {
                            onCancel();
                        }
                        cleanup();
                        resolve(false);
                    }
                }, this.config.confirmationTimeout);
            }
        });
    },

    // Show toast notification
    showToast(message, duration = 3000) {
        const toast = document.createElement('div');
        toast.className = 'feedback-toast';
        toast.textContent = message;

        document.body.appendChild(toast);

        setTimeout(() => toast.classList.add('show'), 10);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, duration);
    },

    // Add loading state to button
    setButtonLoading(button, loading = true, originalText = null) {
        if (loading) {
            if (!button.hasAttribute('data-original-text')) {
                button.setAttribute('data-original-text', button.textContent);
            }
            button.classList.add('btn-loading');
            button.disabled = true;
            
            const textSpan = button.querySelector('.btn-text') || button;
            if (originalText) {
                textSpan.textContent = originalText;
            }
        } else {
            button.classList.remove('btn-loading');
            button.disabled = false;
            
            const originalText = button.getAttribute('data-original-text');
            if (originalText) {
                button.textContent = originalText;
                button.removeAttribute('data-original-text');
            }
        }
    },

    // Add inline loading indicator
    addInlineLoading(element, text = 'Loading...') {
        const loadingEl = document.createElement('span');
        loadingEl.className = 'feedback-inline-loading';
        loadingEl.innerHTML = `
            <span class="feedback-inline-spinner"></span>
            <span>${text}</span>
        `;
        
        element.appendChild(loadingEl);
        return loadingEl;
    },

    // Remove inline loading indicator
    removeInlineLoading(element) {
        const loadingEl = element.querySelector('.feedback-inline-loading');
        if (loadingEl) {
            loadingEl.remove();
        }
    },

    // Close top dialog (for escape key)
    closeTopDialog() {
        // Close confirmation dialogs first
        const confirmationOverlay = document.querySelector('.feedback-confirmation-overlay');
        if (confirmationOverlay) {
            const cancelBtn = confirmationOverlay.querySelector('#cancel-btn');
            if (cancelBtn) {
                cancelBtn.click();
            }
            return;
        }

        // Close loading overlays
        const loadingOverlay = document.querySelector('.feedback-loading-overlay');
        if (loadingOverlay) {
            const cancelBtn = loadingOverlay.querySelector('#cancel-loading');
            if (cancelBtn) {
                cancelBtn.click();
            }
        }
    },

    // Utility functions
    generateId() {
        return 'feedback_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    },

    getDefaultTitle(type) {
        const titleMap = {
            success: 'Success',
            error: 'Error',
            warning: 'Warning',
            info: 'Information'
        };
        return titleMap[type] || 'Notification';
    },

    // Public API methods
    notify(message, type = 'info', options = {}) {
        return this.showNotification({
            message,
            type,
            ...options
        });
    },

    success(message, options = {}) {
        return this.notify(message, 'success', options);
    },

    error(message, options = {}) {
        return this.notify(message, 'error', { persistent: true, ...options });
    },

    warning(message, options = {}) {
        return this.notify(message, 'warning', options);
    },

    info(message, options = {}) {
        return this.notify(message, 'info', options);
    },

    loading(message, options = {}) {
        return this.showLoading({ message, ...options });
    },

    progress(message, progress = 0, options = {}) {
        return this.showProgress({ message, progress, ...options });
    },

    confirm(message, options = {}) {
        return this.showConfirmation({ message, ...options });
    },

    toast(message, duration) {
        return this.showToast(message, duration);
    },

    // Clear all notifications
    clearAll() {
        this.state.activeNotifications.forEach((_, id) => {
            this.hideNotification(id);
        });
        
        this.state.activeLoaders.forEach((_, id) => {
            this.hideLoading(id);
        });
        
        this.state.activeProgress.forEach((_, id) => {
            this.hideProgress(id);
        });
    }
};

// Export for use by other modules
window.UserFeedback = UserFeedback;