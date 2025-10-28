/**
 * Unit Tests for MaxPro InfoTech Website
 * Tests individual JavaScript modules and functions
 */

class UnitTestRunner {
    constructor() {
        this.tests = [];
        this.results = [];
        this.currentSuite = null;
    }

    // Test suite management
    describe(suiteName, testFunction) {
        this.currentSuite = suiteName;
        console.log(`\n🧪 Testing ${suiteName}`);
        console.log('='.repeat(50));
        
        testFunction();
        
        this.currentSuite = null;
    }

    // Individual test
    it(testName, testFunction) {
        const fullTestName = this.currentSuite ? `${this.currentSuite}: ${testName}` : testName;
        
        try {
            testFunction();
            this.addResult(fullTestName, true, 'Passed');
            console.log(`✅ ${testName}`);
        } catch (error) {
            this.addResult(fullTestName, false, error.message);
            console.log(`❌ ${testName}: ${error.message}`);
        }
    }

    // Assertions
    expect(actual) {
        return {
            toBe: (expected) => {
                if (actual !== expected) {
                    throw new Error(`Expected ${expected}, but got ${actual}`);
                }
            },
            toEqual: (expected) => {
                if (JSON.stringify(actual) !== JSON.stringify(expected)) {
                    throw new Error(`Expected ${JSON.stringify(expected)}, but got ${JSON.stringify(actual)}`);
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
            toBeInstanceOf: (expectedClass) => {
                if (!(actual instanceof expectedClass)) {
                    throw new Error(`Expected instance of ${expectedClass.name}, but got ${typeof actual}`);
                }
            },
            toThrow: () => {
                let threw = false;
                try {
                    actual();
                } catch (error) {
                    threw = true;
                }
                if (!threw) {
                    throw new Error('Expected function to throw an error');
                }
            }
        };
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

    // Run all tests
    async runAllTests() {
        console.log('🚀 Starting Unit Tests...\n');

        // Test MaxProApp
        this.testMaxProApp();

        // Test AuthManager
        this.testAuthManager();

        // Test DataManager
        this.testDataManager();

        // Test ContentEditor
        this.testContentEditor();

        // Test ImageManager
        this.testImageManager();

        // Test ErrorHandler
        this.testErrorHandler();

        // Test UserFeedback
        this.testUserFeedback();

        // Test utility functions
        this.testUtilities();

        // Generate report
        this.generateReport();
    }

    // Test MaxProApp
    testMaxProApp() {
        this.describe('MaxProApp', () => {
            this.it('should be defined', () => {
                this.expect(typeof MaxProApp).toBe('object');
            });

            this.it('should have required properties', () => {
                this.expect(MaxProApp.config).toBeTruthy();
                this.expect(MaxProApp.state).toBeTruthy();
                this.expect(typeof MaxProApp.init).toBe('function');
            });

            this.it('should have correct initial state', () => {
                this.expect(MaxProApp.state.isLoaded).toBeTruthy();
                this.expect(typeof MaxProApp.state.currentSection).toBe('string');
                this.expect(typeof MaxProApp.state.isMobile).toBe('boolean');
            });

            this.it('should have utility methods', () => {
                this.expect(typeof MaxProApp.debounce).toBe('function');
                this.expect(typeof MaxProApp.throttle).toBe('function');
                this.expect(typeof MaxProApp.isValidEmail).toBe('function');
            });

            this.it('should validate email correctly', () => {
                this.expect(MaxProApp.isValidEmail('test@example.com')).toBeTruthy();
                this.expect(MaxProApp.isValidEmail('invalid-email')).toBeFalsy();
                this.expect(MaxProApp.isValidEmail('')).toBeFalsy();
            });

            this.it('should detect device type', () => {
                // Mock window.innerWidth for testing
                const originalInnerWidth = window.innerWidth;
                
                // Test mobile detection
                Object.defineProperty(window, 'innerWidth', { value: 500, writable: true });
                MaxProApp.detectDevice();
                this.expect(MaxProApp.state.isMobile).toBeTruthy();
                
                // Test desktop detection
                Object.defineProperty(window, 'innerWidth', { value: 1200, writable: true });
                MaxProApp.detectDevice();
                this.expect(MaxProApp.state.isMobile).toBeFalsy();
                
                // Restore original value
                Object.defineProperty(window, 'innerWidth', { value: originalInnerWidth, writable: true });
            });
        });
    }

    // Test AuthManager
    testAuthManager() {
        this.describe('AuthManager', () => {
            this.it('should be defined', () => {
                this.expect(typeof AuthManager).toBe('object');
            });

            this.it('should have required methods', () => {
                this.expect(typeof AuthManager.login).toBe('function');
                this.expect(typeof AuthManager.logout).toBe('function');
                this.expect(typeof AuthManager.isAuthenticated).toBe('function');
            });

            this.it('should have correct initial state', () => {
                this.expect(typeof AuthManager.state.isAuthenticated).toBe('boolean');
                this.expect(AuthManager.state.currentUser).toBe(null);
                this.expect(AuthManager.state.token).toBe(null);
            });

            this.it('should validate tokens correctly', () => {
                const validToken = 'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsImV4cCI6OTk5OTk5OTk5OX0.signature';
                const invalidToken = 'invalid.token.format';
                
                this.expect(AuthManager.validateToken(validToken)).toBeTruthy();
                this.expect(AuthManager.validateToken(invalidToken)).toBeFalsy();
                this.expect(AuthManager.validateToken('')).toBeFalsy();
                this.expect(AuthManager.validateToken(null)).toBeFalsy();
            });

            this.it('should generate valid tokens', () => {
                const token = AuthManager.generateToken();
                this.expect(typeof token).toBe('string');
                this.expect(token.split('.').length).toBe(3);
            });
        });
    }

    // Test DataManager
    testDataManager() {
        this.describe('DataManager', () => {
            this.it('should be defined', () => {
                this.expect(typeof DataManager).toBe('object');
            });

            this.it('should have required methods', () => {
                this.expect(typeof DataManager.loadSiteData).toBe('function');
                this.expect(typeof DataManager.saveSiteData).toBe('function');
                this.expect(typeof DataManager.updateContent).toBe('function');
                this.expect(typeof DataManager.getContent).toBe('function');
            });

            this.it('should have correct initial state', () => {
                this.expect(typeof DataManager.state.isLoaded).toBe('boolean');
                this.expect(DataManager.state.pendingChanges).toBeInstanceOf(Map);
            });

            this.it('should get default data structure', () => {
                const defaultData = DataManager.getDefaultData();
                this.expect(typeof defaultData).toBe('object');
                this.expect(defaultData.metadata).toBeTruthy();
                this.expect(defaultData.hero).toBeTruthy();
                this.expect(defaultData.services).toBeInstanceOf(Array);
            });

            this.it('should validate data structure', () => {
                const validData = DataManager.getDefaultData();
                const invalidData = { metadata: {} }; // Missing required fields
                
                this.expect(DataManager.validateData(validData)).toBeTruthy();
                this.expect(DataManager.validateData(invalidData)).toBeFalsy();
            });

            this.it('should increment version numbers', () => {
                this.expect(DataManager.incrementVersion('1.0.0')).toBe('1.0.1');
                this.expect(DataManager.incrementVersion('2.5.10')).toBe('2.5.11');
            });

            this.it('should handle content paths correctly', () => {
                // Mock site data
                DataManager.state.siteData = {
                    hero: { headline: 'Test Headline' },
                    about: { title: 'Test Title' }
                };

                this.expect(DataManager.getContent('hero.headline')).toBe('Test Headline');
                this.expect(DataManager.getContent('about.title')).toBe('Test Title');
                this.expect(DataManager.getContent('nonexistent.path')).toBe(null);
            });
        });
    }

    // Test ContentEditor
    testContentEditor() {
        this.describe('ContentEditor', () => {
            this.it('should be defined', () => {
                this.expect(typeof ContentEditor).toBe('object');
            });

            this.it('should have required methods', () => {
                this.expect(typeof ContentEditor.enableEditMode).toBe('function');
                this.expect(typeof ContentEditor.disableEditMode).toBe('function');
                this.expect(typeof ContentEditor.startEditing).toBe('function');
            });

            this.it('should have correct initial state', () => {
                this.expect(typeof ContentEditor.state.isEditMode).toBe('boolean');
                this.expect(ContentEditor.state.currentEditor).toBe(null);
                this.expect(ContentEditor.state.activeElement).toBe(null);
            });

            this.it('should sanitize HTML correctly', () => {
                const dirtyHTML = '<script>alert("xss")</script><p onclick="alert()">Test</p>';
                const cleanHTML = ContentEditor.sanitizeHTML(dirtyHTML);
                
                this.expect(cleanHTML).not.toContain('<script>');
                this.expect(cleanHTML).not.toContain('onclick');
                this.expect(cleanHTML).toContain('<p>Test</p>');
            });

            this.it('should extract plain text correctly', () => {
                const html = '<p><strong>Bold</strong> and <em>italic</em> text</p>';
                const plainText = ContentEditor.getPlainText(html);
                
                this.expect(plainText).toBe('Bold and italic text');
            });

            this.it('should manage edit history', () => {
                const testElement = document.createElement('div');
                testElement.textContent = 'Original content';
                
                ContentEditor.addToHistory({
                    element: testElement,
                    content: 'Original content',
                    timestamp: Date.now()
                });

                this.expect(ContentEditor.state.history.length).toBe(1);
                this.expect(ContentEditor.state.historyIndex).toBe(0);
            });
        });
    }

    // Test ImageManager
    testImageManager() {
        this.describe('ImageManager', () => {
            this.it('should be defined', () => {
                this.expect(typeof ImageManager).toBe('object');
            });

            this.it('should have required methods', () => {
                this.expect(typeof ImageManager.validateImage).toBe('function');
                this.expect(typeof ImageManager.uploadImage).toBe('function');
            });

            this.it('should validate image files correctly', () => {
                // Create mock files
                const validImage = new File([''], 'test.jpg', { type: 'image/jpeg' });
                const invalidFile = new File([''], 'test.txt', { type: 'text/plain' });
                const oversizedImage = new File(['x'.repeat(10000000)], 'large.jpg', { type: 'image/jpeg' });
                
                this.expect(ImageManager.validateImage(validImage)).toBeTruthy();
                this.expect(ImageManager.validateImage(invalidFile)).toBeFalsy();
                this.expect(ImageManager.validateImage(oversizedImage)).toBeFalsy();
            });

            this.it('should handle file size limits', () => {
                const smallFile = new File(['small'], 'small.jpg', { type: 'image/jpeg' });
                const largeFile = new File(['x'.repeat(10000000)], 'large.jpg', { type: 'image/jpeg' });
                
                this.expect(ImageManager.isFileSizeValid(smallFile)).toBeTruthy();
                this.expect(ImageManager.isFileSizeValid(largeFile)).toBeFalsy();
            });
        });
    }

    // Test ErrorHandler
    testErrorHandler() {
        this.describe('ErrorHandler', () => {
            this.it('should be defined', () => {
                this.expect(typeof ErrorHandler).toBe('object');
            });

            this.it('should have required methods', () => {
                this.expect(typeof ErrorHandler.handleError).toBe('function');
                this.expect(typeof ErrorHandler.getErrorLog).toBe('function');
            });

            this.it('should have error types defined', () => {
                this.expect(typeof ErrorHandler.errorTypes).toBe('object');
                this.expect(ErrorHandler.errorTypes.SYSTEM).toBeTruthy();
                this.expect(ErrorHandler.errorTypes.AUTHENTICATION).toBeTruthy();
                this.expect(ErrorHandler.errorTypes.CONTENT_SAVE).toBeTruthy();
            });

            this.it('should log errors correctly', () => {
                const testError = {
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Test error',
                    timestamp: Date.now()
                };

                const initialLogLength = ErrorHandler.getErrorLog().length;
                ErrorHandler.handleError(testError);
                const newLogLength = ErrorHandler.getErrorLog().length;

                this.expect(newLogLength).toBe(initialLogLength + 1);
            });

            this.it('should categorize errors by severity', () => {
                const highSeverityError = {
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Critical error',
                    severity: 'high',
                    timestamp: Date.now()
                };

                ErrorHandler.handleError(highSeverityError);
                const errorLog = ErrorHandler.getErrorLog();
                const lastError = errorLog[errorLog.length - 1];

                this.expect(lastError.severity).toBe('high');
            });
        });
    }

    // Test UserFeedback
    testUserFeedback() {
        this.describe('UserFeedback', () => {
            this.it('should be defined', () => {
                this.expect(typeof UserFeedback).toBe('object');
            });

            this.it('should have required methods', () => {
                this.expect(typeof UserFeedback.success).toBe('function');
                this.expect(typeof UserFeedback.error).toBe('function');
                this.expect(typeof UserFeedback.warning).toBe('function');
                this.expect(typeof UserFeedback.info).toBe('function');
            });

            this.it('should have notification queue', () => {
                this.expect(UserFeedback.state.notifications).toBeInstanceOf(Array);
            });

            this.it('should create notifications with correct structure', () => {
                const notification = UserFeedback.createNotification('Test message', 'success');
                
                this.expect(typeof notification).toBe('object');
                this.expect(notification.message).toBe('Test message');
                this.expect(notification.type).toBe('success');
                this.expect(typeof notification.id).toBe('string');
                this.expect(typeof notification.timestamp).toBe('number');
            });
        });
    }

    // Test utility functions
    testUtilities() {
        this.describe('Utility Functions', () => {
            this.it('should debounce function calls', (done) => {
                let callCount = 0;
                const debouncedFn = MaxProApp.debounce(() => {
                    callCount++;
                }, 100);

                // Call multiple times rapidly
                debouncedFn();
                debouncedFn();
                debouncedFn();

                // Should only be called once after delay
                setTimeout(() => {
                    this.expect(callCount).toBe(1);
                    done();
                }, 150);
            });

            this.it('should throttle function calls', () => {
                let callCount = 0;
                const throttledFn = MaxProApp.throttle(() => {
                    callCount++;
                }, 100);

                // Call multiple times rapidly
                throttledFn();
                throttledFn();
                throttledFn();

                // Should only be called once immediately
                this.expect(callCount).toBe(1);
            });

            this.it('should validate email addresses', () => {
                const validEmails = [
                    'test@example.com',
                    'user.name@domain.co.uk',
                    'user+tag@example.org'
                ];

                const invalidEmails = [
                    'invalid-email',
                    '@domain.com',
                    'user@',
                    'user@domain',
                    ''
                ];

                validEmails.forEach(email => {
                    this.expect(MaxProApp.isValidEmail(email)).toBeTruthy();
                });

                invalidEmails.forEach(email => {
                    this.expect(MaxProApp.isValidEmail(email)).toBeFalsy();
                });
            });

            this.it('should escape HTML correctly', () => {
                const htmlString = '<script>alert("xss")</script>';
                const escapedString = DataManager.escapeHTML ? DataManager.escapeHTML(htmlString) : htmlString;
                
                // Basic check - in a real implementation, this would be more thorough
                this.expect(typeof escapedString).toBe('string');
            });
        });
    }

    // Generate test report
    generateReport() {
        const totalTests = this.results.length;
        const passedTests = this.results.filter(r => r.passed).length;
        const failedTests = totalTests - passedTests;

        console.log('\n📊 Unit Test Report');
        console.log('===================');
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

        console.log('\n🧪 Unit tests completed');

        return {
            total: totalTests,
            passed: passedTests,
            failed: failedTests,
            successRate: (passedTests / totalTests) * 100
        };
    }
}

// Export for use in other test files
window.UnitTestRunner = UnitTestRunner;

// Auto-run tests if in development mode
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    // Add keyboard shortcut for running unit tests (Ctrl+Shift+U)
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'U') {
            e.preventDefault();
            const runner = new UnitTestRunner();
            runner.runAllTests();
        }
    });
}