/**
 * Navigation Module for MaxPro InfoTech Website
 * Handles mobile menu, navigation interactions, and responsive behavior
 */

const Navigation = {
    // Module state
    state: {
        isMenuOpen: false,
        isMobile: false,
        activeSection: 'home'
    },

    // DOM elements
    elements: {
        header: null,
        navToggle: null,
        navMenu: null,
        navLinks: null
    },

    // Initialize navigation module
    init() {
        this.cacheElements();
        this.bindEvents();
        this.updateMobileState();
        
        console.log('Navigation module initialized');
    },

    // Cache DOM elements
    cacheElements() {
        this.elements.header = document.querySelector('.header');
        this.elements.navToggle = document.querySelector('.nav-toggle');
        this.elements.navMenu = document.querySelector('.nav-menu');
        this.elements.navLinks = document.querySelectorAll('.nav-link');
    },

    // Bind event listeners
    bindEvents() {
        // Mobile menu toggle
        if (this.elements.navToggle) {
            this.elements.navToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleMobileMenu();
            });
        }

        // Navigation link clicks
        this.elements.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                this.handleNavLinkClick(e, link);
            });
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (this.state.isMenuOpen && !this.elements.header.contains(e.target)) {
                this.closeMobileMenu();
            }
        });

        // Handle escape key to close mobile menu
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.state.isMenuOpen) {
                this.closeMobileMenu();
            }
        });

        // Listen for device change events
        document.addEventListener('maxpro:devicechange', (e) => {
            this.handleDeviceChange(e.detail.isMobile);
        });

        // Listen for section change events
        document.addEventListener('maxpro:sectionchange', (e) => {
            this.updateActiveNavLink(e.detail.section);
        });

        // Window resize handler
        window.addEventListener('resize', this.debounce(() => {
            this.updateMobileState();
        }, 250));
    },

    // Handle navigation link clicks
    handleNavLinkClick(e, link) {
        const href = link.getAttribute('href');
        
        // Handle anchor links
        if (href && href.startsWith('#')) {
            const targetId = href.substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                
                // Close mobile menu if open
                if (this.state.isMenuOpen) {
                    this.closeMobileMenu();
                }
                
                // Smooth scroll to target
                this.scrollToSection(targetElement);
                
                // Update active state
                this.updateActiveNavLink(targetId);
            }
        }
    },

    // Scroll to a specific section
    scrollToSection(targetElement) {
        const headerHeight = this.elements.header ? this.elements.header.offsetHeight : 0;
        const targetPosition = targetElement.offsetTop - headerHeight;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    },

    // Toggle mobile menu
    toggleMobileMenu() {
        if (this.state.isMenuOpen) {
            this.closeMobileMenu();
        } else {
            this.openMobileMenu();
        }
    },

    // Open mobile menu
    openMobileMenu() {
        this.state.isMenuOpen = true;
        
        if (this.elements.navToggle) {
            this.elements.navToggle.classList.add('active');
            this.elements.navToggle.setAttribute('aria-expanded', 'true');
        }
        
        if (this.elements.navMenu) {
            this.elements.navMenu.classList.add('active');
        }
        
        // Prevent body scroll when menu is open
        document.body.style.overflow = 'hidden';
        
        // Focus management for accessibility
        const firstNavLink = this.elements.navMenu?.querySelector('.nav-link');
        if (firstNavLink) {
            firstNavLink.focus();
        }
        
        // Dispatch event
        document.dispatchEvent(new CustomEvent('navigation:menuopen'));
    },

    // Close mobile menu
    closeMobileMenu() {
        this.state.isMenuOpen = false;
        
        if (this.elements.navToggle) {
            this.elements.navToggle.classList.remove('active');
            this.elements.navToggle.setAttribute('aria-expanded', 'false');
        }
        
        if (this.elements.navMenu) {
            this.elements.navMenu.classList.remove('active');
        }
        
        // Restore body scroll
        document.body.style.overflow = '';
        
        // Return focus to toggle button
        if (this.elements.navToggle) {
            this.elements.navToggle.focus();
        }
        
        // Dispatch event
        document.dispatchEvent(new CustomEvent('navigation:menuclose'));
    },

    // Update active navigation link
    updateActiveNavLink(sectionId) {
        this.state.activeSection = sectionId;
        
        // Remove active class from all links
        this.elements.navLinks.forEach(link => {
            link.classList.remove('active');
            link.setAttribute('aria-current', 'false');
        });
        
        // Add active class to current section link
        const activeLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
            activeLink.setAttribute('aria-current', 'page');
        }
    },

    // Update mobile state
    updateMobileState() {
        const wasMobile = this.state.isMobile;
        this.state.isMobile = window.innerWidth <= 991;
        
        // If switching from mobile to desktop, close mobile menu
        if (wasMobile && !this.state.isMobile && this.state.isMenuOpen) {
            this.closeMobileMenu();
        }
        
        // Update ARIA attributes
        if (this.elements.navToggle) {
            if (this.state.isMobile) {
                this.elements.navToggle.setAttribute('aria-label', 'Toggle navigation menu');
                this.elements.navToggle.setAttribute('aria-expanded', this.state.isMenuOpen ? 'true' : 'false');
            } else {
                this.elements.navToggle.removeAttribute('aria-expanded');
            }
        }
    },

    // Handle device change
    handleDeviceChange(isMobile) {
        this.state.isMobile = isMobile;
        
        if (!isMobile && this.state.isMenuOpen) {
            this.closeMobileMenu();
        }
    },

    // Add sticky header behavior
    initStickyHeader() {
        let lastScrollY = window.scrollY;
        
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            
            if (this.elements.header) {
                // Add/remove scrolled class
                this.elements.header.classList.toggle('scrolled', currentScrollY > 50);
                
                // Hide/show header on scroll (optional)
                if (currentScrollY > lastScrollY && currentScrollY > 100) {
                    // Scrolling down
                    this.elements.header.classList.add('header-hidden');
                } else {
                    // Scrolling up
                    this.elements.header.classList.remove('header-hidden');
                }
            }
            
            lastScrollY = currentScrollY;
        };
        
        window.addEventListener('scroll', this.throttle(handleScroll, 16));
    },

    // Utility function: debounce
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

    // Utility function: throttle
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

    // Public API methods
    getCurrentSection() {
        return this.state.activeSection;
    },

    isMenuOpen() {
        return this.state.isMenuOpen;
    },

    navigateToSection(sectionId) {
        const targetElement = document.getElementById(sectionId);
        if (targetElement) {
            this.scrollToSection(targetElement);
            this.updateActiveNavLink(sectionId);
        }
    },

    // Accessibility enhancements
    enhanceAccessibility() {
        // Add ARIA labels and roles
        if (this.elements.navMenu) {
            this.elements.navMenu.setAttribute('role', 'navigation');
            this.elements.navMenu.setAttribute('aria-label', 'Main navigation');
        }
        
        // Add keyboard navigation support
        this.elements.navLinks.forEach((link, index) => {
            link.addEventListener('keydown', (e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                    e.preventDefault();
                    const nextLink = this.elements.navLinks[index + 1] || this.elements.navLinks[0];
                    nextLink.focus();
                } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prevLink = this.elements.navLinks[index - 1] || this.elements.navLinks[this.elements.navLinks.length - 1];
                    prevLink.focus();
                }
            });
        });
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => Navigation.init());
} else {
    Navigation.init();
}

// Export for use by other modules
window.Navigation = Navigation;