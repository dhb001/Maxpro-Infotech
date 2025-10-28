/**
 * Accessibility Manager Module
 * Handles accessibility features, ARIA attributes, keyboard navigation, and WCAG compliance
 */

const AccessibilityManager = {
    // Configuration
    config: {
        skipLinkTarget: '#main-content',
        focusOutlineColor: '#007bff',
        highContrastMode: false,
        reducedMotion: false,
        fontSize: 'normal', // normal, large, extra-large
        announcements: true
    },

    // State
    state: {
        initialized: false,
        focusVisible: false,
        keyboardNavigation: false,
        screenReaderActive: false,
        currentFocus: null,
        focusHistory: []
    },

    // Initialize accessibility manager
    init() {
        if (this.state.initialized) return;

        console.log('Accessibility Manager - Initializing...');
        
        this.detectScreenReader();
        this.setupKeyboardNavigation();
        this.addSkipLinks();
        this.enhanceARIA();
        this.setupFocusManagement();
        this.addAccessibilityControls();
        this.setupAnnouncements();
        this.checkUserPreferences();
        this.validateAccessibility();
        
        this.state.initialized = true;
        console.log('Accessibility Manager - Ready');
    },

    // Detect if screen reader is active
    detectScreenReader() {
        // Check for common screen reader indicators
        const indicators = [
            'speechSynthesis' in window,
            navigator.userAgent.includes('NVDA'),
            navigator.userAgent.includes('JAWS'),
            navigator.userAgent.includes('VoiceOver'),
            window.navigator.userAgent.includes('Talkback')
        ];
        
        this.state.screenReaderActive = indicators.some(indicator => indicator);
        
        if (this.state.screenReaderActive) {
            document.body.classList.add('screen-reader-active');
        }
    },

    // Setup keyboard navigation
    setupKeyboardNavigation() {
        // Track keyboard usage
        document.addEventListener('keydown', (e) => {
            this.state.keyboardNavigation = true;
            document.body.classList.add('keyboard-navigation');
            
            this.handleKeyboardNavigation(e);
        });
        
        // Track mouse usage
        document.addEventListener('mousedown', () => {
            this.state.keyboardNavigation = false;
            document.body.classList.remove('keyboard-navigation');
        });
        
        // Handle focus visibility
        document.addEventListener('focusin', (e) => {
            this.state.currentFocus = e.target;
            this.state.focusHistory.push(e.target);
            
            if (this.state.keyboardNavigation) {
                this.state.focusVisible = true;
                e.target.classList.add('focus-visible');
            }
        });
        
        document.addEventListener('focusout', (e) => {
            e.target.classList.remove('focus-visible');
        });
    },

    // Handle keyboard navigation events
    handleKeyboardNavigation(e) {
        switch (e.key) {
            case 'Tab':
                this.handleTabNavigation(e);
                break;
            case 'Escape':
                this.handleEscapeKey(e);
                break;
            case 'Enter':
            case ' ':
                this.handleActivation(e);
                break;
            case 'ArrowUp':
            case 'ArrowDown':
            case 'ArrowLeft':
            case 'ArrowRight':
                this.handleArrowNavigation(e);
                break;
            case 'Home':
            case 'End':
                this.handleHomeEndNavigation(e);
                break;
        }
    },

    // Handle tab navigation
    handleTabNavigation(e) {
        const focusableElements = this.getFocusableElements();
        const currentIndex = focusableElements.indexOf(e.target);
        
        // Trap focus in modals or dialogs
        const modal = e.target.closest('[role="dialog"], .modal');
        if (modal) {
            const modalFocusable = this.getFocusableElements(modal);
            const modalIndex = modalFocusable.indexOf(e.target);
            
            if (e.shiftKey && modalIndex === 0) {
                e.preventDefault();
                modalFocusable[modalFocusable.length - 1].focus();
            } else if (!e.shiftKey && modalIndex === modalFocusable.length - 1) {
                e.preventDefault();
                modalFocusable[0].focus();
            }
        }
    },

    // Handle escape key
    handleEscapeKey(e) {
        // Close modals, dropdowns, etc.
        const modal = document.querySelector('.modal.show, [role="dialog"][aria-hidden="false"]');
        if (modal) {
            this.closeModal(modal);
            return;
        }
        
        const dropdown = document.querySelector('.dropdown.show, [aria-expanded="true"]');
        if (dropdown) {
            this.closeDropdown(dropdown);
            return;
        }
        
        // Exit edit mode if active
        if (window.MaxProApp && window.MaxProApp.state.editMode) {
            window.MaxProApp.disableEditMode();
        }
    },

    // Handle enter/space activation
    handleActivation(e) {
        const target = e.target;
        
        // Handle custom interactive elements
        if (target.hasAttribute('role') && 
            ['button', 'link', 'menuitem', 'tab'].includes(target.getAttribute('role'))) {
            
            if (e.key === 'Enter' || (e.key === ' ' && target.getAttribute('role') === 'button')) {
                e.preventDefault();
                target.click();
            }
        }
    },

    // Handle arrow key navigation
    handleArrowNavigation(e) {
        const target = e.target;
        const parent = target.parentElement;
        
        // Handle menu navigation
        if (target.getAttribute('role') === 'menuitem' || parent.getAttribute('role') === 'menu') {
            e.preventDefault();
            this.navigateMenu(e);
        }
        
        // Handle tab navigation
        if (target.getAttribute('role') === 'tab' || parent.getAttribute('role') === 'tablist') {
            e.preventDefault();
            this.navigateTabs(e);
        }
        
        // Handle grid navigation
        if (target.closest('[role="grid"]')) {
            e.preventDefault();
            this.navigateGrid(e);
        }
    },

    // Handle home/end navigation
    handleHomeEndNavigation(e) {
        const target = e.target;
        
        if (target.getAttribute('role') === 'menuitem' || 
            target.getAttribute('role') === 'tab' ||
            target.closest('[role="grid"]')) {
            
            e.preventDefault();
            
            const container = target.closest('[role="menu"], [role="tablist"], [role="grid"]');
            const focusableItems = this.getFocusableElements(container);
            
            if (e.key === 'Home') {
                focusableItems[0].focus();
            } else if (e.key === 'End') {
                focusableItems[focusableItems.length - 1].focus();
            }
        }
    },

    // Navigate menu items
    navigateMenu(e) {
        const menuItems = Array.from(e.target.closest('[role="menu"]').querySelectorAll('[role="menuitem"]'));
        const currentIndex = menuItems.indexOf(e.target);
        let nextIndex;
        
        switch (e.key) {
            case 'ArrowDown':
                nextIndex = (currentIndex + 1) % menuItems.length;
                break;
            case 'ArrowUp':
                nextIndex = (currentIndex - 1 + menuItems.length) % menuItems.length;
                break;
        }
        
        if (nextIndex !== undefined) {
            menuItems[nextIndex].focus();
        }
    },

    // Navigate tabs
    navigateTabs(e) {
        const tabs = Array.from(e.target.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
        const currentIndex = tabs.indexOf(e.target);
        let nextIndex;
        
        switch (e.key) {
            case 'ArrowLeft':
                nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
                break;
            case 'ArrowRight':
                nextIndex = (currentIndex + 1) % tabs.length;
                break;
        }
        
        if (nextIndex !== undefined) {
            tabs[nextIndex].focus();
            tabs[nextIndex].click(); // Activate the tab
        }
    },

    // Navigate grid
    navigateGrid(e) {
        const grid = e.target.closest('[role="grid"]');
        const cells = Array.from(grid.querySelectorAll('[role="gridcell"]'));
        const currentIndex = cells.indexOf(e.target);
        const columns = parseInt(grid.getAttribute('aria-colcount')) || Math.sqrt(cells.length);
        
        let nextIndex;
        
        switch (e.key) {
            case 'ArrowLeft':
                nextIndex = currentIndex - 1;
                break;
            case 'ArrowRight':
                nextIndex = currentIndex + 1;
                break;
            case 'ArrowUp':
                nextIndex = currentIndex - columns;
                break;
            case 'ArrowDown':
                nextIndex = currentIndex + columns;
                break;
        }
        
        if (nextIndex >= 0 && nextIndex < cells.length) {
            cells[nextIndex].focus();
        }
    },

    // Get focusable elements
    getFocusableElements(container = document) {
        const focusableSelectors = [
            'a[href]',
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[tabindex]:not([tabindex="-1"])',
            '[role="button"]:not([aria-disabled="true"])',
            '[role="link"]:not([aria-disabled="true"])',
            '[role="menuitem"]:not([aria-disabled="true"])',
            '[role="tab"]:not([aria-disabled="true"])'
        ].join(', ');
        
        return Array.from(container.querySelectorAll(focusableSelectors))
            .filter(el => this.isVisible(el));
    },

    // Check if element is visible
    isVisible(element) {
        const style = window.getComputedStyle(element);
        return style.display !== 'none' && 
               style.visibility !== 'hidden' && 
               style.opacity !== '0' &&
               element.offsetWidth > 0 && 
               element.offsetHeight > 0;
    },

    // Add skip links
    addSkipLinks() {
        const skipLink = document.createElement('a');
        skipLink.href = this.config.skipLinkTarget;
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Skip to main content';
        skipLink.setAttribute('aria-label', 'Skip to main content');
        
        // Style skip link
        Object.assign(skipLink.style, {
            position: 'absolute',
            top: '-40px',
            left: '6px',
            background: '#000',
            color: '#fff',
            padding: '8px',
            textDecoration: 'none',
            borderRadius: '0 0 4px 4px',
            zIndex: '10000',
            transition: 'top 0.3s'
        });
        
        skipLink.addEventListener('focus', () => {
            skipLink.style.top = '0';
        });
        
        skipLink.addEventListener('blur', () => {
            skipLink.style.top = '-40px';
        });
        
        document.body.insertBefore(skipLink, document.body.firstChild);
        
        // Ensure main content has proper ID
        let mainContent = document.getElementById('main-content');
        if (!mainContent) {
            mainContent = document.querySelector('main, .main, #main');
            if (mainContent) {
                mainContent.id = 'main-content';
            }
        }
    },

    // Enhance ARIA attributes
    enhanceARIA() {
        // Add landmarks
        this.addLandmarks();
        
        // Enhance navigation
        this.enhanceNavigation();
        
        // Enhance forms
        this.enhanceForms();
        
        // Enhance images
        this.enhanceImages();
        
        // Enhance interactive elements
        this.enhanceInteractiveElements();
        
        // Add live regions
        this.addLiveRegions();
    },

    // Add ARIA landmarks
    addLandmarks() {
        // Header
        const header = document.querySelector('header');
        if (header && !header.getAttribute('role')) {
            header.setAttribute('role', 'banner');
        }
        
        // Main content
        const main = document.querySelector('main');
        if (main && !main.getAttribute('role')) {
            main.setAttribute('role', 'main');
        }
        
        // Navigation
        const nav = document.querySelector('nav');
        if (nav && !nav.getAttribute('role')) {
            nav.setAttribute('role', 'navigation');
            nav.setAttribute('aria-label', 'Main navigation');
        }
        
        // Footer
        const footer = document.querySelector('footer');
        if (footer && !footer.getAttribute('role')) {
            footer.setAttribute('role', 'contentinfo');
        }
        
        // Sections
        document.querySelectorAll('section').forEach((section, index) => {
            if (!section.getAttribute('role')) {
                section.setAttribute('role', 'region');
                
                const heading = section.querySelector('h1, h2, h3, h4, h5, h6');
                if (heading) {
                    const headingId = heading.id || `section-heading-${index}`;
                    heading.id = headingId;
                    section.setAttribute('aria-labelledby', headingId);
                }
            }
        });
    },

    // Enhance navigation
    enhanceNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            // Add current page indicator
            if (link.href === window.location.href) {
                link.setAttribute('aria-current', 'page');
            }
        });
        
        // Enhance mobile menu toggle
        const menuToggle = document.querySelector('.nav-toggle');
        const menu = document.querySelector('.nav-menu');
        
        if (menuToggle && menu) {
            menuToggle.setAttribute('role', 'button');
            menuToggle.setAttribute('aria-expanded', 'false');
            menuToggle.setAttribute('aria-controls', menu.id || 'nav-menu');
            menuToggle.setAttribute('aria-label', 'Toggle navigation menu');
            
            if (!menu.id) {
                menu.id = 'nav-menu';
            }
            
            menuToggle.addEventListener('click', () => {
                const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
                menuToggle.setAttribute('aria-expanded', !expanded);
            });
        }
    },

    // Enhance forms
    enhanceForms() {
        document.querySelectorAll('form').forEach(form => {
            // Add form labels and descriptions
            form.querySelectorAll('input, select, textarea').forEach(field => {
                // Ensure labels are properly associated
                const label = form.querySelector(`label[for="${field.id}"]`) || 
                             field.closest('label');
                
                if (!label && field.placeholder) {
                    // Create label from placeholder
                    const newLabel = document.createElement('label');
                    newLabel.textContent = field.placeholder;
                    newLabel.setAttribute('for', field.id || `field-${Date.now()}`);
                    field.id = field.id || newLabel.getAttribute('for');
                    field.parentNode.insertBefore(newLabel, field);
                }
                
                // Add required indicator
                if (field.required) {
                    field.setAttribute('aria-required', 'true');
                }
                
                // Add error handling
                field.addEventListener('invalid', (e) => {
                    this.handleFieldError(e.target);
                });
                
                field.addEventListener('input', (e) => {
                    this.clearFieldError(e.target);
                });
            });
        });
    },

    // Handle field error
    handleFieldError(field) {
        let errorId = field.getAttribute('aria-describedby');
        let errorElement = errorId ? document.getElementById(errorId) : null;
        
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorId = `error-${field.id || Date.now()}`;
            errorElement.id = errorId;
            errorElement.className = 'field-error';
            errorElement.setAttribute('role', 'alert');
            field.setAttribute('aria-describedby', errorId);
            field.parentNode.insertBefore(errorElement, field.nextSibling);
        }
        
        errorElement.textContent = field.validationMessage;
        field.setAttribute('aria-invalid', 'true');
    },

    // Clear field error
    clearFieldError(field) {
        const errorId = field.getAttribute('aria-describedby');
        const errorElement = errorId ? document.getElementById(errorId) : null;
        
        if (errorElement) {
            errorElement.textContent = '';
        }
        
        field.setAttribute('aria-invalid', 'false');
    },

    // Enhance images
    enhanceImages() {
        document.querySelectorAll('img').forEach(img => {
            // Ensure all images have alt text
            if (!img.hasAttribute('alt')) {
                // Try to get alt text from title or surrounding context
                const alt = img.title || 
                           img.closest('figure')?.querySelector('figcaption')?.textContent ||
                           'Image'; // Default alt text
                
                img.setAttribute('alt', alt);
            }
            
            // Mark decorative images
            if (img.alt === '' || img.hasAttribute('data-decorative')) {
                img.setAttribute('role', 'presentation');
                img.setAttribute('aria-hidden', 'true');
            }
        });
    },

    // Enhance interactive elements
    enhanceInteractiveElements() {
        // Enhance buttons
        document.querySelectorAll('.btn, button').forEach(btn => {
            if (!btn.getAttribute('type') && btn.tagName === 'BUTTON') {
                btn.setAttribute('type', 'button');
            }
        });
        
        // Enhance links
        document.querySelectorAll('a').forEach(link => {
            // Add external link indicators
            if (link.hostname && link.hostname !== window.location.hostname) {
                link.setAttribute('rel', 'noopener noreferrer');
                link.setAttribute('aria-label', `${link.textContent} (opens in new window)`);
            }
            
            // Enhance hash links
            if (link.hash) {
                const target = document.querySelector(link.hash);
                if (target) {
                    link.addEventListener('click', (e) => {
                        // Ensure target is focusable for screen readers
                        if (!target.hasAttribute('tabindex')) {
                            target.setAttribute('tabindex', '-1');
                        }
                        
                        setTimeout(() => {
                            target.focus();
                        }, 100);
                    });
                }
            }
        });
    },

    // Add live regions for announcements
    addLiveRegions() {
        // Create polite live region
        const politeRegion = document.createElement('div');
        politeRegion.id = 'aria-live-polite';
        politeRegion.setAttribute('aria-live', 'polite');
        politeRegion.setAttribute('aria-atomic', 'true');
        politeRegion.className = 'sr-only';
        document.body.appendChild(politeRegion);
        
        // Create assertive live region
        const assertiveRegion = document.createElement('div');
        assertiveRegion.id = 'aria-live-assertive';
        assertiveRegion.setAttribute('aria-live', 'assertive');
        assertiveRegion.setAttribute('aria-atomic', 'true');
        assertiveRegion.className = 'sr-only';
        document.body.appendChild(assertiveRegion);
        
        // Create status region
        const statusRegion = document.createElement('div');
        statusRegion.id = 'aria-status';
        statusRegion.setAttribute('role', 'status');
        statusRegion.setAttribute('aria-atomic', 'true');
        statusRegion.className = 'sr-only';
        document.body.appendChild(statusRegion);
    },

    // Setup focus management
    setupFocusManagement() {
        // Handle modal focus trapping
        document.addEventListener('focusin', (e) => {
            const modal = document.querySelector('.modal.show, [role="dialog"][aria-hidden="false"]');
            if (modal && !modal.contains(e.target)) {
                const focusableElements = this.getFocusableElements(modal);
                if (focusableElements.length > 0) {
                    focusableElements[0].focus();
                }
            }
        });
    },

    // Add accessibility controls
    addAccessibilityControls() {
        const controlsContainer = document.createElement('div');
        controlsContainer.className = 'accessibility-controls';
        controlsContainer.setAttribute('role', 'toolbar');
        controlsContainer.setAttribute('aria-label', 'Accessibility controls');
        
        // Font size controls
        const fontSizeControls = this.createFontSizeControls();
        controlsContainer.appendChild(fontSizeControls);
        
        // High contrast toggle
        const contrastToggle = this.createContrastToggle();
        controlsContainer.appendChild(contrastToggle);
        
        // Reduced motion toggle
        const motionToggle = this.createMotionToggle();
        controlsContainer.appendChild(motionToggle);
        
        // Add to page
        document.body.appendChild(controlsContainer);
    },

    // Create font size controls
    createFontSizeControls() {
        const container = document.createElement('div');
        container.className = 'font-size-controls';
        
        const decreaseBtn = document.createElement('button');
        decreaseBtn.textContent = 'A-';
        decreaseBtn.setAttribute('aria-label', 'Decrease font size');
        decreaseBtn.addEventListener('click', () => this.adjustFontSize('decrease'));
        
        const resetBtn = document.createElement('button');
        resetBtn.textContent = 'A';
        resetBtn.setAttribute('aria-label', 'Reset font size');
        resetBtn.addEventListener('click', () => this.adjustFontSize('reset'));
        
        const increaseBtn = document.createElement('button');
        increaseBtn.textContent = 'A+';
        increaseBtn.setAttribute('aria-label', 'Increase font size');
        increaseBtn.addEventListener('click', () => this.adjustFontSize('increase'));
        
        container.appendChild(decreaseBtn);
        container.appendChild(resetBtn);
        container.appendChild(increaseBtn);
        
        return container;
    },

    // Create contrast toggle
    createContrastToggle() {
        const toggle = document.createElement('button');
        toggle.textContent = 'High Contrast';
        toggle.setAttribute('aria-label', 'Toggle high contrast mode');
        toggle.setAttribute('aria-pressed', 'false');
        toggle.addEventListener('click', () => this.toggleHighContrast());
        
        return toggle;
    },

    // Create motion toggle
    createMotionToggle() {
        const toggle = document.createElement('button');
        toggle.textContent = 'Reduce Motion';
        toggle.setAttribute('aria-label', 'Toggle reduced motion');
        toggle.setAttribute('aria-pressed', 'false');
        toggle.addEventListener('click', () => this.toggleReducedMotion());
        
        return toggle;
    },

    // Adjust font size
    adjustFontSize(action) {
        const root = document.documentElement;
        let currentSize = parseFloat(getComputedStyle(root).fontSize);
        
        switch (action) {
            case 'increase':
                currentSize = Math.min(currentSize * 1.1, 24);
                this.config.fontSize = 'large';
                break;
            case 'decrease':
                currentSize = Math.max(currentSize * 0.9, 12);
                this.config.fontSize = 'small';
                break;
            case 'reset':
                currentSize = 16;
                this.config.fontSize = 'normal';
                break;
        }
        
        root.style.fontSize = `${currentSize}px`;
        this.announce(`Font size ${action}d`);
        
        // Save preference
        localStorage.setItem('maxpro_font_size', currentSize);
    },

    // Toggle high contrast
    toggleHighContrast() {
        this.config.highContrastMode = !this.config.highContrastMode;
        document.body.classList.toggle('high-contrast', this.config.highContrastMode);
        
        const toggle = document.querySelector('[aria-label="Toggle high contrast mode"]');
        if (toggle) {
            toggle.setAttribute('aria-pressed', this.config.highContrastMode);
        }
        
        this.announce(`High contrast mode ${this.config.highContrastMode ? 'enabled' : 'disabled'}`);
        
        // Save preference
        localStorage.setItem('maxpro_high_contrast', this.config.highContrastMode);
    },

    // Toggle reduced motion
    toggleReducedMotion() {
        this.config.reducedMotion = !this.config.reducedMotion;
        document.body.classList.toggle('reduced-motion', this.config.reducedMotion);
        
        const toggle = document.querySelector('[aria-label="Toggle reduced motion"]');
        if (toggle) {
            toggle.setAttribute('aria-pressed', this.config.reducedMotion);
        }
        
        this.announce(`Reduced motion ${this.config.reducedMotion ? 'enabled' : 'disabled'}`);
        
        // Save preference
        localStorage.setItem('maxpro_reduced_motion', this.config.reducedMotion);
    },

    // Setup announcements
    setupAnnouncements() {
        // Listen for page changes
        document.addEventListener('maxpro:sectionchange', (event) => {
            this.announce(`Navigated to ${this.getSectionName(event.detail.section)} section`);
        });
        
        // Listen for edit mode changes
        document.addEventListener('maxpro:editmode:enabled', () => {
            this.announce('Edit mode enabled. You can now edit content on this page.');
        });
        
        document.addEventListener('maxpro:editmode:disabled', () => {
            this.announce('Edit mode disabled.');
        });
    },

    // Get section name for announcements
    getSectionName(sectionId) {
        const sectionNames = {
            'home': 'Home',
            'services': 'Services',
            'about': 'About Us',
            'portfolio': 'Portfolio',
            'contact': 'Contact Us'
        };
        
        return sectionNames[sectionId] || sectionId;
    },

    // Check user preferences
    checkUserPreferences() {
        // Check saved font size
        const savedFontSize = localStorage.getItem('maxpro_font_size');
        if (savedFontSize) {
            document.documentElement.style.fontSize = `${savedFontSize}px`;
        }
        
        // Check saved high contrast preference
        const savedHighContrast = localStorage.getItem('maxpro_high_contrast') === 'true';
        if (savedHighContrast) {
            this.toggleHighContrast();
        }
        
        // Check saved reduced motion preference
        const savedReducedMotion = localStorage.getItem('maxpro_reduced_motion') === 'true';
        if (savedReducedMotion) {
            this.toggleReducedMotion();
        }
        
        // Check system preferences
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.config.reducedMotion = true;
            document.body.classList.add('reduced-motion');
        }
        
        if (window.matchMedia('(prefers-contrast: high)').matches) {
            this.config.highContrastMode = true;
            document.body.classList.add('high-contrast');
        }
    },

    // Announce message to screen readers
    announce(message, priority = 'polite') {
        if (!this.config.announcements) return;
        
        const regionId = priority === 'assertive' ? 'aria-live-assertive' : 'aria-live-polite';
        const region = document.getElementById(regionId);
        
        if (region) {
            region.textContent = message;
            
            // Clear after announcement
            setTimeout(() => {
                region.textContent = '';
            }, 1000);
        }
    },

    // Close modal
    closeModal(modal) {
        modal.classList.remove('show');
        modal.setAttribute('aria-hidden', 'true');
        
        // Return focus to trigger element
        const trigger = document.querySelector(`[aria-controls="${modal.id}"]`);
        if (trigger) {
            trigger.focus();
        }
    },

    // Close dropdown
    closeDropdown(dropdown) {
        dropdown.classList.remove('show');
        
        const trigger = dropdown.querySelector('[aria-expanded="true"]');
        if (trigger) {
            trigger.setAttribute('aria-expanded', 'false');
            trigger.focus();
        }
    },

    // Validate accessibility
    validateAccessibility() {
        const issues = [];
        
        // Check for missing alt text
        const imagesWithoutAlt = document.querySelectorAll('img:not([alt])');
        if (imagesWithoutAlt.length > 0) {
            issues.push(`${imagesWithoutAlt.length} images missing alt text`);
        }
        
        // Check for missing form labels
        const inputsWithoutLabels = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
        const unlabeledInputs = Array.from(inputsWithoutLabels).filter(input => {
            return !document.querySelector(`label[for="${input.id}"]`) && !input.closest('label');
        });
        
        if (unlabeledInputs.length > 0) {
            issues.push(`${unlabeledInputs.length} form inputs missing labels`);
        }
        
        // Check color contrast (basic check)
        const lowContrastElements = this.checkColorContrast();
        if (lowContrastElements.length > 0) {
            issues.push(`${lowContrastElements.length} elements may have low color contrast`);
        }
        
        // Check heading hierarchy
        const headingIssues = this.checkHeadingHierarchy();
        if (headingIssues.length > 0) {
            issues.push(...headingIssues);
        }
        
        if (issues.length > 0) {
            console.warn('Accessibility issues found:', issues);
        }
        
        return {
            isAccessible: issues.length === 0,
            issues: issues,
            score: Math.max(0, 100 - (issues.length * 5))
        };
    },

    // Basic color contrast check
    checkColorContrast() {
        const lowContrastElements = [];
        
        // This is a simplified check - in production, you'd use a proper contrast checking library
        document.querySelectorAll('*').forEach(element => {
            const style = window.getComputedStyle(element);
            const color = style.color;
            const backgroundColor = style.backgroundColor;
            
            // Skip elements without text or transparent backgrounds
            if (!element.textContent.trim() || backgroundColor === 'rgba(0, 0, 0, 0)') {
                return;
            }
            
            // Basic check for very light text on light backgrounds
            if (color.includes('rgb(255') && backgroundColor.includes('rgb(255')) {
                lowContrastElements.push(element);
            }
        });
        
        return lowContrastElements;
    },

    // Check heading hierarchy
    checkHeadingHierarchy() {
        const issues = [];
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        let previousLevel = 0;
        
        headings.forEach(heading => {
            const currentLevel = parseInt(heading.tagName.charAt(1));
            
            if (currentLevel > previousLevel + 1) {
                issues.push(`Heading level skipped: ${heading.tagName} after H${previousLevel}`);
            }
            
            previousLevel = currentLevel;
        });
        
        return issues;
    },

    // Get accessibility metrics
    getAccessibilityMetrics() {
        return {
            focusableElements: this.getFocusableElements().length,
            imagesWithAlt: document.querySelectorAll('img[alt]').length,
            totalImages: document.querySelectorAll('img').length,
            formsWithLabels: document.querySelectorAll('form').length,
            headingStructure: Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, h6')).map(h => h.tagName),
            ariaLandmarks: document.querySelectorAll('[role="banner"], [role="main"], [role="navigation"], [role="contentinfo"]').length,
            keyboardNavigation: this.state.keyboardNavigation,
            screenReaderActive: this.state.screenReaderActive
        };
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AccessibilityManager.init());
} else {
    AccessibilityManager.init();
}

// Export for use by other modules
window.AccessibilityManager = AccessibilityManager;