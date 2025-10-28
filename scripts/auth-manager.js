/**
 * Authentication Manager Module
 * Handles user authentication and session management
 */

const AuthManager = {
    // Configuration
    config: {
        sessionKey: 'maxpro_auth_session',
        tokenExpiry: 24 * 60 * 60 * 1000, // 24 hours
        apiEndpoint: '/api/auth'
    },

    // State
    state: {
        isAuthenticated: false,
        currentUser: null,
        token: null
    },

    // Initialize authentication manager
    init() {
        this.checkExistingSession();
        this.bindEvents();
        console.log('AuthManager initialized');
    },

    // Check for existing valid session
    checkExistingSession() {
        const session = this.getStoredSession();
        
        if (session && this.isValidSession(session)) {
            this.state.isAuthenticated = true;
            this.state.currentUser = session.user;
            this.state.token = session.token;
            
            // Dispatch authentication event
            document.dispatchEvent(new CustomEvent('auth:login', {
                detail: { user: session.user }
            }));
        }
    },

    // Bind authentication events
    bindEvents() {
        // Listen for logout events
        document.addEventListener('auth:logout', () => {
            this.logout();
        });

        // Auto-logout on session expiry
        setInterval(() => {
            if (this.state.isAuthenticated && !this.isValidSession(this.getStoredSession())) {
                this.logout();
            }
        }, 60000); // Check every minute
    },

    // Login with credentials
    async login(username, password) {
        try {
            // Show loading feedback
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.loading('Authenticating...', { id: 'auth-login' });
            }
            
            // In a real application, this would make an API call
            const response = await this.authenticateUser(username, password);
            
            // Hide loading feedback
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.hideLoading('auth-login');
            }
            
            if (response.success) {
                const session = {
                    user: response.user,
                    token: response.token,
                    timestamp: Date.now(),
                    expires: Date.now() + this.config.tokenExpiry
                };
                
                this.storeSession(session);
                this.state.isAuthenticated = true;
                this.state.currentUser = response.user;
                this.state.token = response.token;
                
                // Show success feedback
                if (typeof UserFeedback !== 'undefined') {
                    UserFeedback.success('Login successful!');
                }
                
                // Dispatch login event
                document.dispatchEvent(new CustomEvent('auth:login', {
                    detail: { user: response.user }
                }));
                
                return { success: true, user: response.user };
            } else {
                // Dispatch error event for error handler
                document.dispatchEvent(new CustomEvent('auth:error', {
                    detail: { message: response.error }
                }));
                
                return { success: false, error: response.error };
            }
        } catch (error) {
            console.error('Login error:', error);
            
            // Hide loading feedback
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.hideLoading('auth-login');
            }
            
            // Handle error through error handler
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.AUTHENTICATION,
                    message: 'Login failed due to system error',
                    stack: error.stack,
                    context: { username },
                    timestamp: Date.now(),
                    recoverable: true
                });
            }
            
            // Dispatch error event
            document.dispatchEvent(new CustomEvent('auth:error', {
                detail: { message: 'Login failed due to system error' }
            }));
            
            return { success: false, error: 'Login failed' };
        }
    },

    // Logout user
    logout() {
        this.clearSession();
        this.state.isAuthenticated = false;
        this.state.currentUser = null;
        this.state.token = null;
        
        // Dispatch logout event
        document.dispatchEvent(new CustomEvent('auth:logout'));
    },

    // Simulate user authentication (replace with real API call)
    async authenticateUser(username, password) {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Simple authentication for demo
        if (username === 'admin' && password === 'admin123') {
            return {
                success: true,
                user: {
                    id: 'admin',
                    username: 'admin',
                    role: 'administrator'
                },
                token: this.generateToken()
            };
        } else {
            return {
                success: false,
                error: 'Invalid credentials'
            };
        }
    },

    // Generate JWT-like token (simplified for demo)
    generateToken() {
        const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
        const payload = btoa(JSON.stringify({
            sub: 'admin',
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor((Date.now() + this.config.tokenExpiry) / 1000)
        }));
        const signature = btoa('demo-signature');
        
        return `${header}.${payload}.${signature}`;
    },

    // Store session in localStorage
    storeSession(session) {
        try {
            localStorage.setItem(this.config.sessionKey, JSON.stringify(session));
        } catch (error) {
            console.error('Error storing session:', error);
            
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Failed to store authentication session',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'high'
                });
            }
        }
    },

    // Get stored session
    getStoredSession() {
        try {
            const sessionData = localStorage.getItem(this.config.sessionKey);
            return sessionData ? JSON.parse(sessionData) : null;
        } catch (error) {
            console.error('Error retrieving session:', error);
            
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Failed to retrieve authentication session',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
            
            return null;
        }
    },

    // Check if session is valid
    isValidSession(session) {
        return session && session.expires > Date.now();
    },

    // Clear session
    clearSession() {
        localStorage.removeItem(this.config.sessionKey);
    },

    // Get current authentication status
    isAuthenticated() {
        return this.state.isAuthenticated;
    },

    // Get current user
    getCurrentUser() {
        return this.state.currentUser;
    },

    // Get current token
    getToken() {
        return this.state.token;
    },

    // Validate token
    validateToken(token) {
        if (!token) return false;
        
        try {
            const parts = token.split('.');
            if (parts.length !== 3) return false;
            
            const payload = JSON.parse(atob(parts[1]));
            return payload.exp > Math.floor(Date.now() / 1000);
        } catch (error) {
            return false;
        }
    },

    // Refresh token if needed
    async refreshToken() {
        const session = this.getStoredSession();
        
        if (session && this.isValidSession(session)) {
            // Extend session
            session.expires = Date.now() + this.config.tokenExpiry;
            this.storeSession(session);
            return true;
        }
        
        return false;
    }
};

// Export for use by other modules
window.AuthManager = AuthManager;