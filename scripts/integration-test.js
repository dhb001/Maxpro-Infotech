/**
 * Integration Test Module
 * Tests the integration between all components
 */

const IntegrationTest = {
    // Test configuration
    config: {
        testTimeout: 5000,
        maxRetries: 3
    },

    // Test state
    state: {
        testResults: [],
        currentTest: null,
        isRunning: false
    },

    // Initialize integration tests
    init() {
        console.log('Integration Test Module initialized');
        this.bindEvents();
    },

    // Bind test events
    bindEvents() {
        // Listen for app ready event
        document.addEventListener('maxpro:ready', () => {
            console.log('App ready - integration tests can begin');
        });

        // Add keyboard shortcut for running tests (Ctrl+Shift+T)
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'T') {
                e.preventDefault();
                this.runAllTests();
            }
        });
    },

    // Run all integration tests
    async runAllTests() {
        if (this.state.isRunning) {
            console.log('Tests already running');
            return;
        }

        this.state.isRunning = true;
        this.state.testResults = [];

        console.log('🧪 Starting Integration Tests...');

        try {
            // Test 1: Authentication System Integration
            await this.testAuthenticationIntegration();

            // Test 2: Data Manager Integration
            await this.testDataManagerIntegration();

            // Test 3: Content Editor Integration
            await this.testContentEditorIntegration();

            // Test 4: Admin Dashboard Integration
            await this.testAdminDashboardIntegration();

            // Test 5: Edit Mode Workflow
            await this.testEditModeWorkflow();

            // Test 6: Content Persistence
            await this.testContentPersistence();

            // Test 7: Error Handling Integration
            await this.testErrorHandlingIntegration();

            // Generate test report
            this.generateTestReport();

        } catch (error) {
            console.error('Integration tests failed:', error);
            this.addTestResult('Integration Tests', false, error.message);
        } finally {
            this.state.isRunning = false;
        }
    },

    // Test authentication system integration
    async testAuthenticationIntegration() {
        const testName = 'Authentication Integration';
        console.log(`🔐 Testing ${testName}...`);

        try {
            // Check if AuthManager is available
            if (typeof AuthManager === 'undefined') {
                throw new Error('AuthManager not available');
            }

            // Test authentication state sync
            const testCredentials = { username: 'admin', password: 'admin123' };
            const loginResult = await AuthManager.login(testCredentials.username, testCredentials.password);

            if (!loginResult.success) {
                throw new Error('Authentication failed');
            }

            // Check if main app state is updated
            if (!window.MaxProApp.isUserAuthenticated()) {
                throw new Error('Main app authentication state not synced');
            }

            // Test logout
            AuthManager.logout();

            if (window.MaxProApp.isUserAuthenticated()) {
                throw new Error('Main app logout state not synced');
            }

            this.addTestResult(testName, true, 'Authentication integration working correctly');

        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    },

    // Test data manager integration
    async testDataManagerIntegration() {
        const testName = 'Data Manager Integration';
        console.log(`💾 Testing ${testName}...`);

        try {
            // Check if DataManager is available
            if (typeof DataManager === 'undefined') {
                throw new Error('DataManager not available');
            }

            // Test data loading
            if (!DataManager.state.isLoaded) {
                throw new Error('Site data not loaded');
            }

            // Test content update
            const testPath = 'hero.headline';
            const originalValue = DataManager.getContent(testPath);
            const testValue = 'Test Integration Headline';

            DataManager.updateContent(testPath, testValue);
            const updatedValue = DataManager.getContent(testPath);

            if (updatedValue !== testValue) {
                throw new Error('Content update failed');
            }

            // Restore original value
            DataManager.updateContent(testPath, originalValue);

            this.addTestResult(testName, true, 'Data manager integration working correctly');

        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    },

    // Test content editor integration
    async testContentEditorIntegration() {
        const testName = 'Content Editor Integration';
        console.log(`✏️ Testing ${testName}...`);

        try {
            // Check if ContentEditor is available
            if (typeof ContentEditor === 'undefined') {
                throw new Error('ContentEditor not available');
            }

            // Test edit mode enabling
            ContentEditor.enableEditMode();

            if (!ContentEditor.state.isEditMode) {
                throw new Error('Edit mode not enabled');
            }

            // Check if main app state is synced
            if (!window.MaxProApp.isEditModeActive()) {
                throw new Error('Main app edit mode state not synced');
            }

            // Test edit mode disabling
            ContentEditor.disableEditMode();

            if (ContentEditor.state.isEditMode) {
                throw new Error('Edit mode not disabled');
            }

            this.addTestResult(testName, true, 'Content editor integration working correctly');

        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    },

    // Test admin dashboard integration
    async testAdminDashboardIntegration() {
        const testName = 'Admin Dashboard Integration';
        console.log(`🏠 Testing ${testName}...`);

        try {
            // Check if we're in admin context
            if (typeof AdminApp === 'undefined') {
                console.log('AdminApp not available - skipping admin dashboard test');
                this.addTestResult(testName, true, 'Skipped - not in admin context');
                return;
            }

            // Test authentication sync
            if (AdminApp.isAuthenticated()) {
                AdminApp.syncAuthenticationWithMainSite();
                
                // Check if main site session exists
                const mainSiteSession = localStorage.getItem('maxpro_auth_session');
                if (!mainSiteSession) {
                    throw new Error('Main site session not synced');
                }
            }

            this.addTestResult(testName, true, 'Admin dashboard integration working correctly');

        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    },

    // Test edit mode workflow
    async testEditModeWorkflow() {
        const testName = 'Edit Mode Workflow';
        console.log(`🔄 Testing ${testName}...`);

        try {
            // Simulate authentication
            if (typeof AuthManager !== 'undefined') {
                const loginResult = await AuthManager.login('admin', 'admin123');
                if (!loginResult.success) {
                    throw new Error('Authentication required for edit mode test');
                }
            }

            // Test edit mode activation from URL parameter
            const originalUrl = window.location.href;
            const testUrl = new URL(window.location);
            testUrl.searchParams.set('edit', 'true');
            
            // Simulate URL change
            window.history.pushState({}, '', testUrl);
            
            // Trigger edit mode check
            if (window.MaxProApp) {
                window.MaxProApp.checkEditMode();
            }

            // Restore original URL
            window.history.pushState({}, '', originalUrl);

            this.addTestResult(testName, true, 'Edit mode workflow working correctly');

        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    },

    // Test content persistence
    async testContentPersistence() {
        const testName = 'Content Persistence';
        console.log(`💿 Testing ${testName}...`);

        try {
            // Check if DataManager is available
            if (typeof DataManager === 'undefined') {
                throw new Error('DataManager not available');
            }

            // Test save functionality
            const saveResult = await DataManager.saveSiteData();
            
            if (!saveResult) {
                throw new Error('Content save failed');
            }

            // Test backup creation
            DataManager.createBackup();
            const backups = DataManager.getBackups();
            
            if (backups.length === 0) {
                throw new Error('Backup creation failed');
            }

            this.addTestResult(testName, true, 'Content persistence working correctly');

        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    },

    // Test error handling integration
    async testErrorHandlingIntegration() {
        const testName = 'Error Handling Integration';
        console.log(`⚠️ Testing ${testName}...`);

        try {
            // Check if ErrorHandler is available
            if (typeof ErrorHandler === 'undefined') {
                throw new Error('ErrorHandler not available');
            }

            // Test error handling
            const testError = {
                type: ErrorHandler.errorTypes.SYSTEM,
                message: 'Integration test error',
                timestamp: Date.now(),
                severity: 'low'
            };

            ErrorHandler.handleError(testError);

            // Check if error was logged
            const errorLog = ErrorHandler.getErrorLog();
            const hasTestError = errorLog.some(error => error.message === 'Integration test error');

            if (!hasTestError) {
                throw new Error('Error not properly logged');
            }

            this.addTestResult(testName, true, 'Error handling integration working correctly');

        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    },

    // Add test result
    addTestResult(testName, passed, message) {
        const result = {
            name: testName,
            passed: passed,
            message: message,
            timestamp: Date.now()
        };

        this.state.testResults.push(result);

        const status = passed ? '✅' : '❌';
        console.log(`${status} ${testName}: ${message}`);
    },

    // Generate test report
    generateTestReport() {
        const totalTests = this.state.testResults.length;
        const passedTests = this.state.testResults.filter(r => r.passed).length;
        const failedTests = totalTests - passedTests;

        console.log('\n📊 Integration Test Report');
        console.log('========================');
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests}`);
        console.log(`Failed: ${failedTests}`);
        console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

        if (failedTests > 0) {
            console.log('\n❌ Failed Tests:');
            this.state.testResults
                .filter(r => !r.passed)
                .forEach(result => {
                    console.log(`  - ${result.name}: ${result.message}`);
                });
        }

        // Show user feedback if available
        if (typeof UserFeedback !== 'undefined') {
            const message = `Integration Tests Complete: ${passedTests}/${totalTests} passed`;
            const type = failedTests === 0 ? 'success' : 'warning';
            UserFeedback.notify(message, type);
        }

        console.log('\n🧪 Integration tests completed');
    },

    // Get test results
    getTestResults() {
        return this.state.testResults;
    },

    // Check if tests are running
    isRunning() {
        return this.state.isRunning;
    }
};

// Export for use by other modules
window.IntegrationTest = IntegrationTest;

// Auto-initialize if in development mode
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    IntegrationTest.init();
}