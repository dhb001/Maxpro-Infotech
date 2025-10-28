/**
 * Sitemap Generator
 * Generates XML sitemap for the website
 */

const SitemapGenerator = {
    // Configuration
    config: {
        baseUrl: 'https://maxproinfotech.com',
        defaultChangefreq: 'monthly',
        defaultPriority: '0.5'
    },

    // Generate sitemap XML
    generate() {
        const pages = this.getPages();
        const xml = this.createSitemapXML(pages);
        
        return xml;
    },

    // Get all pages/sections
    getPages() {
        const lastmod = new Date().toISOString().split('T')[0];
        
        return [
            {
                loc: '/',
                lastmod: lastmod,
                changefreq: 'weekly',
                priority: '1.0'
            },
            {
                loc: '/#services',
                lastmod: lastmod,
                changefreq: 'monthly',
                priority: '0.8'
            },
            {
                loc: '/#about',
                lastmod: lastmod,
                changefreq: 'monthly',
                priority: '0.7'
            },
            {
                loc: '/#portfolio',
                lastmod: lastmod,
                changefreq: 'weekly',
                priority: '0.8'
            },
            {
                loc: '/#contact',
                lastmod: lastmod,
                changefreq: 'monthly',
                priority: '0.6'
            }
        ];
    },

    // Create XML sitemap
    createSitemapXML(pages) {
        let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
        xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
        
        pages.forEach(page => {
            xml += '  <url>\n';
            xml += `    <loc>${this.config.baseUrl}${page.loc}</loc>\n`;
            xml += `    <lastmod>${page.lastmod}</lastmod>\n`;
            xml += `    <changefreq>${page.changefreq}</changefreq>\n`;
            xml += `    <priority>${page.priority}</priority>\n`;
            xml += '  </url>\n';
        });
        
        xml += '</urlset>';
        
        return xml;
    },

    // Save sitemap to file (for development)
    save() {
        const xml = this.generate();
        
        // Create blob and download link
        const blob = new Blob([xml], { type: 'application/xml' });
        const url = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = 'sitemap.xml';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);
        
        console.log('Sitemap generated and downloaded');
    }
};

// Export for use by other modules
window.SitemapGenerator = SitemapGenerator;