/**
 * Content Loader Module for MaxPro InfoTech Website
 * Handles dynamic content loading from JSON data files
 */

const ContentLoader = {
    // Module configuration
    config: {
        dataPath: './data/',
        defaultLang: 'en',
        cacheTimeout: 300000 // 5 minutes
    },

    // Module state
    state: {
        isLoaded: false,
        currentLang: 'en',
        cache: new Map(),
        loadingPromises: new Map()
    },

    // Content data
    data: {
        siteContent: null,
        metadata: null
    },

    // Initialize content loader
    init() {
        this.detectLanguage();
        this.loadInitialContent();
        
        console.log('Content Loader module initialized');
    },

    // Detect user language preference
    detectLanguage() {
        // Check URL parameter first
        const urlParams = new URLSearchParams(window.location.search);
        const langParam = urlParams.get('lang');
        
        if (langParam) {
            this.state.currentLang = langParam;
            return;
        }
        
        // Check localStorage
        const savedLang = localStorage.getItem('maxpro-language');
        if (savedLang) {
            this.state.currentLang = savedLang;
            return;
        }
        
        // Check browser language
        const browserLang = navigator.language.split('-')[0];
        this.state.currentLang = browserLang || this.config.defaultLang;
    },

    // Load initial content
    async loadInitialContent() {
        try {
            // Load main site content
            await this.loadSiteContent();
            
            // Populate the page with content
            this.populateContent();
            
            this.state.isLoaded = true;
            
            // Dispatch content loaded event
            document.dispatchEvent(new CustomEvent('contentloader:loaded', {
                detail: { data: this.data.siteContent }
            }));
            
            console.log('Initial content loaded successfully');
            
        } catch (error) {
            console.error('Failed to load initial content:', error);
            this.handleLoadError(error);
        }
    },

    // Load site content from JSON
    async loadSiteContent() {
        const cacheKey = `site-content-${this.state.currentLang}`;
        
        // Check cache first
        if (this.state.cache.has(cacheKey)) {
            const cached = this.state.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.config.cacheTimeout) {
                this.data.siteContent = cached.data;
                return;
            }
        }
        
        // Check if already loading
        if (this.state.loadingPromises.has(cacheKey)) {
            this.data.siteContent = await this.state.loadingPromises.get(cacheKey);
            return;
        }
        
        // Load from file
        const loadPromise = this.fetchJSON(`${this.config.dataPath}site-content.json`);
        this.state.loadingPromises.set(cacheKey, loadPromise);
        
        try {
            const content = await loadPromise;
            
            // Cache the result
            this.state.cache.set(cacheKey, {
                data: content,
                timestamp: Date.now()
            });
            
            this.data.siteContent = content;
            
        } finally {
            this.state.loadingPromises.delete(cacheKey);
        }
    },

    // Fetch JSON data with error handling
    async fetchJSON(url) {
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
            
        } catch (error) {
            console.error(`Failed to fetch ${url}:`, error);
            
            // Return fallback content
            return this.getFallbackContent();
        }
    },

    // Get fallback content when loading fails
    getFallbackContent() {
        return {
            metadata: {
                title: "MaxPro InfoTech",
                description: "Professional IT Solutions and Services",
                version: "1.0.0"
            },
            header: {
                logo: "assets/images/logo.png",
                navigation: [
                    { label: "Home", url: "#home" },
                    { label: "Services", url: "#services" },
                    { label: "About", url: "#about" },
                    { label: "Portfolio", url: "#portfolio" },
                    { label: "Contact", url: "#contact" }
                ],
                contactInfo: {
                    phone: "+1-234-567-8900",
                    email: "info@maxproinfotech.com"
                }
            },
            hero: {
                backgroundImage: "assets/images/hero-bg.jpg",
                headline: "Professional IT Solutions",
                subtext: "Empowering businesses with cutting-edge technology",
                ctaButton: {
                    text: "Get Started",
                    url: "#contact"
                }
            },
            services: [
                {
                    id: "web-development",
                    title: "Web Development",
                    description: "Custom web solutions for your business",
                    icon: "assets/icons/web-dev.svg",
                    features: ["Responsive Design", "SEO Optimized", "Fast Loading"]
                },
                {
                    id: "mobile-apps",
                    title: "Mobile Applications",
                    description: "Native and cross-platform mobile apps",
                    icon: "assets/icons/mobile-app.svg",
                    features: ["iOS & Android", "User-Friendly", "Scalable"]
                },
                {
                    id: "cloud-services",
                    title: "Cloud Services",
                    description: "Secure and scalable cloud infrastructure",
                    icon: "assets/icons/cloud.svg",
                    features: ["AWS & Azure", "24/7 Support", "Cost-Effective"]
                }
            ],
            about: {
                title: "About MaxPro InfoTech",
                description: "Leading IT service provider with years of experience in delivering innovative technology solutions to businesses worldwide.",
                image: "assets/images/about-us.jpg",
                stats: [
                    { label: "Projects Completed", value: "500+" },
                    { label: "Happy Clients", value: "200+" },
                    { label: "Years Experience", value: "10+" },
                    { label: "Team Members", value: "50+" }
                ]
            },
            footer: {
                copyright: "© 2024 MaxPro InfoTech. All rights reserved.",
                socialLinks: [
                    { platform: "facebook", url: "https://facebook.com/maxpro", icon: "fab fa-facebook" },
                    { platform: "twitter", url: "https://twitter.com/maxpro", icon: "fab fa-twitter" },
                    { platform: "linkedin", url: "https://linkedin.com/company/maxpro", icon: "fab fa-linkedin" },
                    { platform: "instagram", url: "https://instagram.com/maxpro", icon: "fab fa-instagram" }
                ]
            }
        };
    },

    // Populate page content
    populateContent() {
        if (!this.data.siteContent) return;
        
        this.populateMetadata();
        this.populateHeader();
        this.populateHero();
        this.populateServices();
        this.populateAbout();
        this.populateFooter();
    },

    // Populate page metadata
    populateMetadata() {
        const { metadata } = this.data.siteContent;
        if (!metadata) return;
        
        if (metadata.title) {
            document.title = metadata.title;
        }
        
        if (metadata.description) {
            let metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) {
                metaDesc.setAttribute('content', metadata.description);
            }
        }
    },

    // Populate header content
    populateHeader() {
        const { header } = this.data.siteContent;
        if (!header) return;
        
        // Update logo
        if (header.logo) {
            const logoImg = document.querySelector('.nav-brand .logo');
            if (logoImg) {
                logoImg.src = header.logo;
                logoImg.alt = this.data.siteContent.metadata?.title || 'Logo';
            }
        }
        
        // Update navigation (if needed - currently static in HTML)
        // This could be expanded for dynamic navigation
    },

    // Populate hero section
    populateHero() {
        const { hero } = this.data.siteContent;
        if (!hero) return;
        
        const heroSection = document.querySelector('.hero');
        if (!heroSection) return;
        
        // Update background image
        if (hero.backgroundImage) {
            heroSection.style.backgroundImage = `url('${hero.backgroundImage}')`;
        }
        
        // Update headline
        if (hero.headline) {
            const title = heroSection.querySelector('.hero-title');
            if (title) title.textContent = hero.headline;
        }
        
        // Update subtext
        if (hero.subtext) {
            const subtitle = heroSection.querySelector('.hero-subtitle');
            if (subtitle) subtitle.textContent = hero.subtext;
        }
        
        // Update CTA button
        if (hero.ctaButton) {
            const ctaBtn = heroSection.querySelector('.btn-primary');
            if (ctaBtn) {
                ctaBtn.textContent = hero.ctaButton.text;
                ctaBtn.href = hero.ctaButton.url;
            }
        }
    },

    // Populate services section
    populateServices() {
        const { services } = this.data.siteContent;
        if (!services || !Array.isArray(services)) return;
        
        const servicesGrid = document.querySelector('.services-grid');
        if (!servicesGrid) return;
        
        servicesGrid.innerHTML = '';
        
        services.forEach(service => {
            const serviceCard = this.createServiceCard(service);
            servicesGrid.appendChild(serviceCard);
        });
    },

    // Create service card element
    createServiceCard(service) {
        const card = document.createElement('div');
        card.className = 'service-card fade-in';
        card.setAttribute('data-service-id', service.id);
        
        card.innerHTML = `
            <div class="service-icon">
                <img src="${service.icon}" alt="${service.title} icon" onerror="this.style.display='none'">
            </div>
            <h3 class="service-title">${service.title}</h3>
            <p class="service-description">${service.description}</p>
            ${service.features ? `
                <ul class="service-features">
                    ${service.features.map(feature => `<li>${feature}</li>`).join('')}
                </ul>
            ` : ''}
        `;
        
        return card;
    },

    // Populate about section
    populateAbout() {
        const { about } = this.data.siteContent;
        if (!about) return;
        
        // Update title
        if (about.title) {
            const title = document.querySelector('.about .section-title');
            if (title) title.textContent = about.title;
        }
        
        // Update description
        if (about.description) {
            const description = document.querySelector('.about-description');
            if (description) description.textContent = about.description;
        }
        
        // Update image
        if (about.image) {
            const img = document.querySelector('.about-image img');
            if (img) {
                img.src = about.image;
                img.alt = about.title || 'About us';
            }
        }
        
        // Update stats
        if (about.stats) {
            this.populateStats(about.stats);
        }
    },

    // Populate stats
    populateStats(stats) {
        const statsContainer = document.querySelector('.about-stats');
        if (!statsContainer) return;
        
        statsContainer.innerHTML = '';
        
        stats.forEach(stat => {
            const statElement = document.createElement('div');
            statElement.className = 'stat-item';
            statElement.innerHTML = `
                <div class="stat-value">${stat.value}</div>
                <div class="stat-label">${stat.label}</div>
            `;
            statsContainer.appendChild(statElement);
        });
    },

    // Populate footer
    populateFooter() {
        const { footer } = this.data.siteContent;
        if (!footer) return;
        
        // Update copyright
        if (footer.copyright) {
            const copyright = document.querySelector('.copyright');
            if (copyright) copyright.textContent = footer.copyright;
        }
        
        // Update social links
        if (footer.socialLinks) {
            this.populateSocialLinks(footer.socialLinks);
        }
    },

    // Populate social links
    populateSocialLinks(socialLinks) {
        const socialContainer = document.querySelector('.social-links');
        if (!socialContainer) return;
        
        socialContainer.innerHTML = '';
        
        socialLinks.forEach(link => {
            const socialLink = document.createElement('a');
            socialLink.href = link.url;
            socialLink.target = '_blank';
            socialLink.rel = 'noopener noreferrer';
            socialLink.className = 'social-link';
            socialLink.setAttribute('aria-label', `Follow us on ${link.platform}`);
            
            if (link.icon) {
                socialLink.innerHTML = `<i class="${link.icon}"></i>`;
            } else {
                socialLink.textContent = link.platform;
            }
            
            socialContainer.appendChild(socialLink);
        });
    },

    // Handle loading errors
    handleLoadError(error) {
        console.error('Content loading error:', error);
        
        // Show user-friendly error message
        if (window.MaxProApp && typeof window.MaxProApp.showNotification === 'function') {
            window.MaxProApp.showNotification(
                'Some content may not be up to date. Please refresh the page.',
                'warning'
            );
        }
        
        // Use fallback content
        this.data.siteContent = this.getFallbackContent();
        this.populateContent();
    },

    // Public API methods
    async reloadContent() {
        this.state.cache.clear();
        await this.loadInitialContent();
    },

    async switchLanguage(lang) {
        this.state.currentLang = lang;
        localStorage.setItem('maxpro-language', lang);
        await this.reloadContent();
    },

    getContent() {
        return this.data.siteContent;
    },

    isContentLoaded() {
        return this.state.isLoaded;
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => ContentLoader.init());
} else {
    ContentLoader.init();
}

// Export for use by other modules
window.ContentLoader = ContentLoader;