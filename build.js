/**
 * Build Script for MaxPro InfoTech Website
 * Prepares the website for production deployment
 */

const fs = require('fs').promises;
const path = require('path');
const { execSync } = require('child_process');

class BuildSystem {
    constructor() {
        this.config = {
            sourceDir: '.',
            buildDir: 'dist',
            assetsDir: 'assets',
            scriptsDir: 'scripts',
            stylesDir: 'styles',
            adminDir: 'admin',
            dataDir: 'data',
            minifyJS: true,
            minifyCSS: true,
            optimizeImages: true,
            generateSitemap: true
        };

        this.buildStats = {
            startTime: Date.now(),
            filesProcessed: 0,
            totalSize: 0,
            compressedSize: 0
        };
    }

    // Main build process
    async build() {
        console.log('🚀 Starting build process...');
        
        try {
            // Clean build directory
            await this.cleanBuildDir();
            
            // Create build directory structure
            await this.createBuildStructure();
            
            // Copy and process files
            await this.copyStaticFiles();
            await this.processHTML();
            await this.processCSS();
            await this.processJavaScript();
            await this.processAssets();
            await this.processData();
            
            // Generate additional files
            await this.generateSitemap();
            await this.generateRobotsTxt();
            await this.generateManifest();
            
            // Create deployment files
            await this.createDeploymentFiles();
            
            // Generate build report
            this.generateBuildReport();
            
            console.log('✅ Build completed successfully!');
            
        } catch (error) {
            console.error('❌ Build failed:', error);
            process.exit(1);
        }
    }

    // Clean build directory
    async cleanBuildDir() {
        console.log('🧹 Cleaning build directory...');
        
        try {
            await fs.rmdir(this.config.buildDir, { recursive: true });
        } catch (error) {
            // Directory doesn't exist, which is fine
        }
        
        await fs.mkdir(this.config.buildDir, { recursive: true });
    }

    // Create build directory structure
    async createBuildStructure() {
        console.log('📁 Creating build structure...');
        
        const dirs = [
            this.config.assetsDir,
            this.config.scriptsDir,
            this.config.stylesDir,
            this.config.adminDir,
            this.config.dataDir,
            'assets/images',
            'assets/icons'
        ];

        for (const dir of dirs) {
            await fs.mkdir(path.join(this.config.buildDir, dir), { recursive: true });
        }
    }

    // Copy static files
    async copyStaticFiles() {
        console.log('📋 Copying static files...');
        
        const staticFiles = [
            'favicon.ico',
            'sw.js',
            '.htaccess'
        ];

        for (const file of staticFiles) {
            try {
                const sourcePath = path.join(this.config.sourceDir, file);
                const destPath = path.join(this.config.buildDir, file);
                
                await fs.copyFile(sourcePath, destPath);
                this.buildStats.filesProcessed++;
            } catch (error) {
                console.warn(`⚠️ Could not copy ${file}:`, error.message);
            }
        }
    }

    // Process HTML files
    async processHTML() {
        console.log('📄 Processing HTML files...');
        
        const htmlFiles = ['index.html', 'admin/index.html'];
        
        for (const file of htmlFiles) {
            const sourcePath = path.join(this.config.sourceDir, file);
            const destPath = path.join(this.config.buildDir, file);
            
            let content = await fs.readFile(sourcePath, 'utf8');
            
            // Minify HTML (basic minification)
            content = this.minifyHTML(content);
            
            // Update asset paths for production
            content = this.updateAssetPaths(content);
            
            // Add cache busting
            content = this.addCacheBusting(content);
            
            await fs.writeFile(destPath, content);
            this.buildStats.filesProcessed++;
        }
    }

    // Process CSS files
    async processCSS() {
        console.log('🎨 Processing CSS files...');
        
        const cssFiles = await this.getFilesInDirectory(this.config.stylesDir, '.css');
        
        for (const file of cssFiles) {
            const sourcePath = path.join(this.config.sourceDir, this.config.stylesDir, file);
            const destPath = path.join(this.config.buildDir, this.config.stylesDir, file);
            
            let content = await fs.readFile(sourcePath, 'utf8');
            
            if (this.config.minifyCSS) {
                content = this.minifyCSS(content);
            }
            
            await fs.writeFile(destPath, content);
            this.buildStats.filesProcessed++;
        }

        // Process admin CSS
        try {
            const adminCSSPath = path.join(this.config.sourceDir, 'admin/admin.css');
            const adminCSSDestPath = path.join(this.config.buildDir, 'admin/admin.css');
            
            let adminCSS = await fs.readFile(adminCSSPath, 'utf8');
            
            if (this.config.minifyCSS) {
                adminCSS = this.minifyCSS(adminCSS);
            }
            
            await fs.writeFile(adminCSSDestPath, adminCSS);
            this.buildStats.filesProcessed++;
        } catch (error) {
            console.warn('⚠️ Could not process admin CSS:', error.message);
        }
    }

    // Process JavaScript files
    async processJavaScript() {
        console.log('⚡ Processing JavaScript files...');
        
        const jsFiles = await this.getFilesInDirectory(this.config.scriptsDir, '.js');
        
        for (const file of jsFiles) {
            const sourcePath = path.join(this.config.sourceDir, this.config.scriptsDir, file);
            const destPath = path.join(this.config.buildDir, this.config.scriptsDir, file);
            
            let content = await fs.readFile(sourcePath, 'utf8');
            
            if (this.config.minifyJS) {
                content = this.minifyJS(content);
            }
            
            await fs.writeFile(destPath, content);
            this.buildStats.filesProcessed++;
        }

        // Process admin JavaScript
        try {
            const adminJSPath = path.join(this.config.sourceDir, 'admin/admin.js');
            const adminJSDestPath = path.join(this.config.buildDir, 'admin/admin.js');
            
            let adminJS = await fs.readFile(adminJSPath, 'utf8');
            
            if (this.config.minifyJS) {
                adminJS = this.minifyJS(adminJS);
            }
            
            await fs.writeFile(adminJSDestPath, adminJS);
            this.buildStats.filesProcessed++;
        } catch (error) {
            console.warn('⚠️ Could not process admin JS:', error.message);
        }
    }

    // Process assets
    async processAssets() {
        console.log('🖼️ Processing assets...');
        
        // Copy all assets
        await this.copyDirectory(
            path.join(this.config.sourceDir, this.config.assetsDir),
            path.join(this.config.buildDir, this.config.assetsDir)
        );
    }

    // Process data files
    async processData() {
        console.log('📊 Processing data files...');
        
        await this.copyDirectory(
            path.join(this.config.sourceDir, this.config.dataDir),
            path.join(this.config.buildDir, this.config.dataDir)
        );
    }

    // Generate sitemap
    async generateSitemap() {
        if (!this.config.generateSitemap) return;
        
        console.log('🗺️ Generating sitemap...');
        
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
    <url>
        <loc>https://maxproinfotech.com/</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>1.0</priority>
    </url>
    <url>
        <loc>https://maxproinfotech.com/#services</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>https://maxproinfotech.com/#about</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.8</priority>
    </url>
    <url>
        <loc>https://maxproinfotech.com/#portfolio</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.7</priority>
    </url>
    <url>
        <loc>https://maxproinfotech.com/#contact</loc>
        <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
        <changefreq>monthly</changefreq>
        <priority>0.6</priority>
    </url>
</urlset>`;

        await fs.writeFile(path.join(this.config.buildDir, 'sitemap.xml'), sitemap);
    }

    // Generate robots.txt
    async generateRobotsTxt() {
        console.log('🤖 Generating robots.txt...');
        
        const robots = `User-agent: *
Allow: /

# Sitemap
Sitemap: https://maxproinfotech.com/sitemap.xml

# Disallow admin area
Disallow: /admin/

# Disallow data files
Disallow: /data/`;

        await fs.writeFile(path.join(this.config.buildDir, 'robots.txt'), robots);
    }

    // Generate web app manifest
    async generateManifest() {
        console.log('📱 Generating web app manifest...');
        
        const manifest = {
            name: "MaxPro InfoTech",
            short_name: "MaxPro",
            description: "Professional IT Solutions and Services",
            start_url: "/",
            display: "standalone",
            background_color: "#ffffff",
            theme_color: "#007bff",
            icons: [
                {
                    src: "assets/images/icon-192.png",
                    sizes: "192x192",
                    type: "image/png"
                },
                {
                    src: "assets/images/icon-512.png",
                    sizes: "512x512",
                    type: "image/png"
                }
            ]
        };

        await fs.writeFile(
            path.join(this.config.buildDir, 'manifest.json'),
            JSON.stringify(manifest, null, 2)
        );
    }

    // Create deployment files
    async createDeploymentFiles() {
        console.log('🚀 Creating deployment files...');
        
        // Create .htaccess for Apache
        const htaccess = `# MaxPro InfoTech Website - Apache Configuration

# Enable compression
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Set cache headers
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
</IfModule>

# Security headers
<IfModule mod_headers.c>
    Header always set X-Content-Type-Options nosniff
    Header always set X-Frame-Options DENY
    Header always set X-XSS-Protection "1; mode=block"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>

# Redirect to HTTPS
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Custom error pages
ErrorDocument 404 /404.html
ErrorDocument 500 /500.html`;

        await fs.writeFile(path.join(this.config.buildDir, '.htaccess'), htaccess);

        // Create Netlify _redirects file
        const redirects = `# Netlify redirects
/admin /admin/index.html 200
/* /index.html 200`;

        await fs.writeFile(path.join(this.config.buildDir, '_redirects'), redirects);

        // Create Vercel configuration
        const vercelConfig = {
            version: 2,
            builds: [
                {
                    src: "**/*",
                    use: "@vercel/static"
                }
            ],
            routes: [
                {
                    src: "/admin",
                    dest: "/admin/index.html"
                },
                {
                    src: "/(.*)",
                    dest: "/index.html"
                }
            ],
            headers: [
                {
                    source: "/(.*)",
                    headers: [
                        {
                            key: "X-Content-Type-Options",
                            value: "nosniff"
                        },
                        {
                            key: "X-Frame-Options",
                            value: "DENY"
                        },
                        {
                            key: "X-XSS-Protection",
                            value: "1; mode=block"
                        }
                    ]
                }
            ]
        };

        await fs.writeFile(
            path.join(this.config.buildDir, 'vercel.json'),
            JSON.stringify(vercelConfig, null, 2)
        );
    }

    // Utility methods
    async getFilesInDirectory(dir, extension) {
        try {
            const files = await fs.readdir(path.join(this.config.sourceDir, dir));
            return files.filter(file => file.endsWith(extension));
        } catch (error) {
            return [];
        }
    }

    async copyDirectory(src, dest) {
        try {
            await fs.mkdir(dest, { recursive: true });
            const files = await fs.readdir(src);
            
            for (const file of files) {
                const srcPath = path.join(src, file);
                const destPath = path.join(dest, file);
                const stat = await fs.stat(srcPath);
                
                if (stat.isDirectory()) {
                    await this.copyDirectory(srcPath, destPath);
                } else {
                    await fs.copyFile(srcPath, destPath);
                    this.buildStats.filesProcessed++;
                }
            }
        } catch (error) {
            console.warn(`⚠️ Could not copy directory ${src}:`, error.message);
        }
    }

    // Minification methods (basic implementations)
    minifyHTML(html) {
        return html
            .replace(/\s+/g, ' ')
            .replace(/>\s+</g, '><')
            .trim();
    }

    minifyCSS(css) {
        return css
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\s+/g, ' ')
            .replace(/;\s*}/g, '}')
            .replace(/\s*{\s*/g, '{')
            .replace(/;\s*/g, ';')
            .trim();
    }

    minifyJS(js) {
        // Basic JS minification (remove comments and extra whitespace)
        return js
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/\/\/.*$/gm, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    updateAssetPaths(content) {
        // Update relative paths for production if needed
        return content;
    }

    addCacheBusting(content) {
        // Add version parameter to asset URLs
        const version = Date.now();
        return content
            .replace(/\.css"/g, `.css?v=${version}"`)
            .replace(/\.js"/g, `.js?v=${version}"`);
    }

    // Generate build report
    generateBuildReport() {
        const endTime = Date.now();
        const buildTime = (endTime - this.buildStats.startTime) / 1000;
        
        console.log('\n📊 Build Report');
        console.log('================');
        console.log(`Build Time: ${buildTime.toFixed(2)}s`);
        console.log(`Files Processed: ${this.buildStats.filesProcessed}`);
        console.log(`Build Directory: ${this.config.buildDir}`);
        console.log('\n✅ Ready for deployment!');
        
        // Create build info file
        const buildInfo = {
            buildTime: new Date().toISOString(),
            version: require('./package.json').version || '1.0.0',
            filesProcessed: this.buildStats.filesProcessed,
            buildDuration: buildTime
        };
        
        fs.writeFile(
            path.join(this.config.buildDir, 'build-info.json'),
            JSON.stringify(buildInfo, null, 2)
        );
    }
}

// Run build if called directly
if (require.main === module) {
    const builder = new BuildSystem();
    builder.build();
}

module.exports = BuildSystem;