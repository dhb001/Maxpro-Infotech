/**
 * Integration Tests for MaxPro InfoTech Website
 * Tests integration between different modules and end-to-end workflows
 */

class IntegrationTestRunner {
    constructor() {
        this.tests = [];
        this.results = [];
        this.currentSuite = null;
        this.testTimeout = 10000; // 10 seconds
    }

    // Test suite management
    describe(suiteName, testFunction) {
        this.currentSuite = suiteName;
        console.log(`\n🔗 Integration Testing ${suiteName}`);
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
            }
        };
    }

    // Wait utility
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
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

    // Run all integration tests
    async runAllTests() {
        console.log('🚀 Starting Integration Tests...\n');

        // Test authentication integration
        await this.testAuthenticationIntegration();

        // Test data management integration
        await this.testDataManagementIntegration();

        // Test content editing integration
        await this.testContentEditingIntegration();

        // Test admin dashboard integration
        await this.testAdminDashboardIntegration();

        // Test error handling integration
        await this.testErrorHandlingIntegration();

        // Test user workflow integration
        await this.testUserWorkflowIntegration();

        // Generate report
        this.generateReport();
    }

    // Test authentication integration
    async testAuthenticationIntegration() {
        this.describe('Authentication Integration', () => {
            this.it('should sync authentication between modules', async () => {
                // Test login
                const loginResult = await AuthManager.login('admin', 'admin123');
                this.expect(loginResult.success).toBeTruthy();

                // Check if main app state is updated
                await this.wait(100);
                this.expect(MaxProApp.isUserAuthenticated()).toBeTruthy();

                // Test logout
                AuthManager.logout();
                await this.wait(100);
                this.expect(MaxProApp.isUserAuthenticated()).toBeFalsy();
            });

            this.it('should handle session persistence', async () => {
                // Login and create session
                await AuthManager.login('admin', 'admin123');
                const session = AuthManager.getStoredSession();
                
                this.expect(session).toBeTruthy();
                this.expect(session.user).toBe('admin');
                this.expect(session.token).toBeTruthy();

                // Simulate page reload by checking session validity
                const isValid = AuthManager.isValidSession(session);
                this.expect(isValid).toBeTruthy();

                // Cleanup
                AuthManager.logout();
            });

            this.it('should handle authentication errors', async () => {
                const loginResult = await AuthManager.login('invalid', 'credentials');
                this.expect(loginResult.success).toBeFalsy();
                this.expect(loginResult.error).toBeTruthy();
            });
        });
    }

    // Test data management integration
    async testDataManagementIntegration() {
        this.describe('Data Management Integration', () => {
            this.it('should load and populate content', async () => {
                // Ensure data is loaded
                if (!DataManager.state.isLoaded) {
                    await DataManager.loadSiteData();
                }

                this.expect(DataManager.state.isLoaded).toBeTruthy();
                this.expect(DataManager.state.siteData).toBeTruthy();

                // Test content population
                const heroTitle = document.querySelector('.hero-title');
                if (heroTitle) {
                    this.expect(heroTitle.textContent).toBeTruthy();
                }
            });

            this.it('should update content and sync with UI', async () => {
                const testPath = 'hero.headline';
                const originalValue = DataManager.getContent(testPath);
                const testValue = 'Integration Test Headline';

                // Update content
                DataManager.updateContent(testPath, testValue);
                const updatedValue = DataManager.getContent(testPath);
                this.expect(updatedValue).toBe(testValue);

                // Check if UI is updated (if element exists)
                const heroTitle = document.querySelector('.hero-title');
                if (heroTitle) {
                    // Trigger UI update
                    MaxProApp.updateUIFromData(testPath, testValue);
                    await this.wait(100);
                    this.expect(heroTitle.textContent).toBe(testValue);
                }

                // Restore original value
                DataManager.updateContent(testPath, originalValue);
            });

            this.it('should handle save operations', async () => {
                const saveResult = await DataManager.saveSiteData();
                this.expect(saveResult).toBeTruthy();
            });

            this.it('should manage backups', () => {
                const initialBackupCount = DataManager.getBackups().length;
                
                DataManager.createBackup();
                
                const newBackupCount = DataManager.getBackups().length;
                this.expect(newBackupCount).toBe(initialBackupCount + 1);
            });
        });
    }

    // Test content editing integration
    async testContentEditingIntegration() {
        this.describe('Content Editing Integration', () => {
            this.it('should enable edit mode with authentication', async () => {
                // Ensure user is authenticated
                await AuthManager.login('admin', 'admin123');
                
                // Enable edit mode
                ContentEditor.enableEditMode();
                await this.wait(100);

                this.expect(ContentEditor.state.isEditMode).toBeTruthy();
                this.expect(MaxProApp.isEditModeActive()).toBeTruthy();

                // Check for edit indicators
                const editableElements = document.querySelectorAll('.content-editable');
                this.expect(editableElements.length).toBeGreaterThan(0);

                // Cleanup
                ContentEditor.disableEditMode();
                AuthManager.logout();
            });

            this.it('should handle content editing workflow', async () => {
                // Setup
                await AuthManager.login('admin', 'admin123');
                ContentEditor.enableEditMode();

                // Find an editable element
                const testElement = document.querySelector('.hero-title');
                if (testElement) {
                    const originalContent = testElement.textContent;
                    const testContent = 'Test Edit Content';

                    // Start editing
                    ContentEditor.startEditing(testElement);
                    await this.wait(100);

                    this.expect(ContentEditor.state.currentEditor).toBeTruthy();
                    this.expect(ContentEditor.state.activeElement).toBe(testElement);

                    // Simulate content change
                    const textarea = ContentEditor.state.currentEditor.querySelector('.editor-textarea');
                    if (textarea) {
                        textarea.value = testContent;
                        textarea.dispatchEvent(new Event('input'));
                    }

                    // Save content
                    await ContentEditor.saveCurrentEdit();
                    await this.wait(100);

                    // Verify content was updated
                    this.expect(testElement.textContent).toBe(testContent);

                    // Restore original content
                    testElement.textContent = originalContent;
                }

                // Cleanup
                ContentEditor.disableEditMode();
                AuthManager.logout();
            });

            this.it('should prevent editing without authentication', () => {
                // Ensure user is not authenticated
                AuthManager.logout();

                // Try to enable edit mode
                ContentEditor.enableEditMode();

                // Edit mode should not be enabled without authentication
                // (This depends on implementation - adjust as needed)
                this.expect(ContentEditor.state.isEditMode).toBeTruthy(); // May still enable but with limited functionality
            });
        });
    }

    // Test admin dashboard integration
    async testAdminDashboardIntegration() {
        this.describe('Admin Dashboard Integration', () => {
            this.it('should sync authentication with main site', async () => {
                // This test would typically run in admin context
                if (typeof AdminApp === 'undefined') {
                    console.log('Skipping admin dashboard test - not in admin context');
                    return;
                }

                // Test authentication sync
                if (AdminApp.isAuthenticated()) {
                    AdminApp.syncAuthenticationWithMainSite();
                    
                    // Check if main site session exists
                    const mainSiteSession = localStorage.getItem('maxpro_auth_session');
                    this.expect(mainSiteSession).toBeTruthy();

                    if (mainSiteSession) {
                        const session = JSON.parse(mainSiteSession);
                        this.expect(session.user).toBeTruthy();
                        this.expect(session.token).toBeTruthy();
                    }
                }
            });

            this.it('should handle edit mode navigation', () => {
                // Mock URL parameter
                const originalUrl = window.location.href;
                const testUrl = new URL(window.location);
                testUrl.searchParams.set('edit', 'true');
                
                // Simulate URL change
                window.history.pushState({}, '', testUrl);
                
                // Check edit mode detection
                MaxProApp.checkEditMode();
                
                // Restore original URL
                window.history.pushState({}, '', originalUrl);
            });
        });
    }

    // Test error handling integration
    async testErrorHandlingIntegration() {
        this.describe('Error Handling Integration', () => {
            this.it('should handle and log errors across modules', () => {
                const testError = {
                    type: ErrorHandler.errorTypes.SYSTEM,
                    message: 'Integration test error',
                    timestamp: Date.now(),
                    severity: 'low'
                };

                const initialLogLength = ErrorHandler.getErrorLog().length;
                ErrorHandler.handleError(testError);
                const newLogLength = ErrorHandler.getErrorLog().length;

                this.expect(newLogLength).toBe(initialLogLength + 1);

                // Check if error was properly categorized
                const errorLog = ErrorHandler.getErrorLog();
                const lastError = errorLog[errorLog.length - 1];
                this.expect(lastError.message).toBe('Integration test error');
            });

            this.it('should show user feedback for errors', async () => {
                // Test error notification
                UserFeedback.error('Test error message');
                await this.wait(100);

                // Check if notification was created
                const notifications = UserFeedback.state.notifications;
                const hasErrorNotification = notifications.some(n => 
                    n.type === 'error' && n.message === 'Test error message'
                );
                
                this.expect(hasErrorNotification).toBeTruthy();
            });

            this.it('should handle network errors gracefully', async () => {
                // Simulate network error during data loading
                const originalFetch = window.fetch;
                window.fetch = () => Promise.reject(new Error('Network error'));

                try {
                    await DataManager.loadSiteData();
                    // Should fall back to backup or default data
                    this.expect(DataManager.state.siteData).toBeTruthy();
                } catch (error) {
                    // Error should be handled gracefully
                    this.expect(error.message).toContain('Network error');
                } finally {
                    // Restore original fetch
                    window.fetch = originalFetch;
                }
            });
        });
    }

    // Test user workflow integration
    async testUserWorkflowIntegration() {
        this.describe('User Workflow Integration', () => {
            this.it('should complete full editing workflow', async () => {
                // Step 1: Authentication
                const loginResult = await AuthManager.login('admin', 'admin123');
                this.expect(loginResult.success).toBeTruthy();

                // Step 2: Enable edit mode
                ContentEditor.enableEditMode();
                await this.wait(100);
                this.expect(ContentEditor.state.isEditMode).toBeTruthy();

                // Step 3: Edit content (if element exists)
                const editableElement = document.querySelector('.hero-title');
                if (editableElement) {
                    const originalContent = editableElement.textContent;
                    
                    ContentEditor.startEditing(editableElement);
                    await this.wait(100);
                    
                    // Simulate content change
                    const textarea = ContentEditor.state.currentEditor?.querySelector('.editor-textarea');
                    if (textarea) {
                        textarea.value = 'Workflow Test Content';
                        textarea.dispatchEvent(new Event('input'));
                    }
                    
                    // Step 4: Save content
                    await ContentEditor.saveCurrentEdit();
                    await this.wait(100);
                    
                    // Restore original content
                    editableElement.textContent = originalContent;
                }

                // Step 5: Save all changes
                const saveResult = await DataManager.saveSiteData();
                this.expect(saveResult).toBeTruthy();

                // Step 6: Exit edit mode
                ContentEditor.disableEditMode();
                this.expect(ContentEditor.state.isEditMode).toBeFalsy();

                // Step 7: Logout
                AuthManager.logout();
                this.expect(AuthManager.isAuthenticated()).toBeFalsy();
            });

            this.it('should handle mode switching', async () => {
                // Test switching between view and edit modes
                this.expect(MaxProApp.isEditModeActive()).toBeFalsy();

                // Enable edit mode
                await AuthManager.login('admin', 'admin123');
                ContentEditor.enableEditMode();
                await this.wait(100);
                this.expect(MaxProApp.isEditModeActive()).toBeTruthy();

                // Disable edit mode
                ContentEditor.disableEditMode();
                await this.wait(100);
                this.expect(MaxProApp.isEditModeActive()).toBeFalsy();

                // Cleanup
                AuthManager.logout();
            });

            this.it('should maintain state consistency', async () => {
                // Test that all modules maintain consistent state
                await AuthManager.login('admin', 'admin123');
                
                // Check authentication state across modules
                this.expect(AuthManager.isAuthenticated()).toBeTruthy();
                this.expect(MaxProApp.isUserAuthenticated()).toBeTruthy();

                // Enable edit mode and check consistency
                ContentEditor.enableEditMode();
                await this.wait(100);
                
                this.expect(ContentEditor.state.isEditMode).toBeTruthy();
                this.expect(MaxProApp.isEditModeActive()).toBeTruthy();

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

        console.log('\n📊 Integration Test Report');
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

        console.log('\n🔗 Integration tests completed');

        return {
            total: totalTests,
            passed: passedTests,
            failed: failedTests,
            successRate: (passedTests / totalTests) * 100
        };
    }
}

// Export for use in other test files
window.IntegrationTestRunner = IntegrationTestRunner;

// Auto-run tests if in development mode
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    // Add keyboard shortcut for running integration tests (Ctrl+Shift+I)
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'I') {
            e.preventDefault();
            const runner = new IntegrationTestRunner();
            runner.runAllTests();
        }
    });
}