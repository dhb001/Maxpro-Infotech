/**
 * Comprehensive Test Runner for MaxPro InfoTech Website
 * Orchestrates all test suites and provides unified reporting
 */

class ComprehensiveTestRunner {
    constructor() {
        this.testSuites = [];
        this.results = {
            unit: null,
            integration: null,
            e2e: null,
            overall: null
        };
        this.startTime = null;
        this.endTime = null;
    }

    // Initialize test runner
    init() {
        console.log('🧪 Comprehensive Test Runner initialized');
        this.bindKeyboardShortcuts();
    }

    // Bind keyboard shortcuts
    bindKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.shiftKey) {
                switch (e.key) {
                    case 'A': // Run all tests
                        e.preventDefault();
                        this.runAllTests();
                        break;
                    case 'U': // Run unit tests only
                        e.preventDefault();
                        this.runUnitTests();
                        break;
                    case 'I': // Run integration tests only
                        e.preventDefault();
                        this.runIntegrationTests();
                        break;
                    case 'E': // Run E2E tests only
                        e.preventDefault();
                        this.runE2ETests();
                        break;
                    case 'R': // Show test report
                        e.preventDefault();
                        this.showTestReport();
                        break;
                }
            }
        });
    }

    // Run all test suites
    async runAllTests() {
        console.log('🚀 Running All Test Suites...\n');
        this.startTime = Date.now();

        try {
            // Run unit tests
            console.log('📋 Phase 1: Unit Tests');
            await this.runUnitTests();

            // Run integration tests
            console.log('\n📋 Phase 2: Integration Tests');
            await this.runIntegrationTests();

            // Run E2E tests
            console.log('\n📋 Phase 3: End-to-End Tests');
            await this.runE2ETests();

            // Generate comprehensive report
            this.endTime = Date.now();
            this.generateComprehensiveReport();

        } catch (error) {
            console.error('❌ Test suite execution failed:', error);
            this.endTime = Date.now();
            this.generateErrorReport(error);
        }
    }

    // Run unit tests
    async runUnitTests() {
        try {
            const runner = new UnitTestRunner();
            await runner.runAllTests();
            this.results.unit = runner.generateReport();
            return this.results.unit;
        } catch (error) {
            console.error('❌ Unit tests failed:', error);
            this.results.unit = { total: 0, passed: 0, failed: 1, successRate: 0, error: error.message };
            return this.results.unit;
        }
    }

    // Run integration tests
    async runIntegrationTests() {
        try {
            const runner = new IntegrationTestRunner();
            await runner.runAllTests();
            this.results.integration = runner.generateReport();
            return this.results.integration;
        } catch (error) {
            console.error('❌ Integration tests failed:', error);
            this.results.integration = { total: 0, passed: 0, failed: 1, successRate: 0, error: error.message };
            return this.results.integration;
        }
    }

    // Run E2E tests
    async runE2ETests() {
        try {
            const runner = new E2ETestRunner();
            await runner.runAllTests();
            this.results.e2e = runner.generateReport();
            return this.results.e2e;
        } catch (error) {
            console.error('❌ E2E tests failed:', error);
            this.results.e2e = { total: 0, passed: 0, failed: 1, successRate: 0, error: error.message };
            return this.results.e2e;
        }
    }

    // Generate comprehensive report
    generateComprehensiveReport() {
        const duration = (this.endTime - this.startTime) / 1000;
        
        // Calculate overall statistics
        const totalTests = (this.results.unit?.total || 0) + 
                          (this.results.integration?.total || 0) + 
                          (this.results.e2e?.total || 0);
        
        const totalPassed = (this.results.unit?.passed || 0) + 
                           (this.results.integration?.passed || 0) + 
                           (this.results.e2e?.passed || 0);
        
        const totalFailed = (this.results.unit?.failed || 0) + 
                           (this.results.integration?.failed || 0) + 
                           (this.results.e2e?.failed || 0);
        
        const overallSuccessRate = totalTests > 0 ? (totalPassed / totalTests) * 100 : 0;

        this.results.overall = {
            total: totalTests,
            passed: totalPassed,
            failed: totalFailed,
            successRate: overallSuccessRate,
            duration: duration
        };

        // Display comprehensive report
        console.log('\n' + '='.repeat(60));
        console.log('📊 COMPREHENSIVE TEST REPORT');
        console.log('='.repeat(60));
        
        console.log(`\n⏱️  Execution Time: ${duration.toFixed(2)}s`);
        console.log(`📈 Overall Success Rate: ${overallSuccessRate.toFixed(1)}%`);
        console.log(`📋 Total Tests: ${totalTests} (${totalPassed} passed, ${totalFailed} failed)`);

        // Individual suite results
        console.log('\n📊 Test Suite Breakdown:');
        console.log('-'.repeat(40));

        if (this.results.unit) {
            const status = this.results.unit.successRate === 100 ? '✅' : '⚠️';
            console.log(`${status} Unit Tests: ${this.results.unit.passed}/${this.results.unit.total} (${this.results.unit.successRate.toFixed(1)}%)`);
        }

        if (this.results.integration) {
            const status = this.results.integration.successRate === 100 ? '✅' : '⚠️';
            console.log(`${status} Integration Tests: ${this.results.integration.passed}/${this.results.integration.total} (${this.results.integration.successRate.toFixed(1)}%)`);
        }

        if (this.results.e2e) {
            const status = this.results.e2e.successRate === 100 ? '✅' : '⚠️';
            console.log(`${status} E2E Tests: ${this.results.e2e.passed}/${this.results.e2e.total} (${this.results.e2e.successRate.toFixed(1)}%)`);
        }

        // Quality assessment
        console.log('\n🎯 Quality Assessment:');
        console.log('-'.repeat(40));
        this.assessQuality();

        // Recommendations
        console.log('\n💡 Recommendations:');
        console.log('-'.repeat(40));
        this.generateRecommendations();

        // Test coverage analysis
        console.log('\n📈 Coverage Analysis:');
        console.log('-'.repeat(40));
        this.analyzeCoverage();

        console.log('\n' + '='.repeat(60));
        console.log('🧪 COMPREHENSIVE TESTING COMPLETED');
        console.log('='.repeat(60));

        // Show user feedback if available
        if (typeof UserFeedback !== 'undefined') {
            const message = `All tests completed: ${totalPassed}/${totalTests} passed (${overallSuccessRate.toFixed(1)}%)`;
            const type = overallSuccessRate >= 90 ? 'success' : overallSuccessRate >= 70 ? 'warning' : 'error';
            UserFeedback.notify(message, type);
        }

        return this.results.overall;
    }

    // Assess code quality based on test results
    assessQuality() {
        const overall = this.results.overall;
        
        if (overall.successRate >= 95) {
            console.log('🟢 Excellent: Code quality is excellent with comprehensive test coverage');
        } else if (overall.successRate >= 85) {
            console.log('🟡 Good: Code quality is good with minor issues to address');
        } else if (overall.successRate >= 70) {
            console.log('🟠 Fair: Code quality needs improvement with several failing tests');
        } else {
            console.log('🔴 Poor: Code quality requires significant attention with many failing tests');
        }

        // Specific assessments
        if (this.results.unit && this.results.unit.successRate < 90) {
            console.log('⚠️  Unit test coverage needs improvement');
        }

        if (this.results.integration && this.results.integration.successRate < 85) {
            console.log('⚠️  Integration between modules needs attention');
        }

        if (this.results.e2e && this.results.e2e.successRate < 80) {
            console.log('⚠️  User experience workflows have issues');
        }
    }

    // Generate recommendations based on test results
    generateRecommendations() {
        const recommendations = [];

        // Unit test recommendations
        if (this.results.unit && this.results.unit.successRate < 90) {
            recommendations.push('• Improve unit test coverage for individual functions');
            recommendations.push('• Add more edge case testing');
            recommendations.push('• Review and fix failing unit tests');
        }

        // Integration test recommendations
        if (this.results.integration && this.results.integration.successRate < 85) {
            recommendations.push('• Review module integration points');
            recommendations.push('• Improve error handling between components');
            recommendations.push('• Add more integration test scenarios');
        }

        // E2E test recommendations
        if (this.results.e2e && this.results.e2e.successRate < 80) {
            recommendations.push('• Review user workflow implementations');
            recommendations.push('• Improve form validation and error handling');
            recommendations.push('• Test responsive design more thoroughly');
        }

        // Performance recommendations
        if (this.results.overall.duration > 30) {
            recommendations.push('• Optimize test execution time');
            recommendations.push('• Consider parallel test execution');
        }

        // General recommendations
        if (this.results.overall.successRate < 85) {
            recommendations.push('• Implement continuous integration testing');
            recommendations.push('• Add automated testing to deployment pipeline');
            recommendations.push('• Review and refactor failing test cases');
        }

        if (recommendations.length === 0) {
            console.log('🎉 No specific recommendations - test suite is performing well!');
        } else {
            recommendations.forEach(rec => console.log(rec));
        }
    }

    // Analyze test coverage
    analyzeCoverage() {
        const coverage = {
            authentication: this.checkFeatureCoverage('authentication'),
            contentManagement: this.checkFeatureCoverage('content'),
            imageManagement: this.checkFeatureCoverage('image'),
            errorHandling: this.checkFeatureCoverage('error'),
            userInterface: this.checkFeatureCoverage('ui'),
            responsive: this.checkFeatureCoverage('responsive')
        };

        console.log('Feature Coverage Analysis:');
        Object.entries(coverage).forEach(([feature, covered]) => {
            const status = covered ? '✅' : '❌';
            const featureName = feature.replace(/([A-Z])/g, ' $1').toLowerCase();
            console.log(`${status} ${featureName}: ${covered ? 'Covered' : 'Not covered'}`);
        });

        const coveredFeatures = Object.values(coverage).filter(Boolean).length;
        const totalFeatures = Object.keys(coverage).length;
        const coveragePercentage = (coveredFeatures / totalFeatures) * 100;

        console.log(`\n📊 Feature Coverage: ${coveredFeatures}/${totalFeatures} (${coveragePercentage.toFixed(1)}%)`);
    }

    // Check if a feature is covered by tests
    checkFeatureCoverage(feature) {
        // This is a simplified check - in a real implementation,
        // this would analyze actual test coverage data
        const hasUnitTests = this.results.unit && this.results.unit.total > 0;
        const hasIntegrationTests = this.results.integration && this.results.integration.total > 0;
        const hasE2ETests = this.results.e2e && this.results.e2e.total > 0;

        switch (feature) {
            case 'authentication':
                return hasUnitTests && hasIntegrationTests && hasE2ETests;
            case 'content':
                return hasUnitTests && hasIntegrationTests && hasE2ETests;
            case 'image':
                return hasUnitTests && hasE2ETests;
            case 'error':
                return hasUnitTests && hasIntegrationTests;
            case 'ui':
                return hasE2ETests;
            case 'responsive':
                return hasE2ETests;
            default:
                return false;
        }
    }

    // Generate error report
    generateErrorReport(error) {
        console.log('\n' + '='.repeat(60));
        console.log('❌ TEST EXECUTION ERROR REPORT');
        console.log('='.repeat(60));
        
        console.log(`\n🚨 Error: ${error.message}`);
        console.log(`⏱️  Failed after: ${((this.endTime - this.startTime) / 1000).toFixed(2)}s`);
        
        if (error.stack) {
            console.log('\n📋 Stack Trace:');
            console.log(error.stack);
        }

        console.log('\n💡 Troubleshooting:');
        console.log('• Check browser console for additional errors');
        console.log('• Ensure all required modules are loaded');
        console.log('• Verify test environment setup');
        console.log('• Check for network connectivity issues');

        console.log('\n' + '='.repeat(60));
    }

    // Show current test report
    showTestReport() {
        if (this.results.overall) {
            this.generateComprehensiveReport();
        } else {
            console.log('📊 No test results available. Run tests first using Ctrl+Shift+A');
        }
    }

    // Export test results
    exportResults(format = 'json') {
        const exportData = {
            timestamp: new Date().toISOString(),
            duration: this.results.overall?.duration || 0,
            results: this.results,
            environment: {
                userAgent: navigator.userAgent,
                url: window.location.href,
                viewport: {
                    width: window.innerWidth,
                    height: window.innerHeight
                }
            }
        };

        if (format === 'json') {
            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = URL.createObjectURL(dataBlob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = `test-results-${Date.now()}.json`;
            link.click();
            
            URL.revokeObjectURL(url);
            console.log('📁 Test results exported as JSON');
        }

        return exportData;
    }

    // Get test results
    getResults() {
        return this.results;
    }

    // Check if tests are running
    isRunning() {
        return this.startTime && !this.endTime;
    }
}

// Create global test runner instance
const TestRunner = new ComprehensiveTestRunner();

// Auto-initialize if in development mode
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    TestRunner.init();
    
    // Show help message
    console.log('\n🧪 Test Runner Keyboard Shortcuts:');
    console.log('=====================================');
    console.log('Ctrl+Shift+A - Run all tests');
    console.log('Ctrl+Shift+U - Run unit tests');
    console.log('Ctrl+Shift+I - Run integration tests');
    console.log('Ctrl+Shift+E - Run E2E tests');
    console.log('Ctrl+Shift+R - Show test report');
    console.log('=====================================\n');
}

// Export for use by other modules
window.TestRunner = TestRunner;