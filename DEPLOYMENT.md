# MaxPro InfoTech Website - Deployment Guide

## Overview

This guide provides comprehensive instructions for deploying the MaxPro InfoTech website to various hosting platforms. The website is built as a static site with integrated content management capabilities.

## Prerequisites

- Node.js 14.0.0 or higher
- npm or yarn package manager
- Git (for version control)

## Build Process

### 1. Install Dependencies

```bash
npm install
```

### 2. Build for Production

```bash
npm run build
```

This command will:
- Clean the `dist` directory
- Process and minify HTML, CSS, and JavaScript files
- Optimize assets
- Generate sitemap and robots.txt
- Create platform-specific configuration files
- Generate build report

### 3. Preview Build

```bash
npm run preview
```

This starts a local server to preview the production build at `http://localhost:3001`.

## Deployment Options

### Option 1: Netlify (Recommended)

Netlify provides excellent support for static sites with form handling and edge functions.

#### Automatic Deployment

1. **Connect Repository:**
   - Go to [Netlify](https://netlify.com)
   - Click "New site from Git"
   - Connect your GitHub/GitLab repository

2. **Configure Build Settings:**
   ```
   Build command: npm run build
   Publish directory: dist
   ```

3. **Environment Variables:**
   - No environment variables required for basic deployment

#### Manual Deployment

```bash
npm run deploy:netlify
```

#### Netlify Configuration

The build process creates a `_redirects` file for proper routing:

```
/admin /admin/index.html 200
/* /index.html 200
```

### Option 2: Vercel

Vercel offers excellent performance with global CDN and serverless functions.

#### Automatic Deployment

1. **Connect Repository:**
   - Go to [Vercel](https://vercel.com)
   - Import your Git repository

2. **Configure Build Settings:**
   ```
   Framework Preset: Other
   Build Command: npm run build
   Output Directory: dist
   ```

#### Manual Deployment

```bash
npm run deploy:vercel
```

#### Vercel Configuration

The build process creates a `vercel.json` file with proper routing and headers.

### Option 3: GitHub Pages

GitHub Pages is free and integrates well with GitHub repositories.

#### Setup

1. **Enable GitHub Pages:**
   - Go to repository Settings
   - Scroll to Pages section
   - Select "Deploy from a branch"
   - Choose `gh-pages` branch

2. **Deploy:**
   ```bash
   npm run deploy:github
   ```

#### Custom Domain

To use a custom domain:

1. Add a `CNAME` file to the repository root:
   ```
   maxproinfotech.com
   ```

2. Configure DNS records:
   ```
   Type: CNAME
   Name: www
   Value: yourusername.github.io
   
   Type: A
   Name: @
   Value: 185.199.108.153
   Value: 185.199.109.153
   Value: 185.199.110.153
   Value: 185.199.111.153
   ```

### Option 4: Traditional Web Hosting

For shared hosting or VPS deployment.

#### Upload Files

1. Build the project:
   ```bash
   npm run build
   ```

2. Upload the `dist` folder contents to your web server's public directory (usually `public_html` or `www`).

#### Apache Configuration

The build process creates an `.htaccess` file with:
- GZIP compression
- Cache headers
- Security headers
- HTTPS redirect

#### Nginx Configuration

Create a server block configuration:

```nginx
server {
    listen 80;
    server_name maxproinfotech.com www.maxproinfotech.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name maxproinfotech.com www.maxproinfotech.com;
    
    root /var/www/maxproinfotech.com;
    index index.html;
    
    # SSL configuration
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    
    # Cache static assets
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # Admin area
    location /admin {
        try_files $uri $uri/ /admin/index.html;
    }
    
    # Main site
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Security headers
    add_header X-Content-Type-Options nosniff;
    add_header X-Frame-Options DENY;
    add_header X-XSS-Protection "1; mode=block";
}
```

## Environment Configuration

### Production Environment Variables

Create a `.env.production` file (if needed):

```env
NODE_ENV=production
SITE_URL=https://maxproinfotech.com
API_ENDPOINT=https://api.maxproinfotech.com
```

### Development vs Production

The website automatically detects the environment:

```javascript
const isProduction = window.location.hostname !== 'localhost';
const isDevelopment = window.location.hostname === 'localhost';
```

## Performance Optimization

### Build Optimizations

The build process includes:

1. **HTML Minification:**
   - Removes whitespace and comments
   - Compresses inline styles and scripts

2. **CSS Optimization:**
   - Removes comments and unnecessary whitespace
   - Combines selectors where possible

3. **JavaScript Minification:**
   - Removes comments and whitespace
   - Basic variable name shortening

4. **Asset Optimization:**
   - Adds cache-busting parameters
   - Optimizes file structure

### Runtime Optimizations

1. **Lazy Loading:**
   - Images load only when visible
   - Scripts load asynchronously

2. **Caching Strategy:**
   - Static assets cached for 1 year
   - HTML files cached for 1 hour

3. **Compression:**
   - GZIP compression enabled
   - Brotli compression (where supported)

## Security Considerations

### Content Security Policy

Add CSP headers for enhanced security:

```html
<meta http-equiv="Content-Security-Policy" content="
    default-src 'self';
    script-src 'self' 'unsafe-inline';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: https:;
    font-src 'self';
    connect-src 'self';
">
```

### Admin Area Protection

1. **Authentication Required:**
   - Admin area requires login
   - Sessions expire after 24 hours

2. **Access Control:**
   - Edit mode only available to authenticated users
   - Content changes require authentication

3. **Data Validation:**
   - All user input is sanitized
   - File uploads are validated

## Monitoring and Analytics

### Error Tracking

Add error tracking service:

```javascript
// Add to main.js
window.addEventListener('error', (event) => {
    // Send error to tracking service
    console.error('Global error:', event.error);
});
```

### Performance Monitoring

Monitor Core Web Vitals:

```javascript
// Add performance monitoring
if ('web-vital' in window) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        getCLS(console.log);
        getFID(console.log);
        getFCP(console.log);
        getLCP(console.log);
        getTTFB(console.log);
    });
}
```

## Backup and Recovery

### Content Backup

The system automatically creates backups:

1. **Local Storage Backup:**
   - Content changes backed up to localStorage
   - Maximum 5 backups retained

2. **Manual Backup:**
   - Export site data as JSON
   - Download backup files

### Recovery Process

1. **Restore from Backup:**
   ```javascript
   DataManager.restoreFromBackup(timestamp);
   ```

2. **Reset to Default:**
   ```javascript
   DataManager.resetToDefault();
   ```

## Troubleshooting

### Common Issues

1. **Build Fails:**
   - Check Node.js version (>=14.0.0)
   - Verify all dependencies are installed
   - Check for syntax errors in source files

2. **Assets Not Loading:**
   - Verify file paths in HTML
   - Check server configuration
   - Ensure proper MIME types

3. **Admin Login Issues:**
   - Check localStorage support
   - Verify authentication credentials
   - Clear browser cache

4. **Content Not Saving:**
   - Check browser console for errors
   - Verify localStorage availability
   - Check network connectivity

### Debug Mode

Enable debug mode for troubleshooting:

```javascript
// Add to URL parameters
?debug=true

// Or set in localStorage
localStorage.setItem('debug', 'true');
```

## Maintenance

### Regular Tasks

1. **Update Dependencies:**
   ```bash
   npm update
   ```

2. **Security Audit:**
   ```bash
   npm audit
   ```

3. **Performance Check:**
   - Run Lighthouse audit
   - Check Core Web Vitals
   - Monitor loading times

### Content Updates

1. **Via Admin Interface:**
   - Login to admin panel
   - Edit content directly
   - Changes saved automatically

2. **Via Code:**
   - Update `data/site-content.json`
   - Rebuild and redeploy

## Support

For deployment issues or questions:

1. Check the troubleshooting section
2. Review browser console for errors
3. Verify server configuration
4. Contact technical support

## Changelog

### Version 1.0.0
- Initial release
- Basic CMS functionality
- Multi-platform deployment support
- Performance optimizations
- Security enhancements

---

This deployment guide ensures your MaxPro InfoTech website is properly configured and optimized for production use across various hosting platforms.