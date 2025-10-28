/**
 * User Workflow Test Module
 * Tests complete user workflows from login to content editing
 */

const WorkflowTest = {
    // Test configuration
    config: {
        testDelay: 1000, // Delay between workflow steps
        maxWaitTime: 10000 // Maximum wait time for async operations
    },

    // Test state
    state: {
        currentWorkflow: null,
        workflowResults: [],
        isRunning: false
    },

    // Initialize workflow tests
    init() {
        console.log('Workflow Test Module initialized');
        this.bindEvents();
    },

    // Bind workflow test events
    bindEvents() {
        // Add keyboard shortcut for running workflow tests (Ctrl+Shift+W)
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey && e.key === 'W') {
                e.preventDefault();
                this.runCompleteWorkflowTest();
            }
        });
    },

    // Run complete workflow test
    async runCompleteWorkflowTest() {
        if (this.state.isRunning) {
            console.log('Workflow test already running');
            return;
        }

        this.state.isRunning = true;
        this.state.workflowResults = [];

        console.log('🔄 Starting Complete User Workflow Test...');

        try {
            // Workflow 1: Admin Login to Edit Mode
            await this.testAdminLoginToEditModeWorkflow();

            // Workflow 2: Content Editing Workflow
            await this.testContentEditingWorkflow();

            // Workflow 3: Image Management Workflow
            await this.testImageManagementWorkflow();

            // Workflow 4: Save and Exit Workflow
            await this.testSaveAndExitWorkflow();

            // Generate workflow report
            this.generateWorkflowReport();

        } catch (error) {
            console.error('Workflow test failed:', error);
            this.addWorkflowResult('Complete Workflow Test', false, error.message);
        } finally {
            this.state.isRunning = false;
        }
    },

    // Test admin login to edit mode workflow
    async testAdminLoginToEditModeWorkflow() {
        const workflowName = 'Admin Login to Edit Mode';
        console.log(`🔐 Testing ${workflowName} workflow...`);

        try {
            // Step 1: Simulate admin login
            if (typeof AuthManager !== 'undefined') {
                const loginResult = await AuthManager.login('admin', 'admin123');
                
                if (!loginResult.success) {
                    throw new Error('Admin login failed');
                }

                await this.wait(this.config.testDelay);

                // Step 2: Check authentication state sync
                if (!window.MaxProApp.isUserAuthenticated()) {
                    throw new Error('Authentication state not synced with main app');
                }

                // Step 3: Enable edit mode
                if (typeof ContentEditor !== 'undefined') {
                    ContentEditor.enableEditMode();
                    
                    await this.wait(this.config.testDelay);

                    if (!window.MaxProApp.isEditModeActive()) {
                        throw new Error('Edit mode not activated in main app');
                    }
                }

                this.addWorkflowResult(workflowName, true, 'Login to edit mode workflow completed successfully');
            } else {
                this.addWorkflowResult(workflowName, true, 'Skipped - AuthManager not available');
            }

        } catch (error) {
            this.addWorkflowResult(workflowName, false, error.message);
        }
    },

    // Test content editing workflow
    async testContentEditingWorkflow() {
        const workflowName = 'Content Editing';
        console.log(`✏️ Testing ${workflowName} workflow...`);

        try {
            // Ensure we're in edit mode
            if (typeof ContentEditor !== 'undefined' && !ContentEditor.state.isEditMode) {
                ContentEditor.enableEditMode();
                await this.wait(this.config.testDelay);
            }

            // Step 1: Find an editable element
            const editableElement = document.querySelector('.hero-title');
            
            if (!editableElement) {
                throw new Error('No editable element found');
            }

            // Step 2: Simulate content editing
            const originalContent = editableElement.textContent;
            const testContent = 'Test Workflow Content';

            // Simulate clicking on editable element
            if (typeof ContentEditor !== 'undefined') {
                ContentEditor.startEditing(editableElement);
                
                await this.wait(this.config.testDelay);

                // Check if editor is created
                if (!ContentEditor.state.currentEditor) {
                    throw new Error('Content editor not created');
                }

                // Simulate content change
                const textarea = ContentEditor.state.currentEditor.querySelector('.editor-textarea');
                if (textarea) {
                    textarea.value = testContent;
                    textarea.dispatchEvent(new Event('input'));
                }

                await this.wait(this.config.testDelay);

                // Step 3: Save content
                await ContentEditor.saveCurrentEdit();
                
                await this.wait(this.config.testDelay);

                // Step 4: Verify content was updated
                if (editableElement.textContent !== testContent) {
                    throw new Error('Content was not updated');
                }

                // Step 5: Restore original content
                editableElement.textContent = originalContent;
                
                // Update data manager
                if (typeof DataManager !== 'undefined') {
                    DataManager.updateContent('hero.headline', originalContent);
                }
            }

            this.addWorkflowResult(workflowName, true, 'Content editing workflow completed successfully');

        } catch (error) {
            this.addWorkflowResult(workflowName, false, error.message);
        }
    },

    // Test image management workflow
    async testImageManagementWorkflow() {
        const workflowName = 'Image Management';
        console.log(`🖼️ Testing ${workflowName} workflow...`);

        try {
            // Check if ImageManager is available
            if (typeof ImageManager === 'undefined') {
                this.addWorkflowResult(workflowName, true, 'Skipped - ImageManager not available');
                return;
            }

            // Step 1: Find an editable image
            const editableImage = document.querySelector('img:not(.logo)');
            
            if (!editableImage) {
                throw new Error('No editable image found');
            }

            // Step 2: Simulate image hover (add edit indicators)
            if (window.MaxProApp.isEditModeActive()) {
                editableImage.classList.add('editable-image');
                
                // Create mock file for testing
                const mockFile = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
                
                // Step 3: Simulate image validation
                const isValid = ImageManager.validateImage(mockFile);
                
                if (!isValid) {
                    throw new Error('Image validation failed');
                }

                // Clean up
                editableImage.classList.remove('editable-image');
            }

            this.addWorkflowResult(workflowName, true, 'Image management workflow completed successfully');

        } catch (error) {
            this.addWorkflowResult(workflowName, false, error.message);
        }
    },

    // Test save and exit workflow
    async testSaveAndExitWorkflow() {
        const workflowName = 'Save and Exit';
        console.log(`💾 Testing ${workflowName} workflow...`);

        try {
            // Step 1: Test save functionality
            if (typeof DataManager !== 'undefined') {
                const saveResult = await DataManager.saveSiteData();
                
                if (!saveResult) {
                    throw new Error('Save operation failed');
                }

                await this.wait(this.config.testDelay);
            }

            // Step 2: Test edit mode exit
            if (typeof ContentEditor !== 'undefined' && ContentEditor.state.isEditMode) {
                ContentEditor.disableEditMode();
                
                await this.wait(this.config.testDelay);

                if (window.MaxProApp.isEditModeActive()) {
                    throw new Error('Edit mode not properly disabled');
                }
            }

            // Step 3: Test logout
            if (typeof AuthManager !== 'undefined' && AuthManager.isAuthenticated()) {
                AuthManager.logout();
                
                await this.wait(this.config.testDelay);

                if (window.MaxProApp.isUserAuthenticated()) {
                    throw new Error('User not properly logged out');
                }
            }

            this.addWorkflowResult(workflowName, true, 'Save and exit workflow completed successfully');

        } catch (error) {
            this.addWorkflowResult(workflowName, false, error.message);
        }
    },

    // Test seamless mode switching
    async testSeamlessModeSwitching() {
        const workflowName = 'Seamless Mode Switching';
        console.log(`🔄 Testing ${workflowName}...`);

        try {
            // Test switching from view to edit mode
            if (window.MaxProApp.isEditModeActive()) {
                window.MaxProApp.disableEditMode();
                await this.wait(this.config.testDelay);
            }

            // Simulate URL parameter change
            const testUrl = new URL(window.location);
            testUrl.searchParams.set('edit', 'true');
            window.history.pushState({}, '', testUrl);

            // Trigger edit mode check
            window.MaxProApp.checkEditMode();
            await this.wait(this.config.testDelay);

            // Verify edit mode is active
            if (!window.MaxProApp.isEditModeActive()) {
                throw new Error('Edit mode not activated from URL parameter');
            }

            // Test switching back to view mode
            window.MaxProApp.disableEditMode();
            await this.wait(this.config.testDelay);

            if (window.MaxProApp.isEditModeActive()) {
                throw new Error('Edit mode not properly disabled');
            }

            // Clean up URL
            testUrl.searchParams.delete('edit');
            window.history.pushState({}, '', testUrl);

            this.addWorkflowResult(workflowName, true, 'Seamless mode switching working correctly');

        } catch (error) {
            this.addWorkflowResult(workflowName, false, error.message);
        }
    },

    // Test admin dashboard integration workflow
    async testAdminDashboardIntegration() {
        const workflowName = 'Admin Dashboard Integration';
        console.log(`🏠 Testing ${workflowName}...`);

        try {
            // This test would typically run in admin context
            if (typeof AdminApp === 'undefined') {
                this.addWorkflowResult(workflowName, true, 'Skipped - not in admin context');
                return;
            }

            // Test authentication sync
            if (AdminApp.isAuthenticated()) {
                AdminApp.syncAuthenticationWithMainSite();
                
                // Verify main site session
                const mainSiteSession = localStorage.getItem('maxpro_auth_session');
                if (!mainSiteSession) {
                    throw new Error('Main site session not created');
                }

                // Test session compatibility
                const session = JSON.parse(mainSiteSession);
                if (!session.token || !session.user) {
                    throw new Error('Invalid session format');
                }
            }

            this.addWorkflowResult(workflowName, true, 'Admin dashboard integration working correctly');

        } catch (error) {
            this.addWorkflowResult(workflowName, false, error.message);
        }
    },

    // Utility method to wait
    wait(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    // Add workflow result
    addWorkflowResult(workflowName, passed, message) {
        const result = {
            name: workflowName,
            passed: passed,
            message: message,
            timestamp: Date.now()
        };

        this.state.workflowResults.push(result);

        const status = passed ? '✅' : '❌';
        console.log(`${status} ${workflowName}: ${message}`);
    },

    // Generate workflow report
    generateWorkflowReport() {
        const totalWorkflows = this.state.workflowResults.length;
        const passedWorkflows = this.state.workflowResults.filter(r => r.passed).length;
        const failedWorkflows = totalWorkflows - passedWorkflows;

        console.log('\n📊 User Workflow Test Report');
        console.log('============================');
        console.log(`Total Workflows: ${totalWorkflows}`);
        console.log(`Passed: ${passedWorkflows}`);
        console.log(`Failed: ${failedWorkflows}`);
        console.log(`Success Rate: ${((passedWorkflows / totalWorkflows) * 100).toFixed(1)}%`);

        if (failedWorkflows > 0) {
            console.log('\n❌ Failed Workflows:');
            this.state.workflowResults
                .filter(r => !r.passed)
                .forEach(result => {
                    console.log(`  - ${result.name}: ${result.message}`);
                });
        }

        // Show user feedback if available
        if (typeof UserFeedback !== 'undefined') {
            const message = `Workflow Tests Complete: ${passedWorkflows}/${totalWorkflows} passed`;
            const type = failedWorkflows === 0 ? 'success' : 'warning';
            UserFeedback.notify(message, type);
        }

        console.log('\n🔄 User workflow tests completed');
    },

    // Get workflow results
    getWorkflowResults() {
        return this.state.workflowResults;
    },

    // Check if workflow tests are running
    isRunning() {
        return this.state.isRunning;
    }
};

// Export for use by other modules
window.WorkflowTest = WorkflowTest;

// Auto-initialize if in development mode
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    WorkflowTest.init();
}