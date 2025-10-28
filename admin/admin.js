/**
 * Admin Dashboard JavaScript
 * Handles authentication and admin interface functionality
 */

// Admin application object
const AdminApp = {
    // Configuration
    config: {
        defaultCredentials: {
            username: 'admin',
            password: 'admin123'
        },
        sessionKey: 'maxpro_admin_session',
        tokenExpiry: 24 * 60 * 60 * 1000 // 24 hours
    },

    // Application state
    state: {
        isAuthenticated: false,
        currentUser: null,
        lastActivity: null
    },

    // Initialize admin application
    init() {
        console.log('Admin Dashboard - Initializing...');
        
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.onDOMReady());
        } else {
            this.onDOMReady();
        }
    },

    // DOM ready handler
    onDOMReady() {
        this.bindEvents();
        this.checkAuthentication();
        this.checkEditModeReturn();
        
        console.log('Admin Dashboard - Ready');
    },

    // Bind event listeners
    bindEvents() {
        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Logout button
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        // Quick action buttons
        const editContentBtn = document.getElementById('edit-content-btn');
        if (editContentBtn) {
            editContentBtn.addEventListener('click', () => this.editContent());
        }

        const manageImagesBtn = document.getElementById('manage-images-btn');
        if (manageImagesBtn) {
            manageImagesBtn.addEventListener('click', () => this.manageImages());
        }

        const viewSiteBtn = document.getElementById('view-site-btn');
        if (viewSiteBtn) {
            viewSiteBtn.addEventListener('click', () => this.viewSite());
        }

        const editModeBtn = document.getElementById('edit-mode-btn');
        if (editModeBtn) {
            editModeBtn.addEventListener('click', () => this.openEditMode());
        }

        // Activity tracking
        document.addEventListener('click', () => this.updateActivity());
        document.addEventListener('keypress', () => this.updateActivity());
    },

    // Check if user is already authenticated
    checkAuthentication() {
        const session = this.getSession();
        
        if (session && this.isValidSession(session)) {
            this.state.isAuthenticated = true;
            this.state.currentUser = session.user;
            this.handleRedirectAfterAuth();
        } else {
            this.showLogin();
        }
    },

    // Handle redirect after authentication
    handleRedirectAfterAuth() {
        const urlParams = new URLSearchParams(window.location.search);
        const redirectUrl = urlParams.get('redirect');
        
        if (redirectUrl) {
            // Redirect to the original URL
            window.location.href = decodeURIComponent(redirectUrl);
        } else {
            this.showDashboard();
        }
    },

    // Handle login form submission
    handleLogin(e) {
        e.preventDefault();
        
        try {
            const formData = new FormData(e.target);
            const username = formData.get('username');
            const password = formData.get('password');
            
            // Validate input
            if (!username || !password) {
                if (typeof UserFeedback !== 'undefined') {
                    UserFeedback.error('Please enter both username and password');
                } else {
                    this.showLoginError('Please enter both username and password');
                }
                return;
            }
            
            // Clear previous errors
            this.hideLoginError();
            
            // Show loading state
            const submitBtn = e.target.querySelector('button[type="submit"]');
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.setButtonLoading(submitBtn, true, 'Logging in...');
            } else {
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Logging in...';
                submitBtn.disabled = true;
            }
            
            // Simulate authentication delay
            setTimeout(() => {
                try {
                    if (this.authenticate(username, password)) {
                        this.createSession(username);
                        this.state.isAuthenticated = true;
                        this.state.currentUser = username;
                        
                        if (typeof UserFeedback !== 'undefined') {
                            UserFeedback.success('Login successful!');
                            UserFeedback.setButtonLoading(submitBtn, false);
                        }
                        
                        this.handleRedirectAfterAuth();
                        this.logActivity('User logged in');
                    } else {
                        if (typeof UserFeedback !== 'undefined') {
                            UserFeedback.error('Invalid username or password');
                            UserFeedback.setButtonLoading(submitBtn, false);
                        } else {
                            this.showLoginError('Invalid username or password');
                            submitBtn.textContent = 'Login';
                            submitBtn.disabled = false;
                        }
                        
                        // Log failed login attempt
                        if (typeof ErrorHandler !== 'undefined') {
                            ErrorHandler.handleError({
                                type: ErrorHandler.errorTypes.AUTHENTICATION,
                                message: 'Failed login attempt',
                                context: { username },
                                timestamp: Date.now(),
                                severity: 'medium'
                            });
                        }
                    }
                } catch (error) {
                    if (typeof ErrorHandler !== 'undefined') {
                        ErrorHandler.handleError({
                            type: ErrorHandler.errorTypes.AUTHENTICATION,
                            message: 'Login process failed',
                            stack: error.stack,
                            timestamp: Date.now(),
                            severity: 'high'
                        });
                    }
                    
                    if (typeof UserFeedback !== 'undefined') {
                        UserFeedback.setButtonLoading(submitBtn, false);
                        UserFeedback.error('Login failed due to system error');
                    }
                }
            }, 1000);
            
        } catch (error) {
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Error handling login form submission',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'high'
                });
            }
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.error('Login failed due to system error');
            }
        }
    },

    // Handle logout
    async handleLogout() {
        try {
            // Show confirmation dialog
            let confirmed = true;
            
            if (typeof UserFeedback !== 'undefined') {
                confirmed = await UserFeedback.confirm(
                    'Are you sure you want to logout?',
                    {
                        title: 'Confirm Logout',
                        type: 'question',
                        confirmText: 'Logout',
                        cancelText: 'Cancel'
                    }
                );
            }
            
            if (confirmed) {
                this.clearSession();
                this.state.isAuthenticated = false;
                this.state.currentUser = null;
                this.showLogin();
                this.logActivity('User logged out');
                
                if (typeof UserFeedback !== 'undefined') {
                    UserFeedback.info('You have been logged out');
                }
            }
        } catch (error) {
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Error during logout process',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
        }
    },

    // Authenticate user credentials
    authenticate(username, password) {
        // Simple authentication - in production, this would be server-side
        return username === this.config.defaultCredentials.username && 
               password === this.config.defaultCredentials.password;
    },

    // Create user session
    createSession(username) {
        const session = {
            user: username,
            timestamp: Date.now(),
            expires: Date.now() + this.config.tokenExpiry
        };
        
        localStorage.setItem(this.config.sessionKey, JSON.stringify(session));
    },

    // Get current session
    getSession() {
        try {
            const sessionData = localStorage.getItem(this.config.sessionKey);
            return sessionData ? JSON.parse(sessionData) : null;
        } catch (error) {
            console.error('Error parsing session data:', error);
            return null;
        }
    },

    // Check if session is valid
    isValidSession(session) {
        return session && session.expires > Date.now();
    },

    // Clear user session
    clearSession() {
        localStorage.removeItem(this.config.sessionKey);
    },

    // Show login form
    showLogin() {
        const loginDiv = document.getElementById('admin-login');
        const dashboardDiv = document.getElementById('admin-dashboard');
        
        if (loginDiv) loginDiv.style.display = 'block';
        if (dashboardDiv) dashboardDiv.style.display = 'none';
        
        // Clear login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) loginForm.reset();
        
        this.hideLoginError();
    },

    // Show dashboard
    showDashboard() {
        const loginDiv = document.getElementById('admin-login');
        const dashboardDiv = document.getElementById('admin-dashboard');
        
        if (loginDiv) loginDiv.style.display = 'none';
        if (dashboardDiv) dashboardDiv.style.display = 'block';
        
        // Update username display
        const usernameSpan = document.getElementById('admin-username');
        if (usernameSpan && this.state.currentUser) {
            usernameSpan.textContent = this.state.currentUser;
        }
        
        // Load dashboard data
        this.loadDashboardData();
    },

    // Show login error
    showLoginError(message) {
        const errorDiv = document.getElementById('login-error');
        if (errorDiv) {
            errorDiv.textContent = message;
            errorDiv.classList.add('show');
        }
    },

    // Hide login error
    hideLoginError() {
        const errorDiv = document.getElementById('login-error');
        if (errorDiv) {
            errorDiv.classList.remove('show');
        }
    },

    // Load dashboard data
    loadDashboardData() {
        // This would typically load real data from the server
        console.log('Loading dashboard data...');
        
        // Update activity list
        this.updateActivityList();
    },

    // Quick action handlers
    async editContent() {
        try {
            // Check if user is authenticated
            if (!this.state.isAuthenticated) {
                if (typeof UserFeedback !== 'undefined') {
                    UserFeedback.error('Please log in first');
                }
                return;
            }

            // Navigate to main site with edit mode
            const editUrl = '../index.html?edit=true';
            
            // Check if we should open in same window or new tab
            let openInNewTab = true;
            
            if (typeof UserFeedback !== 'undefined') {
                openInNewTab = await UserFeedback.confirm(
                    'How would you like to open the edit mode?',
                    {
                        title: 'Open Edit Mode',
                        type: 'question',
                        confirmText: 'New Tab',
                        cancelText: 'Current Window'
                    }
                );
            } else {
                openInNewTab = window.confirm('Open edit mode in new tab? Click Cancel to navigate in current window.');
            }
            
            // Ensure authentication is synced before opening edit mode
            this.syncAuthenticationWithMainSite();
            
            if (openInNewTab) {
                window.open(editUrl, '_blank');
            } else {
                window.location.href = editUrl;
            }
            
            this.logActivity('Started content editing');
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.success('Edit mode opened successfully');
            }
            
        } catch (error) {
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Failed to open edit mode',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
        }
    },

    manageImages() {
        try {
            // This would open an image management interface
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.info('Image management interface will be implemented in a future update.');
            } else {
                alert('Image management interface will be implemented in a future task.');
            }
            
            this.logActivity('Accessed image management');
        } catch (error) {
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Error accessing image management',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'low'
                });
            }
        }
    },

    viewSite() {
        try {
            // Open main site in new tab
            window.open('../index.html', '_blank');
            this.logActivity('Viewed live site');
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.success('Live site opened in new tab');
            }
        } catch (error) {
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Failed to open live site',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'low'
                });
            }
        }
    },

    openEditMode() {
        try {
            // Open main site in edit mode
            window.open('../index.html?edit=true', '_blank');
            this.logActivity('Opened edit mode');
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.success('Edit mode opened in new tab');
            }
        } catch (error) {
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Failed to open edit mode',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
        }
    },

    // Navigate to edit mode in same window
    navigateToEditMode() {
        window.location.href = '../index.html?edit=true';
    },

    // Check if user came from edit mode
    checkEditModeReturn() {
        const urlParams = new URLSearchParams(window.location.search);
        const fromEdit = urlParams.get('from_edit');
        
        if (fromEdit === 'true') {
            this.showNotification('Returned from edit mode', 'info');
            // Clean up URL
            const url = new URL(window.location);
            url.searchParams.delete('from_edit');
            window.history.replaceState({}, '', url);
        }
    },

    // Activity tracking
    updateActivity() {
        this.state.lastActivity = Date.now();
    },

    logActivity(description) {
        const activity = {
            timestamp: Date.now(),
            description: description,
            user: this.state.currentUser
        };
        
        // Store in localStorage (in production, this would be sent to server)
        const activities = this.getActivities();
        activities.unshift(activity);
        
        // Keep only last 10 activities
        if (activities.length > 10) {
            activities.splice(10);
        }
        
        localStorage.setItem('maxpro_admin_activities', JSON.stringify(activities));
        this.updateActivityList();
    },

    getActivities() {
        try {
            const activities = localStorage.getItem('maxpro_admin_activities');
            return activities ? JSON.parse(activities) : [];
        } catch (error) {
            console.error('Error parsing activities:', error);
            return [];
        }
    },

    updateActivityList() {
        const activityList = document.getElementById('activity-list');
        if (!activityList) return;
        
        const activities = this.getActivities();
        
        if (activities.length === 0) {
            activityList.innerHTML = '<p class="no-activity">No recent activity</p>';
            return;
        }
        
        const activityHTML = activities.map(activity => {
            const date = new Date(activity.timestamp);
            const timeString = date.toLocaleString();
            
            return `
                <div class="activity-item">
                    <div class="activity-time">${timeString}</div>
                    <div class="activity-description">${activity.description}</div>
                </div>
            `;
        }).join('');
        
        activityList.innerHTML = activityHTML;
    },

    // Utility methods
    showNotification(message, type = 'info') {
        // Use UserFeedback system if available
        if (typeof UserFeedback !== 'undefined') {
            UserFeedback.notify(message, type);
        } else if (window.MaxProApp && window.MaxProApp.showNotification) {
            window.MaxProApp.showNotification(message, type);
        } else {
            alert(message); // Fallback
        }
    },

    // Sync authentication with main site
    syncAuthenticationWithMainSite() {
        try {
            const session = this.getSession();
            
            if (session && this.isValidSession(session)) {
                // Create a compatible session for the main site
                const mainSiteSession = {
                    user: session.user,
                    token: this.generateCompatibleToken(session),
                    timestamp: session.timestamp,
                    expires: session.expires
                };
                
                // Store in the format expected by main site AuthManager
                localStorage.setItem('maxpro_auth_session', JSON.stringify(mainSiteSession));
                
                console.log('Authentication synced with main site');
            }
        } catch (error) {
            console.error('Error syncing authentication:', error);
            
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.AUTHENTICATION,
                    message: 'Failed to sync authentication with main site',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
        }
    },

    // Generate compatible token for main site
    generateCompatibleToken(session) {
        // Create a simple JWT-like token compatible with main site
        const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
        const payload = btoa(JSON.stringify({
            sub: session.user,
            iat: Math.floor(session.timestamp / 1000),
            exp: Math.floor(session.expires / 1000)
        }));
        const signature = btoa('admin-dashboard-signature');
        
        return `${header}.${payload}.${signature}`;
    },

    // Enhanced dashboard data loading with integration
    loadDashboardData() {
        try {
            console.log('Loading dashboard data...');
            
            // Load site statistics
            this.loadSiteStatistics();
            
            // Update activity list
            this.updateActivityList();
            
            // Check system status
            this.checkSystemStatus();
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Failed to load dashboard data',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
        }
    },

    // Load site statistics from data
    async loadSiteStatistics() {
        try {
            // Try to load site data to get accurate statistics
            const response = await fetch('../data/site-content.json');
            
            if (response.ok) {
                const siteData = await response.json();
                
                // Update stats in dashboard
                const statsGrid = document.querySelector('.stats-grid');
                if (statsGrid && siteData) {
                    const servicesCount = siteData.services ? siteData.services.length : 0;
                    const portfolioCount = siteData.portfolio ? siteData.portfolio.length : 0;
                    
                    statsGrid.innerHTML = `
                        <div class="stat-item">
                            <span class="stat-number">${servicesCount}</span>
                            <span class="stat-label">Services</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number">${portfolioCount}</span>
                            <span class="stat-label">Portfolio Items</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number">1</span>
                            <span class="stat-label">Pages</span>
                        </div>
                        <div class="stat-item">
                            <span class="stat-number">${siteData.metadata?.version || '1.0.0'}</span>
                            <span class="stat-label">Version</span>
                        </div>
                    `;
                }
            }
        } catch (error) {
            console.error('Error loading site statistics:', error);
            // Keep default stats if loading fails
        }
    },

    // Check system status
    checkSystemStatus() {
        const statusList = document.querySelector('.status-list');
        if (!statusList) return;

        // Check if main site is accessible
        fetch('../index.html', { method: 'HEAD' })
            .then(response => {
                const websiteStatus = response.ok ? 'success' : 'error';
                this.updateStatusIndicator('website', websiteStatus);
            })
            .catch(() => {
                this.updateStatusIndicator('website', 'error');
            });

        // Check if data file is accessible
        fetch('../data/site-content.json', { method: 'HEAD' })
            .then(response => {
                const contentStatus = response.ok ? 'success' : 'error';
                this.updateStatusIndicator('content', contentStatus);
            })
            .catch(() => {
                this.updateStatusIndicator('content', 'error');
            });

        // Check localStorage availability
        try {
            localStorage.setItem('test', 'test');
            localStorage.removeItem('test');
            this.updateStatusIndicator('storage', 'success');
        } catch (error) {
            this.updateStatusIndicator('storage', 'error');
        }
    },

    // Update status indicator
    updateStatusIndicator(type, status) {
        const statusItems = document.querySelectorAll('.status-item');
        
        statusItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            
            if ((type === 'website' && text.includes('website')) ||
                (type === 'content' && text.includes('content')) ||
                (type === 'storage' && text.includes('storage'))) {
                
                const indicator = item.querySelector('.status-indicator');
                if (indicator) {
                    indicator.className = `status-indicator status-${status}`;
                }
            }
        });
    },

    // Enhanced logout with main site sync
    async handleLogout() {
        try {
            // Show confirmation dialog
            let confirmed = true;
            
            if (typeof UserFeedback !== 'undefined') {
                confirmed = await UserFeedback.confirm(
                    'Are you sure you want to logout?',
                    {
                        title: 'Confirm Logout',
                        type: 'question',
                        confirmText: 'Logout',
                        cancelText: 'Cancel'
                    }
                );
            }
            
            if (confirmed) {
                // Clear admin session
                this.clearSession();
                
                // Clear main site session as well
                localStorage.removeItem('maxpro_auth_session');
                
                this.state.isAuthenticated = false;
                this.state.currentUser = null;
                this.showLogin();
                this.logActivity('User logged out');
                
                if (typeof UserFeedback !== 'undefined') {
                    UserFeedback.info('You have been logged out from all sessions');
                }
            }
        } catch (error) {
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Error during logout process',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
        }
    },

    // Public API
    isAuthenticated() {
        return this.state.isAuthenticated;
    },

    getCurrentUser() {
        return this.state.currentUser;
    }
};

// Initialize admin application
AdminApp.init();

// Export for use by other modules
window.AdminApp = AdminApp;