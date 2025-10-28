/**
 * Main JavaScript file for MaxPro InfoTech Website
 * Handles initialization and coordination of all modules
 */

// Main application object
const MaxProApp = {
    // Configuration
    config: {
        apiEndpoint: '/api',
        version: '1.0.0',
        debug: false
    },

    // Application state
    state: {
        isLoaded: false,
        currentSection: 'home',
        isMobile: false,
        isAuthenticated: false,
        editMode: false
    },

    // Initialize the application
    init() {
        console.log('MaxPro InfoTech Website - Initializing...');
        
        // Check if DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.onDOMReady());
        } else {
            this.onDOMReady();
        }
    },

    // DOM ready handler
    onDOMReady() {
        try {
            this.detectDevice();
            this.checkEditMode();
            this.initializeModules();
            this.bindEvents();
            this.loadContent();
            this.state.isLoaded = true;
            
            console.log('MaxPro InfoTech Website - Ready');
            
            // Show welcome message if in edit mode
            if (this.state.editMode && typeof UserFeedback !== 'undefined') {
                UserFeedback.success('Website loaded successfully in edit mode!');
            }
            
            // Dispatch custom event for other modules
            document.dispatchEvent(new CustomEvent('maxpro:ready', {
                detail: { app: this }
            }));
            
        } catch (error) {
            console.error('Error during application initialization:', error);
            
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Application initialization failed',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'high'
                });
            }
        }
    },

    // Detect device type and capabilities
    detectDevice() {
        this.state.isMobile = window.innerWidth <= 768;
        
        // Add device class to body
        document.body.classList.toggle('mobile', this.state.isMobile);
        document.body.classList.toggle('desktop', !this.state.isMobile);
        
        // Detect touch capability
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            document.body.classList.add('touch-device');
        }
    },

    // Check for edit mode from URL parameters
    checkEditMode() {
        const urlParams = new URLSearchParams(window.location.search);
        const editParam = urlParams.get('edit');
        
        if (editParam === 'true') {
            // Check authentication before enabling edit mode
            this.checkEditModeAuthentication();
        }
    },

    // Check authentication for edit mode
    checkEditModeAuthentication() {
        // Check if user is authenticated via AuthManager
        if (typeof AuthManager !== 'undefined' && AuthManager.isAuthenticated()) {
            this.state.isAuthenticated = true;
            this.enableEditMode();
        } else {
            // Try to authenticate from stored session
            const session = this.getStoredSession();
            if (session && this.isValidSession(session)) {
                // Set authentication state and sync with AuthManager
                this.state.isAuthenticated = true;
                if (typeof AuthManager !== 'undefined') {
                    AuthManager.state.isAuthenticated = true;
                    AuthManager.state.currentUser = session.user;
                    AuthManager.state.token = session.token;
                }
                this.enableEditMode();
            } else {
                // Redirect to admin login
                this.redirectToAdminLogin();
            }
        }
    },

    // Get stored session (similar to AuthManager)
    getStoredSession() {
        try {
            const sessionData = localStorage.getItem('maxpro_auth_session') || 
                               localStorage.getItem('maxpro_admin_session');
            return sessionData ? JSON.parse(sessionData) : null;
        } catch (error) {
            console.error('Error retrieving session:', error);
            return null;
        }
    },

    // Check if session is valid
    isValidSession(session) {
        return session && session.expires > Date.now();
    },

    // Enable edit mode
    enableEditMode() {
        this.state.editMode = true;
        this.state.isAuthenticated = true;
        
        // Add edit mode class to body
        document.body.classList.add('edit-mode');
        
        // Show edit mode indicators
        this.showEditModeIndicators();
        
        // Initialize edit mode toolbar
        this.initEditModeToolbar();
        
        // Dispatch edit mode enabled event
        document.dispatchEvent(new CustomEvent('maxpro:editmode:enabled'));
        
        console.log('Edit mode enabled');
    },

    // Disable edit mode
    async disableEditMode() {
        // Ask for confirmation if there are unsaved changes
        if (this.hasUnsavedChanges()) {
            let confirmed = false;
            
            if (typeof UserFeedback !== 'undefined') {
                confirmed = await UserFeedback.confirm(
                    'You have unsaved changes. Are you sure you want to exit edit mode?',
                    {
                        title: 'Unsaved Changes',
                        type: 'warning',
                        confirmText: 'Exit Anyway',
                        cancelText: 'Stay in Edit Mode',
                        destructive: true
                    }
                );
            } else {
                confirmed = confirm('You have unsaved changes. Are you sure you want to exit edit mode?');
            }
            
            if (!confirmed) {
                return;
            }
        }
        
        this.state.editMode = false;
        
        // Remove edit mode class from body
        document.body.classList.remove('edit-mode');
        
        // Hide edit mode indicators
        this.hideEditModeIndicators();
        
        // Remove edit mode toolbar
        this.removeEditModeToolbar();
        
        // Update URL to remove edit parameter
        const url = new URL(window.location);
        url.searchParams.delete('edit');
        window.history.replaceState({}, '', url);
        
        // Dispatch edit mode disabled event
        document.dispatchEvent(new CustomEvent('maxpro:editmode:disabled'));
        
        // Show exit notification
        if (typeof UserFeedback !== 'undefined') {
            UserFeedback.info('Edit mode disabled');
        } else {
            this.showNotification('Edit mode disabled', 'info');
        }
        
        console.log('Edit mode disabled');
    },

    // Check if there are unsaved changes (placeholder)
    hasUnsavedChanges() {
        // This will be implemented when ContentEditor is integrated
        return false;
    },

    // Show visual indicators for editable content
    showEditModeIndicators() {
        // Add edit indicators to editable elements
        const editableElements = document.querySelectorAll(
            'h1, h2, h3, p, .hero-title, .hero-subtitle, .section-title, .section-subtitle, .about-description'
        );
        
        editableElements.forEach(element => {
            if (!element.classList.contains('edit-indicator-added')) {
                element.classList.add('editable-content');
                element.classList.add('edit-indicator-added');
                
                // Add edit icon
                const editIcon = document.createElement('span');
                editIcon.className = 'edit-icon';
                editIcon.innerHTML = '✏️';
                editIcon.title = 'Click to edit';
                element.appendChild(editIcon);
            }
        });

        // Add edit indicators to images
        const editableImages = document.querySelectorAll('img:not(.logo):not(.edit-icon)');
        editableImages.forEach(image => {
            if (!image.classList.contains('edit-indicator-added')) {
                image.classList.add('editable-image');
                image.classList.add('edit-indicator-added');
                
                // Create image edit overlay
                const overlay = document.createElement('div');
                overlay.className = 'image-edit-overlay';
                overlay.innerHTML = '<span class="image-edit-icon">📷</span><span class="image-edit-text">Click to replace</span>';
                
                // Wrap image with container if not already wrapped
                if (!image.parentElement.classList.contains('image-edit-container')) {
                    const container = document.createElement('div');
                    container.className = 'image-edit-container';
                    image.parentNode.insertBefore(container, image);
                    container.appendChild(image);
                    container.appendChild(overlay);
                }
            }
        });
    },

    // Hide edit mode indicators
    hideEditModeIndicators() {
        // Remove edit indicators from text elements
        document.querySelectorAll('.editable-content').forEach(element => {
            element.classList.remove('editable-content', 'edit-indicator-added');
            const editIcon = element.querySelector('.edit-icon');
            if (editIcon) {
                editIcon.remove();
            }
        });

        // Remove edit indicators from images
        document.querySelectorAll('.editable-image').forEach(image => {
            image.classList.remove('editable-image', 'edit-indicator-added');
        });

        // Remove image edit containers
        document.querySelectorAll('.image-edit-container').forEach(container => {
            const image = container.querySelector('img');
            const overlay = container.querySelector('.image-edit-overlay');
            if (image && overlay) {
                container.parentNode.insertBefore(image, container);
                container.remove();
            }
        });
    },

    // Initialize edit mode toolbar
    initEditModeToolbar() {
        // Create toolbar if it doesn't exist
        if (!document.getElementById('edit-mode-toolbar')) {
            const toolbar = document.createElement('div');
            toolbar.id = 'edit-mode-toolbar';
            toolbar.className = 'edit-mode-toolbar';
            toolbar.innerHTML = `
                <div class="toolbar-content">
                    <div class="toolbar-section">
                        <span class="toolbar-title">Edit Mode</span>
                        <span class="toolbar-status">Active</span>
                    </div>
                    <div class="toolbar-section">
                        <button class="toolbar-btn" id="save-changes-btn" title="Save Changes (Ctrl+S)">
                            💾 Save
                        </button>
                        <button class="toolbar-btn" id="admin-dashboard-btn" title="Admin Dashboard (Ctrl+D)">
                            🏠 Dashboard
                        </button>
                        <button class="toolbar-btn" id="exit-edit-btn" title="Exit Edit Mode (Esc)">
                            ❌ Exit
                        </button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(toolbar);
            
            // Bind toolbar events
            this.bindEditModeToolbarEvents();
            
            // Show welcome message
            this.showNotification('Edit mode enabled! Click on content to edit or use keyboard shortcuts.', 'info');
        }
    },

    // Remove edit mode toolbar
    removeEditModeToolbar() {
        const toolbar = document.getElementById('edit-mode-toolbar');
        if (toolbar) {
            toolbar.remove();
        }
    },

    // Bind edit mode toolbar events
    bindEditModeToolbarEvents() {
        const saveBtn = document.getElementById('save-changes-btn');
        const dashboardBtn = document.getElementById('admin-dashboard-btn');
        const exitBtn = document.getElementById('exit-edit-btn');
        
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveChanges());
        }
        
        if (dashboardBtn) {
            dashboardBtn.addEventListener('click', () => this.goToAdminDashboard());
        }
        
        if (exitBtn) {
            exitBtn.addEventListener('click', () => this.disableEditMode());
        }
    },

    // Save changes (placeholder for now)
    saveChanges() {
        // This will be implemented when ContentEditor is integrated
        this.showNotification('Changes saved successfully!', 'success');
    },

    // Navigate to admin dashboard
    goToAdminDashboard() {
        // Check if we came from admin dashboard
        const referrer = document.referrer;
        if (referrer && referrer.includes('admin/index.html')) {
            // Go back to admin dashboard in same window with return indicator
            window.location.href = 'admin/index.html?from_edit=true';
        } else {
            // Open admin dashboard in new tab
            window.open('admin/index.html', '_blank');
        }
    },

    // Redirect to admin login
    redirectToAdminLogin() {
        const currentUrl = encodeURIComponent(window.location.href);
        window.location.href = `admin/index.html?redirect=${currentUrl}`;
    },

    // Initialize all modules
    initializeModules() {
        try {
            // Initialize error handler first
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.init();
            }
            
            // Initialize user feedback system
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.init();
            }
            
            // Initialize authentication manager
            if (typeof AuthManager !== 'undefined') {
                AuthManager.init();
                // Bind authentication events
                this.bindAuthenticationEvents();
            }
            
            // Initialize data manager
            if (typeof DataManager !== 'undefined') {
                DataManager.init();
                // Bind data events
                this.bindDataEvents();
            }
            
            // Initialize navigation if module exists
            if (typeof Navigation !== 'undefined') {
                Navigation.init();
            }
            
            // Initialize content loader if module exists
            if (typeof ContentLoader !== 'undefined') {
                ContentLoader.init();
                // Load initial content from data manager
                this.loadInitialContent();
            }
            
            // Initialize content editor if module exists and in edit mode
            if (typeof ContentEditor !== 'undefined') {
                ContentEditor.init();
                // Bind content editor events
                this.bindContentEditorEvents();
            }
            
            // Initialize image manager if module exists
            if (typeof ImageManager !== 'undefined') {
                ImageManager.init();
                // Bind image manager events
                this.bindImageManagerEvents();
            }
            
            // Initialize smooth scrolling
            this.initSmoothScrolling();
            
            // Initialize form handling
            this.initForms();
            
            // Initialize animations
            this.initAnimations();
            
        } catch (error) {
            console.error('Error initializing modules:', error);
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Failed to initialize application modules',
                    stack: error.stack,
                    timestamp: Date.now()
                });
            }
        }
    },

    // Bind global event listeners
    bindEvents() {
        // Window resize handler
        window.addEventListener('resize', this.debounce(() => {
            const wasMobile = this.state.isMobile;
            this.detectDevice();
            
            // Trigger resize event if device type changed
            if (wasMobile !== this.state.isMobile) {
                document.dispatchEvent(new CustomEvent('maxpro:devicechange', {
                    detail: { isMobile: this.state.isMobile }
                }));
            }
        }, 250));

        // Scroll handler for header effects
        window.addEventListener('scroll', this.throttle(() => {
            this.handleScroll();
        }, 16)); // ~60fps

        // Handle visibility change
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('Page hidden');
            } else {
                console.log('Page visible');
            }
        });

        // Keyboard shortcuts for edit mode
        document.addEventListener('keydown', (e) => {
            if (this.state.editMode) {
                // Ctrl/Cmd + S to save
                if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                    e.preventDefault();
                    this.saveChanges();
                }
                
                // Escape to exit edit mode
                if (e.key === 'Escape') {
                    this.disableEditMode();
                }
                
                // Ctrl/Cmd + D to go to dashboard
                if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                    e.preventDefault();
                    this.goToAdminDashboard();
                }
            }
        });
    },

    // Handle scroll events
    handleScroll() {
        const scrollY = window.scrollY;
        const header = document.querySelector('.header');
        
        if (header) {
            // Add scrolled class when scrolled down
            header.classList.toggle('scrolled', scrollY > 50);
        }
        
        // Update current section
        this.updateCurrentSection();
    },

    // Update current section based on scroll position
    updateCurrentSection() {
        const sections = document.querySelectorAll('section[id]');
        const scrollPos = window.scrollY + 100; // Offset for header
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');
            
            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                if (this.state.currentSection !== sectionId) {
                    this.state.currentSection = sectionId;
                    
                    // Update navigation active state
                    document.querySelectorAll('.nav-link').forEach(link => {
                        link.classList.remove('active');
                    });
                    
                    const activeLink = document.querySelector(`[href="#${sectionId}"]`);
                    if (activeLink) {
                        activeLink.classList.add('active');
                    }
                    
                    // Dispatch section change event
                    document.dispatchEvent(new CustomEvent('maxpro:sectionchange', {
                        detail: { section: sectionId }
                    }));
                }
            }
        });
    },

    // Initialize smooth scrolling for anchor links
    initSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(link => {
            link.addEventListener('click', (e) => {
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    e.preventDefault();
                    
                    const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    },

    // Initialize form handling
    initForms() {
        const contactForm = document.getElementById('contact-form');
        
        if (contactForm) {
            contactForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleContactForm(contactForm);
            });
        }
    },

    // Handle contact form submission
    handleContactForm(form) {
        try {
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Basic validation
            if (!data.name || !data.email || !data.message) {
                if (typeof UserFeedback !== 'undefined') {
                    UserFeedback.error('Please fill in all required fields.');
                } else {
                    this.showNotification('Please fill in all required fields.', 'error');
                }
                return;
            }
            
            if (!this.isValidEmail(data.email)) {
                if (typeof UserFeedback !== 'undefined') {
                    UserFeedback.error('Please enter a valid email address.');
                } else {
                    this.showNotification('Please enter a valid email address.', 'error');
                }
                return;
            }
            
            // Show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.setButtonLoading(submitBtn, true, 'Sending...');
            } else {
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Sending...';
                submitBtn.disabled = true;
            }
            
            // Simulate form submission (replace with actual API call)
            setTimeout(() => {
                try {
                    if (typeof UserFeedback !== 'undefined') {
                        UserFeedback.success('Thank you! Your message has been sent successfully.');
                        UserFeedback.setButtonLoading(submitBtn, false);
                    } else {
                        this.showNotification('Thank you! Your message has been sent successfully.', 'success');
                        submitBtn.textContent = 'Send Message';
                        submitBtn.disabled = false;
                    }
                    
                    form.reset();
                    
                } catch (error) {
                    if (typeof ErrorHandler !== 'undefined') {
                        ErrorHandler.handleError({
                            type: ErrorHandler.errorTypes.SYSTEM,
                            message: 'Error processing form submission response',
                            stack: error.stack,
                            timestamp: Date.now()
                        });
                    }
                    
                    if (typeof UserFeedback !== 'undefined') {
                        UserFeedback.setButtonLoading(submitBtn, false);
                    }
                }
            }, 2000);
            
        } catch (error) {
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.VALIDATION,
                    message: 'Contact form submission failed',
                    context: { formData: Object.fromEntries(new FormData(form)) },
                    stack: error.stack,
                    timestamp: Date.now()
                });
            }
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.error('Failed to send message. Please try again.');
            }
        }
    },

    // Initialize animations and intersection observer
    initAnimations() {
        // Intersection Observer for fade-in animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);
        
        // Observe elements with animation classes
        document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right').forEach(el => {
            observer.observe(el);
        });
    },

    // Load initial content
    loadContent() {
        // This will be expanded when ContentLoader module is implemented
        console.log('Loading initial content...');
    },

    // Utility functions
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    throttle(func, limit) {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    },

    // Show notification to user
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Add styles
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '5px',
            color: 'white',
            fontWeight: '500',
            zIndex: '10000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });
        
        // Set background color based on type
        const colors = {
            success: '#28a745',
            error: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // Add to DOM
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    },

    // Bind authentication events for integration
    bindAuthenticationEvents() {
        // Listen for authentication state changes
        document.addEventListener('auth:login', (e) => {
            this.state.isAuthenticated = true;
            console.log('User authenticated:', e.detail.user);
            
            // Enable edit mode if requested
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('edit') === 'true') {
                this.enableEditMode();
            }
        });

        document.addEventListener('auth:logout', () => {
            this.state.isAuthenticated = false;
            
            // Disable edit mode if active
            if (this.state.editMode) {
                this.disableEditMode();
            }
            
            console.log('User logged out');
        });

        document.addEventListener('auth:error', (e) => {
            console.error('Authentication error:', e.detail.message);
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.error(e.detail.message);
            }
        });
    },

    // Bind data manager events for integration
    bindDataEvents() {
        // Listen for data loaded event
        document.addEventListener('data:loaded', (e) => {
            console.log('Site data loaded');
            this.populateContentFromData(e.detail.data);
        });

        // Listen for data saved event
        document.addEventListener('data:saved', (e) => {
            console.log('Site data saved');
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.success('Changes saved successfully!');
            }
        });

        // Listen for data error event
        document.addEventListener('data:error', (e) => {
            console.error('Data error:', e.detail.error);
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.error('Failed to save changes: ' + e.detail.error);
            }
        });

        // Listen for content update events
        document.addEventListener('data:updated', (e) => {
            console.log('Content updated:', e.detail.path);
            this.updateUIFromData(e.detail.path, e.detail.value);
        });
    },

    // Bind content editor events for integration
    bindContentEditorEvents() {
        // Listen for edit mode enabled/disabled
        document.addEventListener('contenteditor:enabled', () => {
            console.log('Content editor enabled');
            this.state.editMode = true;
        });

        document.addEventListener('contenteditor:disabled', () => {
            console.log('Content editor disabled');
            this.state.editMode = false;
        });

        // Listen for content save events
        document.addEventListener('contenteditor:save', (e) => {
            console.log('Content editor save:', e.detail);
            
            // Update data manager with the new content
            if (typeof DataManager !== 'undefined') {
                DataManager.updateContent(e.detail.path, e.detail.content);
                DataManager.saveSiteData();
            }
        });
    },

    // Bind image manager events for integration
    bindImageManagerEvents() {
        // Listen for image replacement events
        document.addEventListener('imagemanager:replaced', (e) => {
            console.log('Image replaced:', e.detail);
            
            // Update data manager with new image path
            if (typeof DataManager !== 'undefined' && e.detail.dataPath) {
                DataManager.updateContent(e.detail.dataPath, e.detail.newSrc);
                DataManager.saveSiteData();
            }
        });

        document.addEventListener('imagemanager:error', (e) => {
            console.error('Image manager error:', e.detail.error);
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.error('Image operation failed: ' + e.detail.error);
            }
        });
    },

    // Load initial content from data manager
    loadInitialContent() {
        if (typeof DataManager !== 'undefined' && DataManager.state.siteData) {
            this.populateContentFromData(DataManager.state.siteData);
        }
    },

    // Populate UI content from data
    populateContentFromData(data) {
        try {
            // Update hero section
            if (data.hero) {
                const heroTitle = document.querySelector('.hero-title');
                const heroSubtitle = document.querySelector('.hero-subtitle');
                
                if (heroTitle && data.hero.headline) {
                    heroTitle.textContent = data.hero.headline;
                }
                
                if (heroSubtitle && data.hero.subtext) {
                    heroSubtitle.textContent = data.hero.subtext;
                }
            }

            // Update about section
            if (data.about) {
                const aboutTitle = document.querySelector('#about .section-title');
                const aboutDescription = document.querySelector('.about-description');
                
                if (aboutTitle && data.about.title) {
                    aboutTitle.textContent = data.about.title;
                }
                
                if (aboutDescription && data.about.description) {
                    aboutDescription.textContent = data.about.description;
                }

                // Update stats
                if (data.about.stats) {
                    this.populateStats(data.about.stats);
                }
            }

            // Update services
            if (data.services) {
                this.populateServices(data.services);
            }

            // Update portfolio
            if (data.portfolio) {
                this.populatePortfolio(data.portfolio);
            }

            // Update contact info
            if (data.contact) {
                this.populateContactInfo(data.contact);
            }

            // Update footer
            if (data.footer) {
                this.populateFooter(data.footer);
            }

            console.log('Content populated from data');
        } catch (error) {
            console.error('Error populating content from data:', error);
            
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.CONTENT_LOAD,
                    message: 'Failed to populate content from data',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'medium'
                });
            }
        }
    },

    // Populate services section
    populateServices(services) {
        const servicesGrid = document.querySelector('.services-grid');
        if (!servicesGrid) return;

        servicesGrid.innerHTML = services.map(service => `
            <div class="service-card" role="listitem">
                <div class="service-icon">
                    <img src="${service.icon}" alt="${service.title} icon" loading="lazy">
                </div>
                <h3 class="service-title">${service.title}</h3>
                <p class="service-description">${service.description}</p>
                <ul class="service-features" role="list">
                    ${service.features.map(feature => `<li>${feature}</li>`).join('')}
                </ul>
            </div>
        `).join('');
    },

    // Populate portfolio section
    populatePortfolio(portfolio) {
        const portfolioGrid = document.querySelector('.portfolio-grid');
        if (!portfolioGrid) return;

        portfolioGrid.innerHTML = portfolio.map(item => `
            <div class="portfolio-item" role="listitem">
                <div class="portfolio-image">
                    <img src="${item.image}" alt="${item.title}" loading="lazy">
                    <div class="portfolio-overlay">
                        <h4 class="portfolio-title">${item.title}</h4>
                        <p class="portfolio-description">${item.description}</p>
                        <div class="portfolio-tech">
                            ${item.technologies.map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                        </div>
                    </div>
                </div>
            </div>
        `).join('');
    },

    // Populate stats section
    populateStats(stats) {
        const statsContainer = document.querySelector('.about-stats');
        if (!statsContainer) return;

        statsContainer.innerHTML = stats.map(stat => `
            <div class="stat-item" role="listitem">
                <span class="stat-number">${stat.value}</span>
                <span class="stat-label">${stat.label}</span>
            </div>
        `).join('');
    },

    // Populate contact info
    populateContactInfo(contact) {
        const contactInfo = document.querySelector('.contact-info');
        if (!contactInfo) return;

        contactInfo.innerHTML = `
            <div class="contact-item">
                <h4>Address</h4>
                <p>${contact.address.street}<br>
                   ${contact.address.city}, ${contact.address.state} ${contact.address.zip}</p>
            </div>
            <div class="contact-item">
                <h4>Phone</h4>
                <p><a href="tel:${contact.phone}">${contact.phone}</a></p>
            </div>
            <div class="contact-item">
                <h4>Email</h4>
                <p><a href="mailto:${contact.email}">${contact.email}</a></p>
            </div>
            <div class="contact-item">
                <h4>Business Hours</h4>
                <p>Weekdays: ${contact.hours.weekdays}<br>
                   Weekend: ${contact.hours.weekend}</p>
            </div>
        `;
    },

    // Populate footer
    populateFooter(footer) {
        // Update footer description
        const footerDescription = document.querySelector('.footer-description');
        if (footerDescription && footer.description) {
            footerDescription.textContent = footer.description;
        }

        // Update copyright
        const copyright = document.querySelector('.copyright');
        if (copyright && footer.copyright) {
            copyright.textContent = footer.copyright;
        }

        // Update social links
        const socialLinks = document.querySelector('.social-links');
        if (socialLinks && footer.socialLinks) {
            socialLinks.innerHTML = footer.socialLinks.map(link => `
                <a href="${link.url}" target="_blank" rel="noopener noreferrer" aria-label="${link.platform}">
                    <i class="${link.icon}" aria-hidden="true"></i>
                </a>
            `).join('');
        }

        // Update footer contact
        const footerContact = document.querySelector('.footer-contact');
        if (footerContact) {
            footerContact.innerHTML = `
                <p><strong>Phone:</strong> <a href="tel:${this.state.siteData?.contact?.phone || '+1-234-567-8900'}">${this.state.siteData?.contact?.phone || '+1-234-567-8900'}</a></p>
                <p><strong>Email:</strong> <a href="mailto:${this.state.siteData?.contact?.email || 'info@maxproinfotech.com'}">${this.state.siteData?.contact?.email || 'info@maxproinfotech.com'}</a></p>
            `;
        }
    },

    // Update UI when data changes
    updateUIFromData(path, value) {
        try {
            // Map data paths to UI elements
            const pathMappings = {
                'hero.headline': '.hero-title',
                'hero.subtext': '.hero-subtitle',
                'about.title': '#about .section-title',
                'about.description': '.about-description'
            };

            const selector = pathMappings[path];
            if (selector) {
                const element = document.querySelector(selector);
                if (element) {
                    element.textContent = value;
                }
            }
        } catch (error) {
            console.error('Error updating UI from data:', error);
        }
    },

    // Save changes method for toolbar
    async saveChanges() {
        try {
            if (typeof DataManager !== 'undefined') {
                const success = await DataManager.saveSiteData();
                
                if (success) {
                    if (typeof UserFeedback !== 'undefined') {
                        UserFeedback.success('All changes saved successfully!');
                    } else {
                        this.showNotification('All changes saved successfully!', 'success');
                    }
                } else {
                    if (typeof UserFeedback !== 'undefined') {
                        UserFeedback.error('Failed to save changes. Please try again.');
                    } else {
                        this.showNotification('Failed to save changes. Please try again.', 'error');
                    }
                }
            } else {
                console.warn('DataManager not available for saving');
                this.showNotification('Save functionality not available', 'warning');
            }
        } catch (error) {
            console.error('Error saving changes:', error);
            
            if (typeof ErrorHandler !== 'undefined') {
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.CONTENT_SAVE,
                    message: 'Failed to save changes from main app',
                    stack: error.stack,
                    timestamp: Date.now(),
                    severity: 'high'
                });
            }
            
            if (typeof UserFeedback !== 'undefined') {
                UserFeedback.error('Failed to save changes due to system error');
            }
        }
    },

    // Check if there are unsaved changes
    hasUnsavedChanges() {
        // Check with ContentEditor if it has unsaved changes
        if (typeof ContentEditor !== 'undefined' && ContentEditor.state) {
            return ContentEditor.state.hasUnsavedChanges;
        }
        
        // Check with DataManager for pending changes
        if (typeof DataManager !== 'undefined' && DataManager.state) {
            return DataManager.state.pendingChanges.size > 0;
        }
        
        return false;
    },

    // Public API methods
    getCurrentSection() {
        return this.state.currentSection;
    },

    isMobileDevice() {
        return this.state.isMobile;
    },

    isAppReady() {
        return this.state.isLoaded;
    },

    isEditModeActive() {
        return this.state.editMode;
    },

    isUserAuthenticated() {
        return this.state.isAuthenticated;
    }
};

// Initialize the application
MaxProApp.init();

// Export for use by other modules
window.MaxProApp = MaxProApp;