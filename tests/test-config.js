/**
 * Test Configuration for MaxPro InfoTech Website
 * Centralized configuration for all test suites
 */

const TestConfig = {
    // Global test settings
    global: {
        timeout: 10000, // Default timeout for tests
        retries: 2, // Number of retries for flaky tests
        parallel: false, // Run tests in parallel (not implemented yet)
        verbose: true, // Verbose logging
        bail: false // Stop on first failure
    },

    // Unit test configuration
    unit: {
        timeout: 5000,
        coverage: {
            enabled: true,
            threshold: 80 // Minimum coverage percentage
        },
        mocks: {
            localStorage: true,
            fetch: true,
            DOM: true
        }
    },

    // Integration test configuration
    integration: {
        timeout: 10000,
        setup: {
            clearStorage: true,
            resetModules: true,
            mockNetwork: false
        },
        teardown: {
            cleanup: true,
            restoreState: true
        }
    },

    // E2E test configuration
    e2e: {
        timeout: 15000,
        viewport: {
            width: 1200,
            height: 800
        },
        devices: [
            { name: 'desktop', width: 1200, height: 800 },
            { name: 'tablet', width: 768, height: 1024 },
            { name: 'mobile', width: 375, height: 667 }
        ],
        interactions: {
            clickDelay: 100,
            typeDelay: 50,
            waitAfterAction: 200
        }
    },

    // Test data
    testData: {
        validUser: {
            username: 'admin',
            password: 'admin123'
        },
        invalidUser: {
            username: 'invalid',
            password: 'wrong'
        },
        testContent: {
            headline: 'Test Headline',
            subtitle: 'Test Subtitle',
            description: 'This is test content for automated testing'
        },
        testImages: {
            valid: {
                name: 'test.jpg',
                type: 'image/jpeg',
                size: 1024 * 100 // 100KB
            },
            invalid: {
                name: 'test.txt',
                type: 'text/plain',
                size: 1024
            },
            oversized: {
                name: 'large.jpg',
                type: 'image/jpeg',
                size: 1024 * 1024 * 10 // 10MB
            }
        }
    },

    // Environment detection
    environment: {
        isDevelopment: () => {
            return window.location.hostname === 'localhost' || 
                   window.location.hostname === '127.0.0.1' ||
                   window.location.hostname === '';
        },
        isProduction: () => {
            return !TestConfig.environment.isDevelopment();
        },
        isMobile: () => {
            return window.innerWidth <= 768;
        },
        isTablet: () => {
            return window.innerWidth > 768 && window.innerWidth <= 1024;
        },
        isDesktop: () => {
            return window.innerWidth > 1024;
        }
    },

    // Test utilities
    utils: {
        // Generate random test data
        generateRandomString: (length = 10) => {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
            let result = '';
            for (let i = 0; i < length; i++) {
                result += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return result;
        },

        // Generate random email
        generateRandomEmail: () => {
            const username = TestConfig.utils.generateRandomString(8);
            const domain = TestConfig.utils.generateRandomString(6);
            return `${username}@${domain}.com`;
        },

        // Create mock file
        createMockFile: (name, type, size) => {
            const content = 'x'.repeat(size);
            return new File([content], name, { type });
        },

        // Wait utility
        wait: (ms) => {
            return new Promise(resolve => setTimeout(resolve, ms));
        },

        // Retry utility
        retry: async (fn, retries = TestConfig.global.retries) => {
            for (let i = 0; i <= retries; i++) {
                try {
                    return await fn();
                } catch (error) {
                    if (i === retries) throw error;
                    await TestConfig.utils.wait(1000 * (i + 1)); // Exponential backoff
                }
            }
        },

        // Clean up test artifacts
        cleanup: () => {
            // Clear test data from localStorage
            const keysToRemove = [];
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith('test_')) {
                    keysToRemove.push(key);
                }
            }
            keysToRemove.forEach(key => localStorage.removeItem(key));

            // Remove test elements from DOM
            const testElements = document.querySelectorAll('[data-test]');
            testElements.forEach(element => element.remove());

            // Reset any modified global state
            if (window.TestState) {
                window.TestState = {};
            }
        }
    },

    // Assertion helpers
    assertions: {
        // Check if element is visible
        isVisible: (element) => {
            if (!element) return false;
            const style = window.getComputedStyle(element);
            return style.display !== 'none' && 
                   style.visibility !== 'hidden' && 
                   style.opacity !== '0' &&
                   element.offsetParent !== null;
        },

        // Check if element has class
        hasClass: (element, className) => {
            return element && element.classList.contains(className);
        },

        // Check if element has attribute
        hasAttribute: (element, attribute) => {
            return element && element.hasAttribute(attribute);
        },

        // Check if element has text content
        hasTextContent: (element, text) => {
            return element && element.textContent.includes(text);
        },

        // Check if form is valid
        isFormValid: (form) => {
            return form && form.checkValidity();
        },

        // Check if URL matches pattern
        urlMatches: (pattern) => {
            return new RegExp(pattern).test(window.location.href);
        }
    },

    // Mock configurations
    mocks: {
        localStorage: {
            storage: {},
            getItem: function(key) {
                return this.storage[key] || null;
            },
            setItem: function(key, value) {
                this.storage[key] = value.toString();
            },
            removeItem: function(key) {
                delete this.storage[key];
            },
            clear: function() {
                this.storage = {};
            },
            key: function(index) {
                const keys = Object.keys(this.storage);
                return keys[index] || null;
            },
            get length() {
                return Object.keys(this.storage).length;
            }
        },

        fetch: {
            responses: new Map(),
            
            // Mock fetch implementation
            mockFetch: function(url, options) {
                const response = this.responses.get(url);
                if (response) {
                    return Promise.resolve({
                        ok: response.ok !== false,
                        status: response.status || 200,
                        json: () => Promise.resolve(response.data),
                        text: () => Promise.resolve(JSON.stringify(response.data))
                    });
                }
                return Promise.reject(new Error(`No mock response for ${url}`));
            },

            // Set mock response
            setResponse: function(url, data, options = {}) {
                this.responses.set(url, {
                    data,
                    ok: options.ok !== false,
                    status: options.status || 200
                });
            },

            // Clear all mock responses
            clear: function() {
                this.responses.clear();
            }
        }
    },

    // Performance benchmarks
    performance: {
        thresholds: {
            pageLoad: 3000, // 3 seconds
            apiResponse: 1000, // 1 second
            userInteraction: 100, // 100ms
            animation: 16 // 60fps
        },

        // Measure performance
        measure: (name, fn) => {
            const start = performance.now();
            const result = fn();
            const end = performance.now();
            const duration = end - start;
            
            console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
            
            return {
                result,
                duration,
                name
            };
        },

        // Measure async performance
        measureAsync: async (name, fn) => {
            const start = performance.now();
            const result = await fn();
            const end = performance.now();
            const duration = end - start;
            
            console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
            
            return {
                result,
                duration,
                name
            };
        }
    },

    // Accessibility testing helpers
    accessibility: {
        // Check for ARIA labels
        hasAriaLabel: (element) => {
            return element && (
                element.hasAttribute('aria-label') ||
                element.hasAttribute('aria-labelledby') ||
                element.hasAttribute('aria-describedby')
            );
        },

        // Check for keyboard accessibility
        isKeyboardAccessible: (element) => {
            return element && (
                element.tabIndex >= 0 ||
                ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName) ||
                element.hasAttribute('role')
            );
        },

        // Check color contrast (simplified)
        hasGoodContrast: (element) => {
            const style = window.getComputedStyle(element);
            const color = style.color;
            const backgroundColor = style.backgroundColor;
            
            // This is a simplified check - real implementation would calculate contrast ratio
            return color !== backgroundColor;
        }
    }
};

// Export configuration
window.TestConfig = TestConfig;

// Initialize test environment if in development
if (TestConfig.environment.isDevelopment()) {
    console.log('🧪 Test environment initialized');
    
    // Set up global test state
    window.TestState = {};
    
    // Add test utilities to global scope for easy access
    window.testUtils = TestConfig.utils;
    window.testAssert = TestConfig.assertions;
}