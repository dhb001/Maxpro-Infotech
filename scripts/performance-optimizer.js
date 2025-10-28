/**
 * Performance Optimizer Module
 * Handles asset optimization, lazy loading, and caching strategies
 */

const PerformanceOptimizer = {
    // Configuration
    config: {
        lazyLoadOffset: 100, // pixels before element enters viewport
        imageQuality: 0.8,
        cacheVersion: '1.0.0',
        enableServiceWorker: true,
        compressionEnabled: true
    },

    // State
    state: {
        initialized: false,
        lazyImages: [],
        observer: null,
        loadedAssets: new Set(),
        criticalResourcesLoaded: false
    },

    // Initialize performance optimizations
    init() {
        if (this.state.initialized) return;

        console.log('Performance Optimizer - Initializing...');
        
        this.initLazyLoading();
        this.initAssetCaching();
        this.initCriticalResourceLoading();
        this.initImageOptimization();
        this.preloadCriticalAssets();
        
        this.state.initialized = true;
        console.log('Performance Optimizer - Ready');
    },

    // Initialize lazy loading for images and content
    initLazyLoading() {
        // Create intersection observer for lazy loading
        const observerOptions = {
            root: null,
            rootMargin: `${this.config.lazyLoadOffset}px`,
            threshold: 0.01
        };

        this.state.observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadLazyElement(entry.target);
                    this.state.observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Find and setup lazy loading for images
        this.setupLazyImages();
        
        // Setup lazy loading for other content
        this.setupLazyContent();
    },

    // Setup lazy loading for images
    setupLazyImages() {
        const images = document.querySelectorAll('img[data-src], img[src]');
        
        images.forEach(img => {
            // Convert regular images to lazy loading
            if (img.src && !img.dataset.src && !this.isCriticalImage(img)) {
                img.dataset.src = img.src;
                img.src = this.generatePlaceholder(img);
                img.classList.add('lazy-image');
            }
            
            // Observe lazy images
            if (img.dataset.src) {
                this.state.lazyImages.push(img);
                this.state.observer.observe(img);
            }
        });
    },

    // Setup lazy loading for other content
    setupLazyContent() {
        const lazyElements = document.querySelectorAll('[data-lazy]');
        
        lazyElements.forEach(element => {
            this.state.observer.observe(element);
        });
    },

    // Check if image is critical (above fold, logo, etc.)
    isCriticalImage(img) {
        // Check if image is in hero section or header
        const criticalSelectors = ['.hero', '.header', '.nav-brand'];
        
        return criticalSelectors.some(selector => {
            const container = img.closest(selector);
            return container !== null;
        });
    },

    // Generate placeholder for lazy images
    generatePlaceholder(img) {
        const width = img.width || 300;
        const height = img.height || 200;
        
        // Create a simple SVG placeholder
        const svg = `
            <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
                <rect width="100%" height="100%" fill="#f8f9fa"/>
                <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#6c757d" font-family="Arial, sans-serif" font-size="14">
                    Loading...
                </text>
            </svg>
        `;
        
        return `data:image/svg+xml;base64,${btoa(svg)}`;
    },

    // Load lazy element when it enters viewport
    loadLazyElement(element) {
        if (element.tagName === 'IMG') {
            this.loadLazyImage(element);
        } else {
            this.loadLazyContent(element);
        }
    },

    // Load lazy image
    loadLazyImage(img) {
        const src = img.dataset.src;
        if (!src) return;

        // Create new image to preload
        const newImg = new Image();
        
        newImg.onload = () => {
            // Add fade-in animation
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.3s ease';
            
            img.src = src;
            img.removeAttribute('data-src');
            img.classList.remove('lazy-image');
            img.classList.add('lazy-loaded');
            
            // Fade in
            setTimeout(() => {
                img.style.opacity = '1';
            }, 10);
            
            // Clean up after animation
            setTimeout(() => {
                img.style.removeProperty('opacity');
                img.style.removeProperty('transition');
            }, 350);
        };
        
        newImg.onerror = () => {
            console.warn('Failed to load lazy image:', src);
            img.classList.add('lazy-error');
        };
        
        newImg.src = src;
    },

    // Load lazy content
    loadLazyContent(element) {
        const content = element.dataset.lazy;
        if (content) {
            element.innerHTML = content;
            element.removeAttribute('data-lazy');
            element.classList.add('lazy-loaded');
        }
    },

    // Initialize asset caching strategies
    initAssetCaching() {
        // Set up cache headers for static assets
        this.setupCacheHeaders();
        
        // Initialize service worker for advanced caching
        if (this.config.enableServiceWorker && 'serviceWorker' in navigator) {
            this.initServiceWorker();
        }
        
        // Setup localStorage caching for dynamic content
        this.initLocalStorageCache();
    },

    // Setup cache headers (informational - actual headers set by server)
    setupCacheHeaders() {
        // This is informational for developers
        const cacheStrategies = {
            'styles/*.css': 'max-age=31536000, immutable', // 1 year
            'scripts/*.js': 'max-age=31536000, immutable', // 1 year
            'assets/images/*': 'max-age=2592000', // 30 days
            'data/*.json': 'max-age=3600', // 1 hour
            '*.html': 'max-age=0, must-revalidate' // No cache for HTML
        };
        
        console.log('Recommended cache headers:', cacheStrategies);
    },

    // Initialize service worker
    initServiceWorker() {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('Service Worker registered:', registration);
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    },

    // Initialize localStorage caching
    initLocalStorageCache() {
        // Cache site data and content
        this.cacheManager = {
            set(key, data, ttl = 3600000) { // 1 hour default TTL
                const item = {
                    data: data,
                    timestamp: Date.now(),
                    ttl: ttl
                };
                try {
                    localStorage.setItem(`maxpro_cache_${key}`, JSON.stringify(item));
                } catch (error) {
                    console.warn('Failed to cache data:', error);
                }
            },
            
            get(key) {
                try {
                    const item = localStorage.getItem(`maxpro_cache_${key}`);
                    if (!item) return null;
                    
                    const parsed = JSON.parse(item);
                    const now = Date.now();
                    
                    if (now - parsed.timestamp > parsed.ttl) {
                        localStorage.removeItem(`maxpro_cache_${key}`);
                        return null;
                    }
                    
                    return parsed.data;
                } catch (error) {
                    console.warn('Failed to retrieve cached data:', error);
                    return null;
                }
            },
            
            clear(pattern) {
                const keys = Object.keys(localStorage);
                keys.forEach(key => {
                    if (key.startsWith(`maxpro_cache_${pattern}`)) {
                        localStorage.removeItem(key);
                    }
                });
            }
        };
    },

    // Initialize critical resource loading
    initCriticalResourceLoading() {
        // Preload critical CSS
        this.preloadCSS([
            'styles/reset.css',
            'styles/main.css'
        ]);
        
        // Defer non-critical CSS
        this.deferCSS([
            'styles/responsive.css'
        ]);
        
        // Mark critical resources as loaded
        this.state.criticalResourcesLoaded = true;
    },

    // Preload CSS files
    preloadCSS(cssFiles) {
        cssFiles.forEach(href => {
            if (!this.state.loadedAssets.has(href)) {
                const link = document.createElement('link');
                link.rel = 'preload';
                link.as = 'style';
                link.href = href;
                link.onload = () => {
                    link.rel = 'stylesheet';
                    this.state.loadedAssets.add(href);
                };
                document.head.appendChild(link);
            }
        });
    },

    // Defer non-critical CSS
    deferCSS(cssFiles) {
        cssFiles.forEach(href => {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = href;
            link.media = 'print';
            link.onload = () => {
                link.media = 'all';
                this.state.loadedAssets.add(href);
            };
            document.head.appendChild(link);
        });
    },

    // Initialize image optimization
    initImageOptimization() {
        // Add responsive image support
        this.addResponsiveImageSupport();
        
        // Optimize existing images
        this.optimizeExistingImages();
    },

    // Add responsive image support
    addResponsiveImageSupport() {
        const images = document.querySelectorAll('img:not([srcset])');
        
        images.forEach(img => {
            if (this.shouldOptimizeImage(img)) {
                this.addResponsiveSources(img);
            }
        });
    },

    // Check if image should be optimized
    shouldOptimizeImage(img) {
        // Skip small images, icons, and already optimized images
        const skipSelectors = ['.logo', '.icon', '[data-no-optimize]'];
        return !skipSelectors.some(selector => img.matches(selector));
    },

    // Add responsive sources to image
    addResponsiveSources(img) {
        const src = img.src || img.dataset.src;
        if (!src) return;
        
        // Generate responsive image URLs (this would typically be done server-side)
        const sizes = [
            { width: 320, suffix: '_mobile' },
            { width: 768, suffix: '_tablet' },
            { width: 1200, suffix: '_desktop' }
        ];
        
        const srcset = sizes.map(size => {
            const optimizedSrc = this.generateOptimizedImageUrl(src, size.width);
            return `${optimizedSrc} ${size.width}w`;
        }).join(', ');
        
        img.srcset = srcset;
        img.sizes = '(max-width: 320px) 320px, (max-width: 768px) 768px, 1200px';
    },

    // Generate optimized image URL (placeholder - would be server-side)
    generateOptimizedImageUrl(src, width) {
        // In a real implementation, this would generate URLs for optimized images
        // For now, return original URL
        return src;
    },

    // Optimize existing images
    optimizeExistingImages() {
        const images = document.querySelectorAll('img');
        
        images.forEach(img => {
            // Add loading attribute for native lazy loading
            if (!img.hasAttribute('loading') && !this.isCriticalImage(img)) {
                img.loading = 'lazy';
            }
            
            // Add decoding attribute for better performance
            if (!img.hasAttribute('decoding')) {
                img.decoding = 'async';
            }
        });
    },

    // Preload critical assets
    preloadCriticalAssets() {
        const criticalAssets = [
            { href: 'assets/images/logo.png', as: 'image' },
            { href: 'assets/images/hero-bg.jpg', as: 'image' },
            { href: 'scripts/main.js', as: 'script' }
        ];
        
        criticalAssets.forEach(asset => {
            this.preloadAsset(asset.href, asset.as);
        });
    },

    // Preload individual asset
    preloadAsset(href, asType) {
        if (this.state.loadedAssets.has(href)) return;
        
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = href;
        link.as = asType;
        
        link.onload = () => {
            this.state.loadedAssets.add(href);
        };
        
        link.onerror = () => {
            console.warn('Failed to preload asset:', href);
        };
        
        document.head.appendChild(link);
    },

    // Minify CSS (client-side minification for dynamic content)
    minifyCSS(css) {
        return css
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
            .replace(/\s+/g, ' ') // Collapse whitespace
            .replace(/;\s*}/g, '}') // Remove unnecessary semicolons
            .replace(/\s*{\s*/g, '{') // Clean up braces
            .replace(/}\s*/g, '}')
            .replace(/;\s*/g, ';')
            .trim();
    },

    // Minify JavaScript (basic client-side minification)
    minifyJS(js) {
        return js
            .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
            .replace(/\/\/.*$/gm, '') // Remove line comments
            .replace(/\s+/g, ' ') // Collapse whitespace
            .replace(/;\s*}/g, '}') // Clean up
            .trim();
    },

    // Compress and cache dynamic content
    compressAndCache(key, data) {
        if (!this.config.compressionEnabled) {
            this.cacheManager.set(key, data);
            return;
        }
        
        try {
            // Simple compression using JSON stringify with reduced precision
            const compressed = JSON.stringify(data, (key, value) => {
                if (typeof value === 'number') {
                    return Math.round(value * 100) / 100; // Round to 2 decimal places
                }
                return value;
            });
            
            this.cacheManager.set(key, compressed);
        } catch (error) {
            console.warn('Failed to compress and cache data:', error);
            this.cacheManager.set(key, data);
        }
    },

    // Get performance metrics
    getPerformanceMetrics() {
        const metrics = {
            lazyImagesCount: this.state.lazyImages.length,
            loadedAssetsCount: this.state.loadedAssets.size,
            criticalResourcesLoaded: this.state.criticalResourcesLoaded,
            cacheSize: this.getCacheSize(),
            loadTimes: this.getLoadTimes()
        };
        
        return metrics;
    },

    // Get cache size
    getCacheSize() {
        let size = 0;
        for (let key in localStorage) {
            if (key.startsWith('maxpro_cache_')) {
                size += localStorage[key].length;
            }
        }
        return size;
    },

    // Get load times using Performance API
    getLoadTimes() {
        if (!window.performance) return null;
        
        const navigation = performance.getEntriesByType('navigation')[0];
        const paint = performance.getEntriesByType('paint');
        
        return {
            domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
            loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
            firstPaint: paint.find(p => p.name === 'first-paint')?.startTime || 0,
            firstContentfulPaint: paint.find(p => p.name === 'first-contentful-paint')?.startTime || 0
        };
    },

    // Clean up resources
    cleanup() {
        if (this.state.observer) {
            this.state.observer.disconnect();
        }
        
        this.state.lazyImages = [];
        this.state.loadedAssets.clear();
    }
};

// Auto-initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => PerformanceOptimizer.init());
} else {
    PerformanceOptimizer.init();
}

// Export for use by other modules
window.PerformanceOptimizer = PerformanceOptimizer;