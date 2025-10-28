/**
 * Service Worker for MaxPro InfoTech Website
 * Handles caching strategies and offline functionality
 */

const CACHE_NAME = 'maxpro-v1.0.0';
const STATIC_CACHE = 'maxpro-static-v1.0.0';
const DYNAMIC_CACHE = 'maxpro-dynamic-v1.0.0';

// Assets to cache immediately
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/styles/reset.css',
    '/styles/main.css',
    '/styles/responsive.css',
    '/scripts/main.js',
    '/scripts/auth-manager.js',
    '/scripts/data-manager.js',
    '/scripts/content-editor.js',
    '/scripts/image-manager.js',
    '/scripts/navigation.js',
    '/scripts/content-loader.js',
    '/scripts/performance-optimizer.js',
    '/assets/images/logo.png',
    '/assets/images/favicon.ico'
];

// Cache strategies for different resource types
const CACHE_STRATEGIES = {
    // Cache first, then network (for static assets)
    'cache-first': [
        /\.css$/,
        /\.js$/,
        /\.(png|jpg|jpeg|gif|svg|ico|webp)$/,
        /\.(woff|woff2|ttf|eot)$/
    ],
    
    // Network first, then cache (for dynamic content)
    'network-first': [
        /\.html$/,
        /\.json$/,
        /\/api\//
    ],
    
    // Stale while revalidate (for frequently updated content)
    'stale-while-revalidate': [
        /\/data\//,
        /\/admin\//
    ]
};

// Install event - cache static assets
self.addEventListener('install', event => {
    console.log('Service Worker: Installing...');
    
    event.waitUntil(
        caches.open(STATIC_CACHE)
            .then(cache => {
                console.log('Service Worker: Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => {
                console.log('Service Worker: Static assets cached');
                return self.skipWaiting();
            })
            .catch(error => {
                console.error('Service Worker: Failed to cache static assets', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
    console.log('Service Worker: Activating...');
    
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => {
                        // Delete old caches
                        if (cacheName !== STATIC_CACHE && cacheName !== DYNAMIC_CACHE) {
                            console.log('Service Worker: Deleting old cache', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: Activated');
                return self.clients.claim();
            })
    );
});

// Fetch event - handle requests with appropriate caching strategy
self.addEventListener('fetch', event => {
    const request = event.request;
    const url = new URL(request.url);
    
    // Skip non-GET requests
    if (request.method !== 'GET') {
        return;
    }
    
    // Skip chrome-extension and other non-http requests
    if (!url.protocol.startsWith('http')) {
        return;
    }
    
    // Determine caching strategy
    const strategy = getCacheStrategy(request.url);
    
    switch (strategy) {
        case 'cache-first':
            event.respondWith(cacheFirst(request));
            break;
        case 'network-first':
            event.respondWith(networkFirst(request));
            break;
        case 'stale-while-revalidate':
            event.respondWith(staleWhileRevalidate(request));
            break;
        default:
            event.respondWith(networkFirst(request));
    }
});

// Determine cache strategy based on URL
function getCacheStrategy(url) {
    for (const [strategy, patterns] of Object.entries(CACHE_STRATEGIES)) {
        if (patterns.some(pattern => pattern.test(url))) {
            return strategy;
        }
    }
    return 'network-first'; // Default strategy
}

// Cache first strategy - check cache first, then network
async function cacheFirst(request) {
    try {
        // Try to get from cache first
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // If not in cache, fetch from network
        const networkResponse = await fetch(request);
        
        // Cache the response for future use
        if (networkResponse.ok) {
            const cache = await caches.open(STATIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.error('Cache first strategy failed:', error);
        
        // Try to return cached version as fallback
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline page or error response
        return getOfflineResponse(request);
    }
}

// Network first strategy - try network first, then cache
async function networkFirst(request) {
    try {
        // Try network first
        const networkResponse = await fetch(request);
        
        // Cache successful responses
        if (networkResponse.ok) {
            const cache = await caches.open(DYNAMIC_CACHE);
            cache.put(request, networkResponse.clone());
        }
        
        return networkResponse;
    } catch (error) {
        console.log('Network failed, trying cache:', error);
        
        // If network fails, try cache
        const cachedResponse = await caches.match(request);
        if (cachedResponse) {
            return cachedResponse;
        }
        
        // Return offline response
        return getOfflineResponse(request);
    }
}

// Stale while revalidate strategy - return cache immediately, update in background
async function staleWhileRevalidate(request) {
    const cache = await caches.open(DYNAMIC_CACHE);
    
    // Get cached version immediately
    const cachedResponse = await cache.match(request);
    
    // Fetch fresh version in background
    const fetchPromise = fetch(request).then(networkResponse => {
        if (networkResponse.ok) {
            cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    }).catch(error => {
        console.log('Background fetch failed:', error);
    });
    
    // Return cached version immediately, or wait for network if no cache
    return cachedResponse || fetchPromise;
}

// Get offline response for failed requests
function getOfflineResponse(request) {
    const url = new URL(request.url);
    
    // Return appropriate offline response based on request type
    if (request.headers.get('accept').includes('text/html')) {
        // Return offline HTML page
        return new Response(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Offline - MaxPro InfoTech</title>
                <style>
                    body { font-family: Arial, sans-serif; text-align: center; padding: 50px; }
                    .offline-message { max-width: 500px; margin: 0 auto; }
                    .offline-icon { font-size: 4rem; margin-bottom: 1rem; }
                </style>
            </head>
            <body>
                <div class="offline-message">
                    <div class="offline-icon">📡</div>
                    <h1>You're Offline</h1>
                    <p>It looks like you're not connected to the internet. Please check your connection and try again.</p>
                    <button onclick="window.location.reload()">Try Again</button>
                </div>
            </body>
            </html>
        `, {
            status: 200,
            headers: { 'Content-Type': 'text/html' }
        });
    }
    
    if (request.headers.get('accept').includes('application/json')) {
        // Return offline JSON response
        return new Response(JSON.stringify({
            error: 'offline',
            message: 'You are currently offline'
        }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' }
        });
    }
    
    // Return generic offline response
    return new Response('Offline', {
        status: 503,
        statusText: 'Service Unavailable'
    });
}

// Handle background sync for offline actions
self.addEventListener('sync', event => {
    console.log('Service Worker: Background sync triggered', event.tag);
    
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

// Perform background sync operations
async function doBackgroundSync() {
    try {
        // Sync any pending data or actions
        console.log('Service Worker: Performing background sync');
        
        // This would typically sync offline form submissions, content changes, etc.
        // For now, just log that sync is working
        
        return Promise.resolve();
    } catch (error) {
        console.error('Background sync failed:', error);
        throw error;
    }
}

// Handle push notifications (if needed in future)
self.addEventListener('push', event => {
    console.log('Service Worker: Push notification received');
    
    const options = {
        body: event.data ? event.data.text() : 'New update available',
        icon: '/assets/images/logo.png',
        badge: '/assets/images/favicon.ico',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'View Update',
                icon: '/assets/images/icons/view.png'
            },
            {
                action: 'close',
                title: 'Close',
                icon: '/assets/images/icons/close.png'
            }
        ]
    };
    
    event.waitUntil(
        self.registration.showNotification('MaxPro InfoTech', options)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', event => {
    console.log('Service Worker: Notification clicked');
    
    event.notification.close();
    
    if (event.action === 'explore') {
        // Open the app
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});

// Message handler for communication with main thread
self.addEventListener('message', event => {
    console.log('Service Worker: Message received', event.data);
    
    if (event.data && event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'GET_VERSION') {
        event.ports[0].postMessage({ version: CACHE_NAME });
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
        event.waitUntil(
            caches.keys().then(cacheNames => {
                return Promise.all(
                    cacheNames.map(cacheName => caches.delete(cacheName))
                );
            })
        );
    }
});

console.log('Service Worker: Script loaded');