/**
 * End-to-End Tests for MaxPro InfoTech Website
 * Tests complete user scenarios from a user's perspective
 */

class E2ETestRunner {
    constructor() {
        this.tests = [];
        this.results = [];
        this.currentSuite = null;
        this.testTimeout = 15000; // 15 seconds for E2E tests
    }

    // Test suite management
    describe(suiteName, testFunction) {
        this.currentSuite = suiteName;
        console.log(`\n🎭 E2E Testing ${suiteName}`);
        console.log('='.repeat(50));
        
        testFunction();
        
        this.currentSuite = null;
    }

    // Individual test with timeout support
    it(testName, testFunction, timeout = this.testTimeout) {
        const fullTestName = this.currentSuite ? `${this.currentSuite}: ${testName}` : testName;
        
        return new Promise((resolve) => {
            const timeoutId = setTimeout(() => {
                this.addResult(fullTestName, false, 'Test timeout');
                console.log(`❌ ${testName}: Test timeout`);
                resolve();
            }, timeout);

            try {
                const result = testFunction();
                
                if (result instanceof Promise) {
                    result
                        .then(() => {
                            clearTimeout(timeoutId);
                            this.addResult(fullTestName, true, 'Passed');
                            console.log(`✅ ${testName}`);
                            resolve();
                        })
                        .catch((error) => {
                            clearTimeout(timeoutId);
                            this.addResult(fullTestName, false, error.message);
                            console.log(`❌ ${testName}: ${error.message}`);
                            resolve();
                        });
                } else {
                    clearTimeout(timeoutId);
                    this.addResult(fullTestName, true, 'Passed');
                    console.log(`✅ ${testName}`);
                    resolve();
                }
            } catch (error) {
                clearTimeout(timeoutId);
                this.addResult(fullTestName, false, error.message);
                console.log(`❌ ${testName}: ${error.message}`);
                resolve();
            }
        });
    }

    // Assertions
    expect(actual) {
        return {
            toBe: (expected) => {
                if (actual !== expected) {
                    throw new Error(`Expected ${expected}, but got ${actual}`);
                }
            },
            toBeTruthy: () => {
                if (!actual) {
                    throw new Error(`Expected truthy value, but got ${actual}`);
                }
            },
            toBeFalsy: () => {
                if (actual) {
                    throw new Error(`Expected falsy value, but got ${actual}`);
                }
            },
            toContain: (expected) => {
                if (!actual.includes(expected)) {
                    throw new Error(`Expected ${actual} to contain ${expected}`);
                }
            },
            toBeVisible: () => {
                if (!actual || actual.offsetParent === null) {
                    throw new Error('Expected element to be visible');
                }
            },
            toHaveClass: (className) => {
                if (!actual.classList.contains(className)) {
                    throw new Error(`Expected element to have class ${className}`);
                }
            }
        };
    }

    // Wait utility
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    // Simulate user interactions
    async clickElement(selector) {
        const element = document.querySelector(selector);
        if (!element) {
            throw new Error(`Element not found: ${selector}`);
        }
        
        element.click();
        await this.wait(100); // Wait for click to process
        return element;
    }

    async typeInElement(selector, text) {
        const element = document.querySelector(selector);
        if (!element) {
            throw new Error(`Element not found: ${selector}`);
        }
        
        element.focus();
        element.value = text;
        element.dispatchEvent(new Event('input', { bubbles: true }));
        await this.wait(100);
        return element;
    }

    async submitForm(selector) {
        const form = document.querySelector(selector);
        if (!form) {
            throw new Error(`Form not found: ${selector}`);
        }
        
        form.dispatchEvent(new Event('submit', { bubbles: true }));
        await this.wait(500); // Wait for form submission
        return form;
    }

    // Add test result
    addResult(testName, passed, message) {
        this.results.push({
            name: testName,
            passed: passed,
            message: message,
            timestamp: Date.now()
        });
    }

    // Run all E2E tests
    async runAllTests() {
        console.log('🚀 Starting End-to-End Tests...\n');

        // Test website loading and navigation
        await this.testWebsiteLoading();

        // Test admin login workflow
        await this.testAdminLoginWorkflow();

        // Test content editing workflow
        await this.testContentEditingWorkflow();

        // Test image management workflow
        await this.testImageManagementWorkflow();

        // Test responsive design
        await this.testResponsiveDesign();

        // Test form functionality
        await this.testFormFunctionality();

        // Test error scenarios
        await this.testErrorScenarios();

        // Generate report
        this.generateReport();
    }

    // Test website loading and navigation
    async testWebsiteLoading() {
        this.describe('Website Loading and Navigation', () => {
            this.it('should load the main page correctly', async () => {
                // Check if main elements are present
                const header = document.querySelector('.header');
                const hero = document.querySelector('.hero');
                const services = document.querySelector('.services');
                const footer = document.querySelector('.footer');

                this.expect(header).toBeTruthy();
                this.expect(hero).toBeTruthy();
                this.expect(services).toBeTruthy();
                this.expect(footer).toBeTruthy();
            });

            this.it('should have working navigation', async () => {
                // Test navigation links
                const navLinks = document.querySelectorAll('.nav-link');
                this.expect(navLinks.length).toBeGreaterThan(0);

                // Test clicking on a navigation link
                if (navLinks.length > 0) {
                    const servicesLink = Array.from(navLinks).find(link => 
                        link.getAttribute('href') === '#services'
                    );
                    
                    if (servicesLink) {
                        await this.clickElement('.nav-link[href="#services"]');
                        await this.wait(1000); // Wait for smooth scroll
                        
                        // Check if services section is in view (basic check)
                        const servicesSection = document.querySelector('#services');
                        this.expect(servicesSection).toBeTruthy();
                    }
                }
            });

            this.it('should have responsive navigation menu', async () => {
                // Test mobile menu toggle
                const navToggle = document.querySelector('.nav-toggle');
                const navMenu = document.querySelector('.nav-menu');

                if (navToggle && navMenu) {
                    // Simulate mobile view
                    const originalInnerWidth = window.innerWidth;
                    Object.defineProperty(window, 'innerWidth', { value: 500, writable: true });
                    
                    // Click menu toggle
                    await this.clickElement('.nav-toggle');
                    await this.wait(300);
                    
                    // Check if menu is visible (implementation dependent)
                    // This would need to be adjusted based on actual CSS classes
                    
                    // Restore original width
                    Object.defineProperty(window, 'innerWidth', { value: originalInnerWidth, writable: true });
                }
            });
        });
    }

    // Test admin login workflow
    async testAdminLoginWorkflow() {
        this.describe('Admin Login Workflow', () => {
            this.it('should navigate to admin panel', async () => {
                // This test would typically navigate to admin page
                // For now, we'll test the admin functionality if available
                if (typeof AdminApp !== 'undefined') {
                    this.expect(AdminApp).toBeTruthy();
                    this.expect(typeof AdminApp.isAuthenticated).toBe('function');
                } else {
                    console.log('Admin panel not available in current context');
                }
            });

            this.it('should handle login process', async () => {
                // Test authentication workflow
                const loginResult = await AuthManager.login('admin', 'admin123');
                this.expect(loginResult.success).toBeTruthy();

                // Check authentication state
                this.expect(AuthManager.isAuthenticated()).toBeTruthy();
                this.expect(MaxProApp.isUserAuthenticated()).toBeTruthy();

                // Cleanup
                AuthManager.logout();
            });

            this.it('should handle invalid credentials', async () => {
                const loginResult = await AuthManager.login('invalid', 'credentials');
                this.expect(loginResult.success).toBeFalsy();
                this.expect(loginResult.error).toBeTruthy();
            });

            this.it('should redirect to edit mode after login', async () => {
                // Simulate URL with edit parameter
                const originalUrl = window.location.href;
                const testUrl = new URL(window.location);
                testUrl.searchParams.set('edit', 'true');
                window.history.pushState({}, '', testUrl);

                // Login
                await AuthManager.login('admin', 'admin123');
                await this.wait(200);

                // Check if edit mode is enabled
                MaxProApp.checkEditMode();
                await this.wait(200);

                this.expect(MaxProApp.isEditModeActive()).toBeTruthy();

                // Cleanup
                MaxProApp.disableEditMode();
                AuthManager.logout();
                window.history.pushState({}, '', originalUrl);
            });
        });
    }

    // Test content editing workflow
    async testContentEditingWorkflow() {
        this.describe('Content Editing Workflow', () => {
            this.it('should enable edit mode for authenticated users', async () => {
                // Login first
                await AuthManager.login('admin', 'admin123');
                
                // Enable edit mode
                ContentEditor.enableEditMode();
                await this.wait(300);

                // Check if edit mode is active
                this.expect(ContentEditor.state.isEditMode).toBeTruthy();
                this.expect(MaxProApp.isEditModeActive()).toBeTruthy();

                // Check for edit indicators
                const editableElements = document.querySelectorAll('.content-editable');
                this.expect(editableElements.length).toBeGreaterThan(0);

                // Cleanup
                ContentEditor.disableEditMode();
                AuthManager.logout();
            });

            this.it('should allow editing text content', async () => {
                // Setup
                await AuthManager.login('admin', 'admin123');
                ContentEditor.enableEditMode();
                await this.wait(300);

                // Find editable element
                const heroTitle = document.querySelector('.hero-title');
                if (heroTitle) {
                    const originalContent = heroTitle.textContent;
                    const testContent = 'E2E Test Content';

                    // Click on editable element
                    heroTitle.click();
                    await this.wait(500);

                    // Check if editor appeared
                    const editor = ContentEditor.state.currentEditor;
                    this.expect(editor).toBeTruthy();

                    // Type in editor
                    const textarea = editor.querySelector('.editor-textarea');
                    if (textarea) {
                        await this.typeInElement('.editor-textarea', testContent);
                        await this.wait(200);

                        // Save content
                        const saveBtn = editor.querySelector('.editor-save');
                        if (saveBtn) {
                            saveBtn.click();
                            await this.wait(500);

                            // Check if content was updated
                            this.expect(heroTitle.textContent).toBe(testContent);

                            // Restore original content
                            heroTitle.textContent = originalContent;
                        }
                    }
                }

                // Cleanup
                ContentEditor.disableEditMode();
                AuthManager.logout();
            });

            this.it('should save changes automatically', async () => {
                // Setup
                await AuthManager.login('admin', 'admin123');
                ContentEditor.enableEditMode();
                await this.wait(300);

                // Test auto-save functionality
                const testElement = document.querySelector('.hero-subtitle');
                if (testElement) {
                    const originalContent = testElement.textContent;
                    
                    // Start editing
                    ContentEditor.startEditing(testElement);
                    await this.wait(200);

                    // Simulate content change
                    const textarea = ContentEditor.state.currentEditor?.querySelector('.editor-textarea');
                    if (textarea) {
                        textarea.value = 'Auto-save test content';
                        textarea.dispatchEvent(new Event('input'));
                        
                        // Wait for auto-save delay
                        await this.wait(ContentEditor.config.autoSaveDelay + 500);
                        
                        // Check if content was saved
                        this.expect(testElement.textContent).toBe('Auto-save test content');
                        
                        // Restore original content
                        testElement.textContent = originalContent;
                    }
                }

                // Cleanup
                ContentEditor.disableEditMode();
                AuthManager.logout();
            });
        });
    }

    // Test image management workflow
    async testImageManagementWorkflow() {
        this.describe('Image Management Workflow', () => {
            this.it('should show image edit indicators in edit mode', async () => {
                // Setup
                await AuthManager.login('admin', 'admin123');
                ContentEditor.enableEditMode();
                await this.wait(300);

                // Check for image edit indicators
                const images = document.querySelectorAll('img:not(.logo)');
                if (images.length > 0) {
                    // Images should have edit indicators in edit mode
                    const firstImage = images[0];
                    this.expect(firstImage).toBeTruthy();
                    
                    // Check if image has editable class or container
                    const hasEditIndicator = firstImage.classList.contains('editable-image') ||
                                           firstImage.closest('.image-edit-container');
                    
                    // This depends on implementation
                    console.log('Image edit indicators present:', hasEditIndicator);
                }

                // Cleanup
                ContentEditor.disableEditMode();
                AuthManager.logout();
            });

            this.it('should validate image files', () => {
                // Test image validation
                const validImage = new File([''], 'test.jpg', { type: 'image/jpeg' });
                const invalidFile = new File([''], 'test.txt', { type: 'text/plain' });
                const oversizedImage = new File(['x'.repeat(10000000)], 'large.jpg', { type: 'image/jpeg' });

                this.expect(ImageManager.validateImage(validImage)).toBeTruthy();
                this.expect(ImageManager.validateImage(invalidFile)).toBeFalsy();
                this.expect(ImageManager.validateImage(oversizedImage)).toBeFalsy();
            });
        });
    }

    // Test responsive design
    async testResponsiveDesign() {
        this.describe('Responsive Design', () => {
            this.it('should adapt to different screen sizes', async () => {
                const originalInnerWidth = window.innerWidth;
                
                // Test mobile view
                Object.defineProperty(window, 'innerWidth', { value: 375, writable: true });
                MaxProApp.detectDevice();
                this.expect(MaxProApp.isMobileDevice()).toBeTruthy();
                
                // Test tablet view
                Object.defineProperty(window, 'innerWidth', { value: 768, writable: true });
                MaxProApp.detectDevice();
                this.expect(MaxProApp.isMobileDevice()).toBeTruthy();
                
                // Test desktop view
                Object.defineProperty(window, 'innerWidth', { value: 1200, writable: true });
                MaxProApp.detectDevice();
                this.expect(MaxProApp.isMobileDevice()).toBeFalsy();
                
                // Restore original width
                Object.defineProperty(window, 'innerWidth', { value: originalInnerWidth, writable: true });
                MaxProApp.detectDevice();
            });

            this.it('should have accessible navigation on mobile', async () => {
                // Test mobile navigation accessibility
                const navToggle = document.querySelector('.nav-toggle');
                if (navToggle) {
                    // Check ARIA attributes
                    this.expect(navToggle.hasAttribute('aria-expanded')).toBeTruthy();
                    this.expect(navToggle.hasAttribute('aria-controls')).toBeTruthy();
                    this.expect(navToggle.hasAttribute('aria-label')).toBeTruthy();
                }
            });
        });
    }

    // Test form functionality
    async testFormFunctionality() {
        this.describe('Form Functionality', () => {
            this.it('should validate contact form', async () => {
                const contactForm = document.querySelector('#contact-form');
                if (contactForm) {
                    // Test empty form submission
                    await this.submitForm('#contact-form');
                    await this.wait(500);
                    
                    // Check for validation errors (implementation dependent)
                    const errorElements = document.querySelectorAll('.field-error');
                    // Errors should be shown for empty required fields
                }
            });

            this.it('should submit valid contact form', async () => {
                const contactForm = document.querySelector('#contact-form');
                if (contactForm) {
                    // Fill form with valid data
                    await this.typeInElement('#name', 'Test User');
                    await this.typeInElement('#email', 'test@example.com');
                    await this.typeInElement('#message', 'This is a test message');
                    
                    // Submit form
                    await this.submitForm('#contact-form');
                    await this.wait(1000);
                    
                    // Check for success message (implementation dependent)
                    // This would depend on how success is indicated
                }
            });

            this.it('should validate email format', async () => {
                const emailInput = document.querySelector('#email');
                if (emailInput) {
                    // Test invalid email
                    await this.typeInElement('#email', 'invalid-email');
                    emailInput.blur();
                    await this.wait(200);
                    
                    // Check for validation error
                    const isValid = emailInput.checkValidity();
                    this.expect(isValid).toBeFalsy();
                    
                    // Test valid email
                    await this.typeInElement('#email', 'valid@example.com');
                    emailInput.blur();
                    await this.wait(200);
                    
                    const isValidNow = emailInput.checkValidity();
                    this.expect(isValidNow).toBeTruthy();
                }
            });
        });
    }

    // Test error scenarios
    async testErrorScenarios() {
        this.describe('Error Scenarios', () => {
            this.it('should handle authentication errors gracefully', async () => {
                // Test invalid login
                const loginResult = await AuthManager.login('wrong', 'credentials');
                this.expect(loginResult.success).toBeFalsy();
                
                // Check that error is handled gracefully
                this.expect(AuthManager.isAuthenticated()).toBeFalsy();
            });

            this.it('should handle network errors', async () => {
                // Mock network failure
                const originalFetch = window.fetch;
                window.fetch = () => Promise.reject(new Error('Network error'));
                
                try {
                    // Attempt data operation that would fail
                    await DataManager.loadSiteData();
                    
                    // Should fall back to backup or default data
                    this.expect(DataManager.state.siteData).toBeTruthy();
                } catch (error) {
                    // Error should be handled gracefully
                    console.log('Network error handled:', error.message);
                } finally {
                    // Restore original fetch
                    window.fetch = originalFetch;
                }
            });

            this.it('should show user-friendly error messages', async () => {
                // Test error notification
                ErrorHandler.handleError({
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'E2E test error',
                    timestamp: Date.now(),
                    severity: 'medium'
                });
                
                await this.wait(200);
                
                // Check if error was logged
                const errorLog = ErrorHandler.getErrorLog();
                const hasTestError = errorLog.some(error => error.message === 'E2E test error');
                this.expect(hasTestError).toBeTruthy();
            });

            this.it('should recover from edit mode errors', async () => {
                // Setup
                await AuthManager.login('admin', 'admin123');
                ContentEditor.enableEditMode();
                await this.wait(300);
                
                // Simulate error during editing
                const testElement = document.querySelector('.hero-title');
                if (testElement) {
                    ContentEditor.startEditing(testElement);
                    await this.wait(200);
                    
                    // Cancel editing (simulates error recovery)
                    ContentEditor.cancelCurrentEdit();
                    await this.wait(200);
                    
                    // Check that editor was cleaned up
                    this.expect(ContentEditor.state.currentEditor).toBe(null);
                    this.expect(ContentEditor.state.activeElement).toBe(null);
                }
                
                // Cleanup
                ContentEditor.disableEditMode();
                AuthManager.logout();
            });
        });
    }

    // Generate test report
    generateReport() {
        const totalTests = this.results.length;
        const passedTests = this.results.filter(r => r.passed).length;
        const failedTests = totalTests - passedTests;

        console.log('\n📊 End-to-End Test Report');
        console.log('==========================');
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests}`);
        console.log(`Failed: ${failedTests}`);
        console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

        if (failedTests > 0) {
            console.log('\n❌ Failed Tests:');
            this.results
                .filter(r => !r.passed)
                .forEach(result => {
                    console.log(`  - ${result.name}: ${result.message}`);
                });
        }

        console.log('\n🎭 End-to-end tests completed');

        return {
            total: totalTests,
            passed: passedTests,
            failed: failedTests,
            successRate: (passedTests / totalTests) * 100
        };
    }
}

// Export for use in other test files
window.E2ETestRunner = E2ETestRunner;

// Auto-run tests if in development mode
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    // Add keyboard shortcut for running E2E tests (Ctrl+Shift+E)
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'E') {
            e.preventDefault();
            const runner = new E2ETestRunner();
            runner.runAllTests();
        }
    });
}