/**
 * Deployment Test Script
 * Tests the built website for deployment readiness
 */

const fs = require('fs').promises;
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

class DeploymentTest {
    constructor() {
        this.config = {
            buildDir: 'dist',
            testPort: 3002,
            testTimeout: 30000
        };

        this.testResults = [];
    }

    // Run all deployment tests
    async runTests() {
        console.log('🧪 Running Deployment Tests...');

        try {
            // Test 1: Check build directory exists
            await this.testBuildDirectory();

            // Test 2: Check required files
            await this.testRequiredFiles();

            // Test 3: Validate HTML files
            await this.testHTMLFiles();

            // Test 4: Check asset files
            await this.testAssetFiles();

            // Test 5: Test local server
            await this.testLocalServer();

            // Test 6: Check file sizes
            await this.testFileSizes();

            // Test 7: Validate configuration files
            await this.testConfigFiles();

            // Generate test report
            this.generateTestReport();

        } catch (error) {
            console.error('❌ Deployment tests failed:', error);
            process.exit(1);
        }
    }

    // Test build directory exists
    async testBuildDirectory() {
        const testName = 'Build Directory';
        console.log(`📁 Testing ${testName}...`);

        try {
            const stats = await fs.stat(this.config.buildDir);
            
            if (!stats.isDirectory()) {
                throw new Error('Build directory is not a directory');
            }

            this.addTestResult(testName, true, 'Build directory exists');
        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    }

    // Test required files exist
    async testRequiredFiles() {
        const testName = 'Required Files';
        console.log(`📄 Testing ${testName}...`);

        const requiredFiles = [
            'index.html',
            'admin/index.html',
            'data/site-content.json',
            'sitemap.xml',
            'robots.txt',
            'manifest.json'
        ];

        let missingFiles = [];

        for (const file of requiredFiles) {
            try {
                await fs.access(path.join(this.config.buildDir, file));
            } catch (error) {
                missingFiles.push(file);
            }
        }

        if (missingFiles.length === 0) {
            this.addTestResult(testName, true, 'All required files present');
        } else {
            this.addTestResult(testName, false, `Missing files: ${missingFiles.join(', ')}`);
        }
    }

    // Test HTML files are valid
    async testHTMLFiles() {
        const testName = 'HTML Validation';
        console.log(`🌐 Testing ${testName}...`);

        const htmlFiles = ['index.html', 'admin/index.html'];
        let errors = [];

        for (const file of htmlFiles) {
            try {
                const filePath = path.join(this.config.buildDir, file);
                const content = await fs.readFile(filePath, 'utf8');

                // Basic HTML validation
                if (!content.includes('<!DOCTYPE html>')) {
                    errors.push(`${file}: Missing DOCTYPE`);
                }

                if (!content.includes('<html')) {
                    errors.push(`${file}: Missing html tag`);
                }

                if (!content.includes('<head>')) {
                    errors.push(`${file}: Missing head tag`);
                }

                if (!content.includes('<body>')) {
                    errors.push(`${file}: Missing body tag`);
                }

                // Check for required meta tags
                if (!content.includes('<meta charset=')) {
                    errors.push(`${file}: Missing charset meta tag`);
                }

                if (!content.includes('<meta name="viewport"')) {
                    errors.push(`${file}: Missing viewport meta tag`);
                }

            } catch (error) {
                errors.push(`${file}: ${error.message}`);
            }
        }

        if (errors.length === 0) {
            this.addTestResult(testName, true, 'HTML files are valid');
        } else {
            this.addTestResult(testName, false, errors.join('; '));
        }
    }

    // Test asset files
    async testAssetFiles() {
        const testName = 'Asset Files';
        console.log(`🖼️ Testing ${testName}...`);

        try {
            // Check if assets directory exists
            const assetsDir = path.join(this.config.buildDir, 'assets');
            await fs.access(assetsDir);

            // Check if styles directory exists
            const stylesDir = path.join(this.config.buildDir, 'styles');
            await fs.access(stylesDir);

            // Check if scripts directory exists
            const scriptsDir = path.join(this.config.buildDir, 'scripts');
            await fs.access(scriptsDir);

            this.addTestResult(testName, true, 'Asset directories exist');
        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    }

    // Test local server
    async testLocalServer() {
        const testName = 'Local Server';
        console.log(`🌐 Testing ${testName}...`);

        return new Promise((resolve) => {
            const server = http.createServer((req, res) => {
                const filePath = path.join(this.config.buildDir, req.url === '/' ? 'index.html' : req.url);
                
                fs.readFile(filePath)
                    .then(content => {
                        res.writeHead(200);
                        res.end(content);
                    })
                    .catch(() => {
                        res.writeHead(404);
                        res.end('Not Found');
                    });
            });

            server.listen(this.config.testPort, () => {
                // Test server response
                http.get(`http://localhost:${this.config.testPort}`, (res) => {
                    if (res.statusCode === 200) {
                        this.addTestResult(testName, true, 'Local server responds correctly');
                    } else {
                        this.addTestResult(testName, false, `Server returned status ${res.statusCode}`);
                    }
                    
                    server.close();
                    resolve();
                }).on('error', (error) => {
                    this.addTestResult(testName, false, error.message);
                    server.close();
                    resolve();
                });
            });

            // Timeout after 10 seconds
            setTimeout(() => {
                this.addTestResult(testName, false, 'Server test timeout');
                server.close();
                resolve();
            }, 10000);
        });
    }

    // Test file sizes
    async testFileSizes() {
        const testName = 'File Sizes';
        console.log(`📊 Testing ${testName}...`);

        try {
            const indexPath = path.join(this.config.buildDir, 'index.html');
            const indexStats = await fs.stat(indexPath);
            
            // Check if index.html is reasonable size (not empty, not too large)
            if (indexStats.size < 1000) {
                this.addTestResult(testName, false, 'index.html is too small (< 1KB)');
                return;
            }

            if (indexStats.size > 1000000) { // 1MB
                this.addTestResult(testName, false, 'index.html is too large (> 1MB)');
                return;
            }

            this.addTestResult(testName, true, `Files are reasonable size (index.html: ${(indexStats.size / 1024).toFixed(1)}KB)`);
        } catch (error) {
            this.addTestResult(testName, false, error.message);
        }
    }

    // Test configuration files
    async testConfigFiles() {
        const testName = 'Configuration Files';
        console.log(`⚙️ Testing ${testName}...`);

        const configFiles = [
            { file: 'sitemap.xml', contains: ['<urlset', '<url>', '<loc>'] },
            { file: 'robots.txt', contains: ['User-agent:', 'Sitemap:'] },
            { file: 'manifest.json', contains: ['"name":', '"start_url":'] }
        ];

        let errors = [];

        for (const config of configFiles) {
            try {
                const filePath = path.join(this.config.buildDir, config.file);
                const content = await fs.readFile(filePath, 'utf8');

                for (const requiredContent of config.contains) {
                    if (!content.includes(requiredContent)) {
                        errors.push(`${config.file}: Missing ${requiredContent}`);
                    }
                }
            } catch (error) {
                errors.push(`${config.file}: ${error.message}`);
            }
        }

        if (errors.length === 0) {
            this.addTestResult(testName, true, 'Configuration files are valid');
        } else {
            this.addTestResult(testName, false, errors.join('; '));
        }
    }

    // Add test result
    addTestResult(testName, passed, message) {
        const result = {
            name: testName,
            passed: passed,
            message: message,
            timestamp: Date.now()
        };

        this.testResults.push(result);

        const status = passed ? '✅' : '❌';
        console.log(`${status} ${testName}: ${message}`);
    }

    // Generate test report
    generateTestReport() {
        const totalTests = this.testResults.length;
        const passedTests = this.testResults.filter(r => r.passed).length;
        const failedTests = totalTests - passedTests;

        console.log('\n📊 Deployment Test Report');
        console.log('==========================');
        console.log(`Total Tests: ${totalTests}`);
        console.log(`Passed: ${passedTests}`);
        console.log(`Failed: ${failedTests}`);
        console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

        if (failedTests > 0) {
            console.log('\n❌ Failed Tests:');
            this.testResults
                .filter(r => !r.passed)
                .forEach(result => {
                    console.log(`  - ${result.name}: ${result.message}`);
                });
            
            console.log('\n🚨 Deployment not recommended - fix issues first');
            process.exit(1);
        } else {
            console.log('\n✅ All tests passed - ready for deployment!');
        }
    }
}

// Run tests if called directly
if (require.main === module) {
    const tester = new DeploymentTest();
    tester.runTests();
}

module.exports = DeploymentTest;