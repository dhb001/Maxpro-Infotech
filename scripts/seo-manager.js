/**
 * SEO Manager Module
 * Handles SEO optimization, meta tags, structured data, and sitemap generation
 */

const SEOManager = {
    // Configuration
    config: {
        siteName: 'MaxPro InfoTech',
        siteUrl: 'https://maxproinfotech.com',
        defaultDescription: 'Professional IT Solutions and Services - Empowering businesses with cutting-edge technology',
        defaultKeywords: 'IT services, web development, technology solutions, software development, digital transformation',
        defaultAuthor: 'MaxPro InfoTech',
        twitterHandle: '@maxproinfotech',
        facebookAppId: '',
        organizationSchema: {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            'name': 'MaxPro InfoTech',
            'url': 'https://maxproinfotech.com',
            'logo': 'https://maxproinfotech.com/assets/images/logo.png',
            'description': 'Professional IT Solutions and Services',
            'address': {
                '@type': 'PostalAddress',
                'addressCountry': 'US'
            },
            'contactPoint': {
                '@type': 'ContactPoint',
                'telephone': '+1-234-567-8900',
                'contactType': 'customer service',
                'email': 'info@maxproinfotech.com'
            },
            'sameAs': [
                'https://facebook.com/maxproinfotech',
                'https://twitter.com/maxproinfotech',
                'https://linkedin.com/company/maxproinfotech'
            ]
        }
    },

    // State
    state: {
        initialized: false,
        currentPage: 'home',
        structuredDataAdded: false,
        sitemapGenerated: false
    },

    // Initialize SEO manager
    init() {
        if (this.state.initialized) return;

        console.log('SEO Manager - Initializing...');
        
        this.setupBasicSEO();
        this.addStructuredData();
        this.setupOpenGraph();
        this.setupTwitterCards();
        this.addCanonicalLinks();
        this.setupRobotsMeta();
        this.generateSitemap();
        this.setupAnalytics();
        
        this.state.initialized = true;
        console.log('SEO Manager - Ready');
    },

    // Setup basic SEO meta tags
    setupBasicSEO() {
        // Ensure viewport meta tag exists
        this.ensureMetaTag('viewport', 'width=device-width, initial-scale=1.0');
        
        // Add charset if not present
        if (!document.querySelector('meta[charset]')) {
            const charset = document.createElement('meta');
            charset.setAttribute('charset', 'UTF-8');
            document.head.insertBefore(charset, document.head.firstChild);
        }
        
        // Add description meta tag
        this.ensureMetaTag('description', this.config.defaultDescription);
        
        // Add keywords meta tag
        this.ensureMetaTag('keywords', this.config.defaultKeywords);
        
        // Add author meta tag
        this.ensureMetaTag('author', this.config.defaultAuthor);
        
        // Add language meta tag
        this.ensureMetaTag('language', 'en');
        
        // Add theme color for mobile browsers
        this.ensureMetaTag('theme-color', '#007bff');
        
        // Add mobile web app meta tags
        this.ensureMetaTag('mobile-web-app-capable', 'yes');
        this.ensureMetaTag('apple-mobile-web-app-capable', 'yes');
        this.ensureMetaTag('apple-mobile-web-app-status-bar-style', 'default');
        this.ensureMetaTag('apple-mobile-web-app-title', this.config.siteName);
    },

    // Ensure meta tag exists with given name and content
    ensureMetaTag(name, content) {
        let meta = document.querySelector(`meta[name="${name}"]`);
        if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute('name', name);
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
    },

    // Add structured data (JSON-LD)
    addStructuredData() {
        if (this.state.structuredDataAdded) return;
        
        // Add organization schema
        this.addJSONLD(this.config.organizationSchema);
        
        // Add website schema
        const websiteSchema = {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            'name': this.config.siteName,
            'url': this.config.siteUrl,
            'description': this.config.defaultDescription,
            'potentialAction': {
                '@type': 'SearchAction',
                'target': {
                    '@type': 'EntryPoint',
                    'urlTemplate': this.config.siteUrl + '/?search={search_term_string}'
                },
                'query-input': 'required name=search_term_string'
            }
        };
        this.addJSONLD(websiteSchema);
        
        // Add breadcrumb schema
        const breadcrumbSchema = this.generateBreadcrumbSchema();
        if (breadcrumbSchema) {
            this.addJSONLD(breadcrumbSchema);
        }
        
        // Add service schemas for each service
        this.addServiceSchemas();
        
        this.state.structuredDataAdded = true;
    },

    // Add JSON-LD structured data
    addJSONLD(data) {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.textContent = JSON.stringify(data, null, 2);
        document.head.appendChild(script);
    },

    // Generate breadcrumb schema
    generateBreadcrumbSchema() {
        const breadcrumbs = this.getBreadcrumbs();
        if (breadcrumbs.length <= 1) return null;
        
        return {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            'itemListElement': breadcrumbs.map((crumb, index) => ({
                '@type': 'ListItem',
                'position': index + 1,
                'name': crumb.name,
                'item': crumb.url
            }))
        };
    },

    // Get breadcrumbs for current page
    getBreadcrumbs() {
        const breadcrumbs = [
            { name: 'Home', url: this.config.siteUrl }
        ];
        
        // Add current section if not home
        if (this.state.currentPage !== 'home') {
            const sectionName = this.getSectionName(this.state.currentPage);
            breadcrumbs.push({
                name: sectionName,
                url: `${this.config.siteUrl}#${this.state.currentPage}`
            });
        }
        
        return breadcrumbs;
    },

    // Get human-readable section name
    getSectionName(sectionId) {
        const sectionNames = {
            'services': 'Our Services',
            'about': 'About Us',
            'portfolio': 'Portfolio',
            'contact': 'Contact Us'
        };
        
        return sectionNames[sectionId] || sectionId.charAt(0).toUpperCase() + sectionId.slice(1);
    },

    // Add service schemas
    addServiceSchemas() {
        // This would typically be populated from dynamic data
        const services = [
            {
                name: 'Web Development',
                description: 'Custom web solutions for your business',
                provider: this.config.organizationSchema
            },
            {
                name: 'Mobile App Development',
                description: 'Native and cross-platform mobile applications',
                provider: this.config.organizationSchema
            },
            {
                name: 'Cloud Solutions',
                description: 'Scalable cloud infrastructure and services',
                provider: this.config.organizationSchema
            }
        ];
        
        services.forEach(service => {
            const serviceSchema = {
                '@context': 'https://schema.org',
                '@type': 'Service',
                'name': service.name,
                'description': service.description,
                'provider': service.provider,
                'serviceType': 'IT Services'
            };
            
            this.addJSONLD(serviceSchema);
        });
    },

    // Setup Open Graph meta tags
    setupOpenGraph() {
        this.ensureMetaProperty('og:type', 'website');
        this.ensureMetaProperty('og:site_name', this.config.siteName);
        this.ensureMetaProperty('og:title', document.title);
        this.ensureMetaProperty('og:description', this.config.defaultDescription);
        this.ensureMetaProperty('og:url', window.location.href);
        this.ensureMetaProperty('og:image', `${this.config.siteUrl}/assets/images/og-image.jpg`);
        this.ensureMetaProperty('og:image:width', '1200');
        this.ensureMetaProperty('og:image:height', '630');
        this.ensureMetaProperty('og:image:alt', `${this.config.siteName} - Professional IT Solutions`);
        this.ensureMetaProperty('og:locale', 'en_US');
        
        if (this.config.facebookAppId) {
            this.ensureMetaProperty('fb:app_id', this.config.facebookAppId);
        }
    },

    // Setup Twitter Card meta tags
    setupTwitterCards() {
        this.ensureMetaTag('twitter:card', 'summary_large_image');
        this.ensureMetaTag('twitter:site', this.config.twitterHandle);
        this.ensureMetaTag('twitter:creator', this.config.twitterHandle);
        this.ensureMetaTag('twitter:title', document.title);
        this.ensureMetaTag('twitter:description', this.config.defaultDescription);
        this.ensureMetaTag('twitter:image', `${this.config.siteUrl}/assets/images/twitter-card.jpg`);
        this.ensureMetaTag('twitter:image:alt', `${this.config.siteName} - Professional IT Solutions`);
    },

    // Ensure meta property exists
    ensureMetaProperty(property, content) {
        let meta = document.querySelector(`meta[property="${property}"]`);
        if (!meta) {
            meta = document.createElement('meta');
            meta.setAttribute('property', property);
            document.head.appendChild(meta);
        }
        meta.setAttribute('content', content);
    },

    // Add canonical links
    addCanonicalLinks() {
        // Add canonical link
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            document.head.appendChild(canonical);
        }
        canonical.setAttribute('href', window.location.href.split('#')[0]);
        
        // Add alternate language links (if multilingual)
        this.addAlternateLanguageLinks();
    },

    // Add alternate language links
    addAlternateLanguageLinks() {
        const languages = [
            { code: 'en', url: this.config.siteUrl },
            // Add more languages as needed
        ];
        
        languages.forEach(lang => {
            let alternate = document.querySelector(`link[hreflang="${lang.code}"]`);
            if (!alternate) {
                alternate = document.createElement('link');
                alternate.setAttribute('rel', 'alternate');
                alternate.setAttribute('hreflang', lang.code);
                document.head.appendChild(alternate);
            }
            alternate.setAttribute('href', lang.url);
        });
    },

    // Setup robots meta tag
    setupRobotsMeta() {
        // Default robots directive
        this.ensureMetaTag('robots', 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1');
        
        // Add specific directives for different pages
        if (window.location.pathname.includes('/admin/')) {
            this.ensureMetaTag('robots', 'noindex, nofollow');
        }
    },

    // Generate sitemap
    generateSitemap() {
        if (this.state.sitemapGenerated) return;
        
        const sitemap = this.createSitemapXML();
        
        // Store sitemap in localStorage for development
        // In production, this would be generated server-side
        localStorage.setItem('maxpro_sitemap', sitemap);
        
        // Add sitemap link to head
        let sitemapLink = document.querySelector('link[rel="sitemap"]');
        if (!sitemapLink) {
            sitemapLink = document.createElement('link');
            sitemapLink.setAttribute('rel', 'sitemap');
            sitemapLink.setAttribute('type', 'application/xml');
            sitemapLink.setAttribute('href', '/sitemap.xml');
            document.head.appendChild(sitemapLink);
        }
        
        this.state.sitemapGenerated = true;
    },

    // Create sitemap XML
    createSitemapXML() {
        const pages = [
            { url: '/', priority: '1.0', changefreq: 'weekly' },
            { url: '/#services', priority: '0.8', changefreq: 'monthly' },
            { url: '/#about', priority: '0.7', changefreq: 'monthly' },
            { url: '/#portfolio', priority: '0.8', changefreq: 'weekly' },
            { url: '/#contact', priority: '0.6', changefreq: 'monthly' }
        ];
        
        const lastmod = new Date().toISOString().split('T')[0];
        
        let sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n';
        sitemap += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
        
        pages.forEach(page => {
            sitemap += '  <url>\n';
            sitemap += `    <loc>${this.config.siteUrl}${page.url}</loc>\n`;
            sitemap += `    <lastmod>${lastmod}</lastmod>\n`;
            sitemap += `    <changefreq>${page.changefreq}</changefreq>\n`;
            sitemap += `    <priority>${page.priority}</priority>\n`;
            sitemap += '  </url>\n';
        });
        
        sitemap += '</urlset>';
        
        return sitemap;
    },

    // Setup analytics (placeholder for Google Analytics, etc.)
    setupAnalytics() {
        // Add Google Analytics if tracking ID is provided
        const trackingId = 'GA_TRACKING_ID'; // Replace with actual tracking ID
        
        if (trackingId && trackingId !== 'GA_TRACKING_ID') {
            this.addGoogleAnalytics(trackingId);
        }
        
        // Add Google Search Console verification
        this.addSearchConsoleVerification();
    },

    // Add Google Analytics
    addGoogleAnalytics(trackingId) {
        // Global site tag (gtag.js)
        const gtagScript = document.createElement('script');
        gtagScript.async = true;
        gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${trackingId}`;
        document.head.appendChild(gtagScript);
        
        const gtagConfig = document.createElement('script');
        gtagConfig.textContent = `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${trackingId}');
        `;
        document.head.appendChild(gtagConfig);
    },

    // Add Google Search Console verification
    addSearchConsoleVerification() {
        const verificationCode = 'SEARCH_CONSOLE_VERIFICATION'; // Replace with actual code
        
        if (verificationCode && verificationCode !== 'SEARCH_CONSOLE_VERIFICATION') {
            this.ensureMetaTag('google-site-verification', verificationCode);
        }
    },

    // Update SEO for current page/section
    updateSEOForSection(sectionId) {
        this.state.currentPage = sectionId;
        
        const sectionData = this.getSectionSEOData(sectionId);
        
        // Update title
        document.title = sectionData.title;
        
        // Update meta description
        this.ensureMetaTag('description', sectionData.description);
        
        // Update Open Graph
        this.ensureMetaProperty('og:title', sectionData.title);
        this.ensureMetaProperty('og:description', sectionData.description);
        this.ensureMetaProperty('og:url', `${this.config.siteUrl}#${sectionId}`);
        
        // Update Twitter Cards
        this.ensureMetaTag('twitter:title', sectionData.title);
        this.ensureMetaTag('twitter:description', sectionData.description);
        
        // Update canonical URL
        const canonical = document.querySelector('link[rel="canonical"]');
        if (canonical) {
            canonical.setAttribute('href', `${this.config.siteUrl}#${sectionId}`);
        }
        
        // Update breadcrumb schema
        const breadcrumbSchema = this.generateBreadcrumbSchema();
        if (breadcrumbSchema) {
            // Remove old breadcrumb schema
            const oldBreadcrumb = document.querySelector('script[type="application/ld+json"]');
            if (oldBreadcrumb && oldBreadcrumb.textContent.includes('BreadcrumbList')) {
                oldBreadcrumb.remove();
            }
            
            // Add new breadcrumb schema
            this.addJSONLD(breadcrumbSchema);
        }
    },

    // Get SEO data for specific section
    getSectionSEOData(sectionId) {
        const sectionSEO = {
            'home': {
                title: `${this.config.siteName} - Professional IT Solutions`,
                description: this.config.defaultDescription
            },
            'services': {
                title: `Our Services - ${this.config.siteName}`,
                description: 'Comprehensive IT services including web development, mobile apps, cloud solutions, and digital transformation services.'
            },
            'about': {
                title: `About Us - ${this.config.siteName}`,
                description: 'Learn about MaxPro InfoTech - a leading IT service provider with years of experience in delivering innovative technology solutions.'
            },
            'portfolio': {
                title: `Portfolio - ${this.config.siteName}`,
                description: 'Explore our portfolio of successful projects and achievements in web development, mobile apps, and IT solutions.'
            },
            'contact': {
                title: `Contact Us - ${this.config.siteName}`,
                description: 'Get in touch with MaxPro InfoTech for your next IT project. Professional consultation and support available.'
            }
        };
        
        return sectionSEO[sectionId] || sectionSEO['home'];
    },

    // Get current SEO metrics
    getSEOMetrics() {
        return {
            title: document.title,
            description: document.querySelector('meta[name="description"]')?.content || '',
            keywords: document.querySelector('meta[name="keywords"]')?.content || '',
            canonicalUrl: document.querySelector('link[rel="canonical"]')?.href || '',
            ogTitle: document.querySelector('meta[property="og:title"]')?.content || '',
            ogDescription: document.querySelector('meta[property="og:description"]')?.content || '',
            structuredDataCount: document.querySelectorAll('script[type="application/ld+json"]').length,
            hasRobotsMeta: !!document.querySelector('meta[name="robots"]'),
            hasSitemap: !!document.querySelector('link[rel="sitemap"]')
        };
    },

    // Validate SEO implementation
    validateSEO() {
        const issues = [];
        
        // Check title
        if (!document.title || document.title.length < 30 || document.title.length > 60) {
            issues.push('Title should be between 30-60 characters');
        }
        
        // Check meta description
        const description = document.querySelector('meta[name="description"]')?.content;
        if (!description || description.length < 120 || description.length > 160) {
            issues.push('Meta description should be between 120-160 characters');
        }
        
        // Check headings structure
        const h1Count = document.querySelectorAll('h1').length;
        if (h1Count !== 1) {
            issues.push(`Page should have exactly one H1 tag (found ${h1Count})`);
        }
        
        // Check images alt text
        const imagesWithoutAlt = document.querySelectorAll('img:not([alt])').length;
        if (imagesWithoutAlt > 0) {
            issues.push(`${imagesWithoutAlt} images missing alt text`);
        }
        
        // Check internal links
        const internalLinks = document.querySelectorAll('a[href^="#"], a[href^="/"]').length;
        if (internalLinks < 3) {
            issues.push('Consider adding more internal links for better SEO');
        }
        
        return {
            isValid: issues.length === 0,
            issues: issues,
            score: Math.max(0, 100 - (issues.length * 10))
        };
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => SEOManager.init());
} else {
    SEOManager.init();
}

// Listen for section changes to update SEO
document.addEventListener('maxpro:sectionchange', (event) => {
    SEOManager.updateSEOForSection(event.detail.section);
});

// Export for use by other modules
window.SEOManager = SEOManager;