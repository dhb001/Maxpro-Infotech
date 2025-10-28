/**
 * Image Manager Module
 * Handles image upload, replacement, and management with drag-and-drop support
 */

const ImageManager = {
    // Configuration
    config: {
        maxFileSize: 5 * 1024 * 1024, // 5MB
        allowedTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
        uploadPath: 'assets/images/',
        thumbnailSize: 200,
        compressionQuality: 0.8,
        maxWidth: 1920,
        maxHeight: 1080,
        responsiveBreakpoints: [
            { name: 'mobile', width: 480 },
            { name: 'tablet', width: 768 },
            { name: 'desktop', width: 1200 }
        ],
        webpSupport: true,
        autoOptimize: true
    },

    // State
    state: {
        isEditMode: false,
        dragCounter: 0,
        activeUpload: null,
        uploadQueue: [],
        previewModal: null
    },

    // Initialize image manager
    init() {
        this.createImageStyles();
        this.bindEvents();
        console.log('Image Manager initialized');
    },

    // Create CSS styles for image management
    createImageStyles() {
        const style = document.createElement('style');
        style.textContent = `
            /* Image Manager Styles */
            .image-editable {
                position: relative;
                cursor: pointer;
                transition: all 0.3s ease;
                border-radius: 4px;
                overflow: hidden;
            }
            
            .image-editable:hover {
                transform: scale(1.02);
                box-shadow: 0 4px 15px rgba(0, 123, 255, 0.3);
            }
            
            .image-editable::before {
                content: '📷 Click to replace';
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(0, 123, 255, 0.9);
                color: white;
                padding: 8px 16px;
                border-radius: 20px;
                font-size: 14px;
                font-weight: 500;
                opacity: 0;
                transition: opacity 0.3s ease;
                pointer-events: none;
                z-index: 10;
                white-space: nowrap;
            }
            
            .image-editable:hover::before {
                opacity: 1;
            }
            
            .image-editable::after {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 123, 255, 0.1);
                opacity: 0;
                transition: opacity 0.3s ease;
                pointer-events: none;
            }
            
            .image-editable:hover::after {
                opacity: 1;
            }
            
            .image-drag-over {
                border: 3px dashed var(--primary-color) !important;
                background: rgba(0, 123, 255, 0.1) !important;
            }
            
            .image-upload-modal {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 10000;
                opacity: 0;
                transition: opacity 0.3s ease;
            }
            
            .image-upload-modal.show {
                opacity: 1;
            }
            
            .image-upload-dialog {
                background: white;
                border-radius: 12px;
                max-width: 600px;
                width: 90%;
                max-height: 80vh;
                overflow-y: auto;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                transform: scale(0.9);
                transition: transform 0.3s ease;
            }
            
            .image-upload-modal.show .image-upload-dialog {
                transform: scale(1);
            }
            
            .image-upload-header {
                padding: 24px 24px 0 24px;
                border-bottom: 1px solid #eee;
            }
            
            .image-upload-header h3 {
                margin: 0 0 8px 0;
                color: var(--text-primary);
                font-size: 24px;
                font-weight: 600;
            }
            
            .image-upload-header p {
                margin: 0 0 20px 0;
                color: var(--text-secondary);
                font-size: 14px;
            }
            
            .image-upload-content {
                padding: 24px;
            }
            
            .image-drop-zone {
                border: 2px dashed #ddd;
                border-radius: 8px;
                padding: 40px 20px;
                text-align: center;
                background: #f8f9fa;
                transition: all 0.3s ease;
                cursor: pointer;
                margin-bottom: 20px;
            }
            
            .image-drop-zone:hover,
            .image-drop-zone.drag-over {
                border-color: var(--primary-color);
                background: rgba(0, 123, 255, 0.05);
            }
            
            .image-drop-zone.drag-over {
                border-style: solid;
                background: rgba(0, 123, 255, 0.1);
            }
            
            .drop-zone-icon {
                font-size: 48px;
                color: #adb5bd;
                margin-bottom: 16px;
                transition: color 0.3s ease;
            }
            
            .image-drop-zone:hover .drop-zone-icon,
            .image-drop-zone.drag-over .drop-zone-icon {
                color: var(--primary-color);
            }
            
            .drop-zone-text {
                font-size: 18px;
                font-weight: 500;
                color: var(--text-primary);
                margin-bottom: 8px;
            }
            
            .drop-zone-subtext {
                font-size: 14px;
                color: var(--text-secondary);
                margin-bottom: 20px;
            }
            
            .file-input-wrapper {
                position: relative;
                display: inline-block;
            }
            
            .file-input {
                position: absolute;
                opacity: 0;
                width: 100%;
                height: 100%;
                cursor: pointer;
            }
            
            .file-input-btn {
                background: var(--primary-color);
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                transition: background-color 0.2s ease;
            }
            
            .file-input-btn:hover {
                background: #0056b3;
            }
            
            .image-preview-section {
                margin-top: 20px;
                padding-top: 20px;
                border-top: 1px solid #eee;
            }
            
            .image-preview {
                display: flex;
                gap: 20px;
                align-items: flex-start;
            }
            
            .preview-image {
                max-width: 200px;
                max-height: 200px;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            }
            
            .preview-details {
                flex: 1;
            }
            
            .preview-filename {
                font-weight: 600;
                color: var(--text-primary);
                margin-bottom: 8px;
                word-break: break-all;
            }
            
            .preview-info {
                font-size: 14px;
                color: var(--text-secondary);
                margin-bottom: 4px;
            }
            
            .preview-size {
                font-size: 14px;
                color: var(--text-secondary);
            }
            
            .image-validation-error {
                background: #f8d7da;
                color: #721c24;
                padding: 12px 16px;
                border-radius: 6px;
                margin-bottom: 16px;
                border: 1px solid #f5c6cb;
            }
            
            .image-upload-actions {
                padding: 0 24px 24px 24px;
                display: flex;
                gap: 12px;
                justify-content: flex-end;
                border-top: 1px solid #eee;
                padding-top: 20px;
            }
            
            .upload-btn {
                background: var(--success-color);
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                transition: background-color 0.2s ease;
            }
            
            .upload-btn:hover {
                background: #218838;
            }
            
            .upload-btn:disabled {
                background: #6c757d;
                cursor: not-allowed;
            }
            
            .cancel-btn {
                background: #6c757d;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 6px;
                font-weight: 500;
                cursor: pointer;
                transition: background-color 0.2s ease;
            }
            
            .cancel-btn:hover {
                background: #5a6268;
            }
            
            .upload-progress {
                margin-top: 16px;
                padding: 16px;
                background: #f8f9fa;
                border-radius: 6px;
                border: 1px solid #dee2e6;
            }
            
            .progress-bar {
                width: 100%;
                height: 8px;
                background: #e9ecef;
                border-radius: 4px;
                overflow: hidden;
                margin-bottom: 8px;
            }
            
            .progress-fill {
                height: 100%;
                background: var(--primary-color);
                transition: width 0.3s ease;
                border-radius: 4px;
            }
            
            .progress-text {
                font-size: 14px;
                color: var(--text-secondary);
                text-align: center;
            }
            
            .image-comparison {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 20px;
                margin-top: 20px;
                padding-top: 20px;
                border-top: 1px solid #eee;
            }
            
            .comparison-side {
                text-align: center;
            }
            
            .comparison-side h4 {
                margin: 0 0 12px 0;
                font-size: 16px;
                font-weight: 600;
                color: var(--text-primary);
            }
            
            .comparison-image {
                max-width: 100%;
                max-height: 150px;
                border-radius: 6px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            }
            
            .image-upload-status {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 12px 20px;
                border-radius: 6px;
                color: white;
                font-weight: 500;
                z-index: 10001;
                transform: translateX(100%);
                transition: transform 0.3s ease;
                max-width: 300px;
            }
            
            .image-upload-status.show {
                transform: translateX(0);
            }
            
            .image-upload-status.uploading {
                background: var(--warning-color);
                color: #212529;
            }
            
            .image-upload-status.success {
                background: var(--success-color);
            }
            
            .image-upload-status.error {
                background: var(--danger-color);
            }
            
            @media (max-width: 768px) {
                .image-upload-dialog {
                    width: 95%;
                    margin: 20px;
                }
                
                .image-comparison {
                    grid-template-columns: 1fr;
                    gap: 16px;
                }
                
                .image-preview {
                    flex-direction: column;
                    align-items: center;
                    text-align: center;
                }
                
                .preview-image {
                    max-width: 150px;
                    max-height: 150px;
                }
            }
        `;
        document.head.appendChild(style);
    },

    // Bind event listeners
    bindEvents() {
        // Listen for edit mode changes
        document.addEventListener('contenteditor:enabled', () => {
            this.enableImageEditMode();
        });

        document.addEventListener('contenteditor:disabled', () => {
            this.disableImageEditMode();
        });

        // Listen for authentication changes
        document.addEventListener('auth:login', () => {
            this.state.isEditMode = false; // Will be enabled when content editor enables
        });

        document.addEventListener('auth:logout', () => {
            this.disableImageEditMode();
        });

        // Global drag and drop prevention
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        document.addEventListener('drop', (e) => {
            e.preventDefault();
        });
    },

    // Enable image edit mode
    enableImageEditMode() {
        if (this.state.isEditMode) return;
        
        this.state.isEditMode = true;
        this.markEditableImages();
        this.bindImageEditEvents();
        
        console.log('Image edit mode enabled');
    },

    // Disable image edit mode
    disableImageEditMode() {
        if (!this.state.isEditMode) return;
        
        this.state.isEditMode = false;
        this.unmarkEditableImages();
        
        console.log('Image edit mode disabled');
    },

    // Mark images as editable
    markEditableImages() {
        // Find all images that should be editable
        const editableSelectors = [
            '.hero img',
            '.about-image img',
            '.portfolio-grid img',
            '.logo',
            '.service-icon',
            'img[src*="assets/images"]'
        ];
        
        editableSelectors.forEach(selector => {
            const images = document.querySelectorAll(selector);
            images.forEach((img, index) => {
                if (!img.hasAttribute('data-image-editable')) {
                    const imageId = this.generateImageId(img, selector, index);
                    img.setAttribute('data-image-editable', imageId);
                    img.classList.add('image-editable');
                }
            });
        });
    },

    // Remove editable markers from images
    unmarkEditableImages() {
        const editableImages = document.querySelectorAll('.image-editable');
        editableImages.forEach(img => {
            img.classList.remove('image-editable');
        });
    },

    // Generate unique image ID
    generateImageId(img, selector, index) {
        const src = img.getAttribute('src') || '';
        const filename = src.split('/').pop() || 'unknown';
        const selectorName = selector.replace(/[^a-zA-Z0-9]/g, '_');
        return `${selectorName}_${index}_${filename}`;
    },

    // Bind image edit events
    bindImageEditEvents() {
        document.addEventListener('click', (e) => {
            if (this.state.isEditMode && e.target.classList.contains('image-editable')) {
                e.preventDefault();
                this.showImageUploadModal(e.target);
            }
        });

        // Drag and drop events for images
        document.addEventListener('dragenter', (e) => {
            if (this.state.isEditMode && e.target.classList.contains('image-editable')) {
                e.preventDefault();
                this.state.dragCounter++;
                e.target.classList.add('image-drag-over');
            }
        });

        document.addEventListener('dragleave', (e) => {
            if (this.state.isEditMode && e.target.classList.contains('image-editable')) {
                e.preventDefault();
                this.state.dragCounter--;
                if (this.state.dragCounter === 0) {
                    e.target.classList.remove('image-drag-over');
                }
            }
        });

        document.addEventListener('dragover', (e) => {
            if (this.state.isEditMode && e.target.classList.contains('image-editable')) {
                e.preventDefault();
            }
        });

        document.addEventListener('drop', (e) => {
            if (this.state.isEditMode && e.target.classList.contains('image-editable')) {
                e.preventDefault();
                this.state.dragCounter = 0;
                e.target.classList.remove('image-drag-over');
                
                const files = Array.from(e.dataTransfer.files);
                if (files.length > 0) {
                    this.handleImageDrop(e.target, files[0]);
                }
            }
        });
    },

    // Show image upload modal
    showImageUploadModal(targetImage) {
        const modal = document.createElement('div');
        modal.className = 'image-upload-modal';
        
        const imageId = targetImage.getAttribute('data-image-editable');
        const currentSrc = targetImage.getAttribute('src');
        
        modal.innerHTML = `
            <div class="image-upload-dialog">
                <div class="image-upload-header">
                    <h3>Replace Image</h3>
                    <p>Upload a new image to replace the current one. Supported formats: JPEG, PNG, GIF, WebP</p>
                </div>
                <div class="image-upload-content">
                    <div class="image-drop-zone" id="drop-zone">
                        <div class="drop-zone-icon">📷</div>
                        <div class="drop-zone-text">Drag & Drop Image Here</div>
                        <div class="drop-zone-subtext">or click to browse files</div>
                        <div class="file-input-wrapper">
                            <input type="file" class="file-input" accept="image/*" id="file-input">
                            <button class="file-input-btn">Choose File</button>
                        </div>
                    </div>
                    <div id="validation-error" class="image-validation-error" style="display: none;"></div>
                    <div id="preview-section" class="image-preview-section" style="display: none;">
                        <div class="image-preview">
                            <img id="preview-image" class="preview-image" alt="Preview">
                            <div class="preview-details">
                                <div id="preview-filename" class="preview-filename"></div>
                                <div id="preview-info" class="preview-info"></div>
                                <div id="preview-size" class="preview-size"></div>
                            </div>
                        </div>
                    </div>
                    <div id="comparison-section" class="image-comparison" style="display: none;">
                        <div class="comparison-side">
                            <h4>Current Image</h4>
                            <img src="${currentSrc}" class="comparison-image" alt="Current">
                        </div>
                        <div class="comparison-side">
                            <h4>New Image</h4>
                            <img id="comparison-new" class="comparison-image" alt="New">
                        </div>
                    </div>
                    <div id="upload-progress" class="upload-progress" style="display: none;">
                        <div class="progress-bar">
                            <div id="progress-fill" class="progress-fill" style="width: 0%;"></div>
                        </div>
                        <div id="progress-text" class="progress-text">Uploading...</div>
                    </div>
                </div>
                <div class="image-upload-actions">
                    <button class="cancel-btn" id="cancel-upload">Cancel</button>
                    <button class="upload-btn" id="confirm-upload" disabled>Replace Image</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        this.state.previewModal = modal;
        
        // Show modal with animation
        setTimeout(() => modal.classList.add('show'), 10);
        
        // Bind modal events
        this.bindModalEvents(modal, targetImage);
    },

    // Bind modal events
    bindModalEvents(modal, targetImage) {
        const dropZone = modal.querySelector('#drop-zone');
        const fileInput = modal.querySelector('#file-input');
        const cancelBtn = modal.querySelector('#cancel-upload');
        const uploadBtn = modal.querySelector('#confirm-upload');
        const validationError = modal.querySelector('#validation-error');
        const previewSection = modal.querySelector('#preview-section');
        const comparisonSection = modal.querySelector('#comparison-section');
        
        let selectedFile = null;
        
        // File input change
        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.handleFileSelection(file, modal, targetImage);
                selectedFile = file;
            }
        });
        
        // Drop zone events
        dropZone.addEventListener('dragenter', (e) => {
            e.preventDefault();
            dropZone.classList.add('drag-over');
        });
        
        dropZone.addEventListener('dragleave', (e) => {
            e.preventDefault();
            if (!dropZone.contains(e.relatedTarget)) {
                dropZone.classList.remove('drag-over');
            }
        });
        
        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.classList.remove('drag-over');
            
            const files = Array.from(e.dataTransfer.files);
            if (files.length > 0) {
                this.handleFileSelection(files[0], modal, targetImage);
                selectedFile = files[0];
            }
        });
        
        // Click to browse
        dropZone.addEventListener('click', () => {
            fileInput.click();
        });
        
        // Cancel button
        cancelBtn.addEventListener('click', () => {
            this.closeModal(modal);
        });
        
        // Upload button
        uploadBtn.addEventListener('click', async () => {
            if (selectedFile) {
                await this.processImageUpload(selectedFile, targetImage, modal);
            }
        });
        
        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.closeModal(modal);
            }
        });
        
        // Escape key to close
        const escapeHandler = (e) => {
            if (e.key === 'Escape') {
                this.closeModal(modal);
                document.removeEventListener('keydown', escapeHandler);
            }
        };
        document.addEventListener('keydown', escapeHandler);
    },

    // Handle file selection
    handleFileSelection(file, modal, targetImage) {
        const validationError = modal.querySelector('#validation-error');
        const previewSection = modal.querySelector('#preview-section');
        const comparisonSection = modal.querySelector('#comparison-section');
        const uploadBtn = modal.querySelector('#confirm-upload');
        
        // Validate file
        const validation = this.validateImageFile(file);
        
        if (!validation.valid) {
            validationError.textContent = validation.error;
            validationError.style.display = 'block';
            previewSection.style.display = 'none';
            comparisonSection.style.display = 'none';
            uploadBtn.disabled = true;
            return;
        }
        
        // Hide error and show preview
        validationError.style.display = 'none';
        previewSection.style.display = 'block';
        comparisonSection.style.display = 'block';
        uploadBtn.disabled = false;
        
        // Update preview
        this.updateImagePreview(file, modal);
        
        // Update comparison
        this.updateImageComparison(file, modal);
    },

    // Validate image file
    validateImageFile(file) {
        // Check file type
        if (!this.config.allowedTypes.includes(file.type)) {
            return {
                valid: false,
                error: `Invalid file type. Allowed types: ${this.config.allowedTypes.join(', ')}`
            };
        }
        
        // Check file size
        if (file.size > this.config.maxFileSize) {
            const maxSizeMB = this.config.maxFileSize / (1024 * 1024);
            return {
                valid: false,
                error: `File size too large. Maximum size: ${maxSizeMB}MB`
            };
        }
        
        return { valid: true };
    },

    // Update image preview
    updateImagePreview(file, modal) {
        const previewImage = modal.querySelector('#preview-image');
        const previewFilename = modal.querySelector('#preview-filename');
        const previewInfo = modal.querySelector('#preview-info');
        const previewSize = modal.querySelector('#preview-size');
        
        // Create file URL
        const fileURL = URL.createObjectURL(file);
        
        previewImage.src = fileURL;
        previewFilename.textContent = file.name;
        previewInfo.textContent = `Type: ${file.type}`;
        previewSize.textContent = `Size: ${this.formatFileSize(file.size)}`;
        
        // Get image dimensions
        previewImage.onload = () => {
            const dimensions = `${previewImage.naturalWidth} × ${previewImage.naturalHeight}px`;
            previewInfo.textContent = `Type: ${file.type} | Dimensions: ${dimensions}`;
        };
    },

    // Update image comparison
    updateImageComparison(file, modal) {
        const comparisonNew = modal.querySelector('#comparison-new');
        
        const fileURL = URL.createObjectURL(file);
        comparisonNew.src = fileURL;
    },

    // Process image upload
    async processImageUpload(file, targetImage, modal) {
        const uploadBtn = modal.querySelector('#confirm-upload');
        const progressSection = modal.querySelector('#upload-progress');
        const progressFill = modal.querySelector('#progress-fill');
        const progressText = modal.querySelector('#progress-text');
        
        try {
            // Disable upload button and show progress
            uploadBtn.disabled = true;
            uploadBtn.textContent = 'Uploading...';
            progressSection.style.display = 'block';
            
            // Show uploading status
            this.showStatus('Uploading image...', 'uploading');
            
            // Simulate upload progress
            await this.simulateUploadProgress(progressFill, progressText);
            
            // Process and optimize image with advanced features
            const optimizationResult = await this.optimizeImage(file, targetImage);
            
            // Generate new filename
            const newFilename = this.generateNewFilename(file);
            const newPath = this.config.uploadPath + newFilename;
            
            // Update image source
            targetImage.src = newPath;
            
            // Maintain aspect ratio if dimensions are available
            if (optimizationResult.dimensions) {
                this.maintainAspectRatio(targetImage, optimizationResult.dimensions);
            }
            
            // Update responsive image handling
            this.updateResponsiveImageHandling(targetImage, optimizationResult.responsive);
            
            // Update data manager if path mapping exists
            await this.updateImageInDataManager(targetImage, newPath, optimizationResult);
            
            // Show success status
            this.showStatus('Image uploaded successfully!', 'success');
            
            // Close modal
            setTimeout(() => {
                this.closeModal(modal);
            }, 1000);
            
            console.log('Image uploaded successfully:', newFilename);
            
        } catch (error) {
            console.error('Error uploading image:', error);
            
            // Show error status
            this.showStatus('Upload failed!', 'error');
            
            // Reset upload button
            uploadBtn.disabled = false;
            uploadBtn.textContent = 'Replace Image';
            progressSection.style.display = 'none';
        }
    },

    // Simulate upload progress
    async simulateUploadProgress(progressFill, progressText) {
        return new Promise((resolve) => {
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 15;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                    resolve();
                }
                
                progressFill.style.width = progress + '%';
                progressText.textContent = `Uploading... ${Math.round(progress)}%`;
            }, 100);
        });
    },

    // Optimize image with advanced processing
    async optimizeImage(file, targetImage = null) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            img.onload = async () => {
                try {
                    // Get target dimensions based on image context
                    const targetDimensions = this.getTargetDimensions(targetImage, img);
                    
                    // Calculate optimal dimensions maintaining aspect ratio
                    const optimizedDimensions = this.calculateOptimalDimensions(
                        img.naturalWidth, 
                        img.naturalHeight,
                        targetDimensions
                    );
                    
                    canvas.width = optimizedDimensions.width;
                    canvas.height = optimizedDimensions.height;
                    
                    // Apply image enhancements
                    this.applyImageEnhancements(ctx, canvas.width, canvas.height);
                    
                    // Draw image with high-quality scaling
                    ctx.imageSmoothingEnabled = true;
                    ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, 0, 0, optimizedDimensions.width, optimizedDimensions.height);
                    
                    // Apply post-processing filters if needed
                    this.applyPostProcessingFilters(ctx, canvas.width, canvas.height);
                    
                    // Convert to optimized format
                    const optimizedBlob = await this.convertToOptimalFormat(canvas, file.type);
                    
                    // Generate responsive variants if needed
                    const responsiveVariants = await this.generateResponsiveVariants(canvas, file.name);
                    
                    resolve({
                        optimized: optimizedBlob || file,
                        responsive: responsiveVariants,
                        dimensions: optimizedDimensions,
                        originalSize: file.size,
                        optimizedSize: optimizedBlob ? optimizedBlob.size : file.size
                    });
                    
                } catch (error) {
                    console.error('Error during image optimization:', error);
                    resolve({ optimized: file, responsive: [], dimensions: null });
                }
            };
            
            img.onerror = () => {
                console.error('Error loading image for optimization');
                resolve({ optimized: file, responsive: [], dimensions: null });
            };
            
            img.src = URL.createObjectURL(file);
        });
    },

    // Calculate optimal dimensions with context awareness
    calculateOptimalDimensions(originalWidth, originalHeight, targetDimensions = null) {
        let maxWidth = this.config.maxWidth;
        let maxHeight = this.config.maxHeight;
        
        // Use target dimensions if provided
        if (targetDimensions) {
            maxWidth = Math.min(maxWidth, targetDimensions.maxWidth || maxWidth);
            maxHeight = Math.min(maxHeight, targetDimensions.maxHeight || maxHeight);
        }
        
        let width = originalWidth;
        let height = originalHeight;
        
        // Calculate aspect ratio
        const aspectRatio = originalWidth / originalHeight;
        
        // Scale down if too large while maintaining aspect ratio
        if (width > maxWidth || height > maxHeight) {
            if (width / maxWidth > height / maxHeight) {
                // Width is the limiting factor
                width = maxWidth;
                height = Math.round(width / aspectRatio);
            } else {
                // Height is the limiting factor
                height = maxHeight;
                width = Math.round(height * aspectRatio);
            }
        }
        
        // Ensure minimum dimensions for quality
        const minWidth = 100;
        const minHeight = 100;
        
        if (width < minWidth) {
            width = minWidth;
            height = Math.round(width / aspectRatio);
        }
        
        if (height < minHeight) {
            height = minHeight;
            width = Math.round(height * aspectRatio);
        }
        
        return { 
            width: Math.round(width), 
            height: Math.round(height),
            aspectRatio,
            scaleFactor: Math.min(width / originalWidth, height / originalHeight)
        };
    },

    // Get target dimensions based on image context
    getTargetDimensions(targetImage) {
        if (!targetImage) return null;
        
        const imageId = targetImage.getAttribute('data-image-editable');
        
        // Define optimal dimensions for different image types
        const dimensionMap = {
            'logo': { maxWidth: 300, maxHeight: 100 },
            'hero': { maxWidth: 1920, maxHeight: 1080 },
            'about': { maxWidth: 800, maxHeight: 600 },
            'portfolio': { maxWidth: 600, maxHeight: 400 },
            'service': { maxWidth: 100, maxHeight: 100 }
        };
        
        // Find matching dimension configuration
        for (const [key, dimensions] of Object.entries(dimensionMap)) {
            if (imageId && imageId.includes(key)) {
                return dimensions;
            }
        }
        
        // Default dimensions
        return { maxWidth: 1200, maxHeight: 800 };
    },

    // Apply image enhancements
    applyImageEnhancements(ctx, width, height) {
        // Set up high-quality rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // Apply subtle sharpening filter
        ctx.filter = 'contrast(1.05) brightness(1.02)';
    },

    // Apply post-processing filters
    applyPostProcessingFilters(ctx, width, height) {
        // Get image data for pixel-level processing
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        
        // Apply subtle sharpening
        this.applySharpeningFilter(data, width, height);
        
        // Apply noise reduction for compressed images
        this.applyNoiseReduction(data, width, height);
        
        // Put processed data back
        ctx.putImageData(imageData, 0, 0);
    },

    // Apply sharpening filter
    applySharpeningFilter(data, width, height) {
        // Simple unsharp mask implementation
        const sharpenKernel = [
            0, -0.25, 0,
            -0.25, 2, -0.25,
            0, -0.25, 0
        ];
        
        this.applyConvolutionFilter(data, width, height, sharpenKernel, 1);
    },

    // Apply noise reduction
    applyNoiseReduction(data, width, height) {
        // Simple bilateral filter for noise reduction
        const radius = 1;
        const threshold = 30;
        
        for (let y = radius; y < height - radius; y++) {
            for (let x = radius; x < width - radius; x++) {
                const idx = (y * width + x) * 4;
                
                let rSum = 0, gSum = 0, bSum = 0, weightSum = 0;
                
                for (let dy = -radius; dy <= radius; dy++) {
                    for (let dx = -radius; dx <= radius; dx++) {
                        const neighborIdx = ((y + dy) * width + (x + dx)) * 4;
                        
                        const rDiff = data[idx] - data[neighborIdx];
                        const gDiff = data[idx + 1] - data[neighborIdx + 1];
                        const bDiff = data[idx + 2] - data[neighborIdx + 2];
                        
                        const colorDistance = Math.sqrt(rDiff * rDiff + gDiff * gDiff + bDiff * bDiff);
                        
                        if (colorDistance < threshold) {
                            const weight = Math.exp(-colorDistance / (2 * threshold * threshold));
                            
                            rSum += data[neighborIdx] * weight;
                            gSum += data[neighborIdx + 1] * weight;
                            bSum += data[neighborIdx + 2] * weight;
                            weightSum += weight;
                        }
                    }
                }
                
                if (weightSum > 0) {
                    data[idx] = Math.round(rSum / weightSum);
                    data[idx + 1] = Math.round(gSum / weightSum);
                    data[idx + 2] = Math.round(bSum / weightSum);
                }
            }
        }
    },

    // Apply convolution filter
    applyConvolutionFilter(data, width, height, kernel, divisor = 1) {
        const kernelSize = Math.sqrt(kernel.length);
        const half = Math.floor(kernelSize / 2);
        const output = new Uint8ClampedArray(data);
        
        for (let y = half; y < height - half; y++) {
            for (let x = half; x < width - half; x++) {
                const idx = (y * width + x) * 4;
                
                let r = 0, g = 0, b = 0;
                
                for (let ky = 0; ky < kernelSize; ky++) {
                    for (let kx = 0; kx < kernelSize; kx++) {
                        const pixelIdx = ((y + ky - half) * width + (x + kx - half)) * 4;
                        const kernelValue = kernel[ky * kernelSize + kx];
                        
                        r += data[pixelIdx] * kernelValue;
                        g += data[pixelIdx + 1] * kernelValue;
                        b += data[pixelIdx + 2] * kernelValue;
                    }
                }
                
                output[idx] = Math.max(0, Math.min(255, r / divisor));
                output[idx + 1] = Math.max(0, Math.min(255, g / divisor));
                output[idx + 2] = Math.max(0, Math.min(255, b / divisor));
            }
        }
        
        // Copy processed data back
        for (let i = 0; i < data.length; i++) {
            data[i] = output[i];
        }
    },

    // Convert to optimal format
    async convertToOptimalFormat(canvas, originalType) {
        return new Promise((resolve) => {
            // Determine best format
            let outputFormat = originalType;
            let quality = this.config.compressionQuality;
            
            // Use WebP if supported and beneficial
            if (this.config.webpSupport && this.supportsWebP()) {
                outputFormat = 'image/webp';
                quality = 0.85; // WebP can use higher quality with smaller file size
            } else if (originalType === 'image/png') {
                // Convert PNG to JPEG if it doesn't need transparency
                if (!this.hasTransparency(canvas)) {
                    outputFormat = 'image/jpeg';
                    quality = 0.9;
                }
            }
            
            canvas.toBlob((blob) => {
                resolve(blob);
            }, outputFormat, quality);
        });
    },

    // Check WebP support
    supportsWebP() {
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    },

    // Check if image has transparency
    hasTransparency(canvas) {
        const ctx = canvas.getContext('2d');
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        
        // Check alpha channel
        for (let i = 3; i < data.length; i += 4) {
            if (data[i] < 255) {
                return true;
            }
        }
        
        return false;
    },

    // Generate responsive variants
    async generateResponsiveVariants(canvas, originalFilename) {
        const variants = [];
        
        if (!this.config.responsiveBreakpoints) return variants;
        
        for (const breakpoint of this.config.responsiveBreakpoints) {
            try {
                const variant = await this.createResponsiveVariant(canvas, breakpoint, originalFilename);
                if (variant) {
                    variants.push(variant);
                }
            } catch (error) {
                console.error(`Error creating ${breakpoint.name} variant:`, error);
            }
        }
        
        return variants;
    },

    // Create responsive variant
    async createResponsiveVariant(sourceCanvas, breakpoint, originalFilename) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Calculate dimensions for breakpoint
            const sourceAspectRatio = sourceCanvas.width / sourceCanvas.height;
            let targetWidth = Math.min(breakpoint.width, sourceCanvas.width);
            let targetHeight = Math.round(targetWidth / sourceAspectRatio);
            
            // Don't create variant if it's not significantly smaller
            if (targetWidth >= sourceCanvas.width * 0.8) {
                resolve(null);
                return;
            }
            
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            
            // High-quality scaling
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            
            // Draw scaled image
            ctx.drawImage(sourceCanvas, 0, 0, targetWidth, targetHeight);
            
            // Convert to blob
            canvas.toBlob((blob) => {
                if (blob) {
                    const filename = this.generateResponsiveFilename(originalFilename, breakpoint.name);
                    resolve({
                        breakpoint: breakpoint.name,
                        width: targetWidth,
                        height: targetHeight,
                        blob: blob,
                        filename: filename
                    });
                } else {
                    resolve(null);
                }
            }, 'image/jpeg', 0.85);
        });
    },

    // Generate responsive filename
    generateResponsiveFilename(originalFilename, breakpointName) {
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 8);
        const extension = originalFilename.split('.').pop() || 'jpg';
        
        return `upload_${timestamp}_${randomString}_${breakpointName}.${extension}`;
    },

    // Update responsive image handling
    updateResponsiveImageHandling(targetImage, variants) {
        if (!variants || variants.length === 0) return;
        
        // Create srcset attribute for responsive images
        const srcsetParts = variants.map(variant => 
            `${this.config.uploadPath}${variant.filename} ${variant.width}w`
        );
        
        if (srcsetParts.length > 0) {
            targetImage.setAttribute('srcset', srcsetParts.join(', '));
            targetImage.setAttribute('sizes', this.generateSizesAttribute());
        }
    },

    // Generate sizes attribute
    generateSizesAttribute() {
        const breakpoints = this.config.responsiveBreakpoints;
        const sizeParts = [];
        
        for (let i = 0; i < breakpoints.length; i++) {
            const breakpoint = breakpoints[i];
            const nextBreakpoint = breakpoints[i + 1];
            
            if (nextBreakpoint) {
                sizeParts.push(`(max-width: ${breakpoint.width}px) ${breakpoint.width}px`);
            } else {
                sizeParts.push(`${breakpoint.width}px`);
            }
        }
        
        return sizeParts.join(', ');
    },

    // Generate new filename
    generateNewFilename(file) {
        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 8);
        const extension = file.name.split('.').pop();
        
        return `upload_${timestamp}_${randomString}.${extension}`;
    },

    // Update image in data manager
    async updateImageInDataManager(targetImage, newPath, optimizationResult = null) {
        if (!window.DataManager) return;
        
        const imageId = targetImage.getAttribute('data-image-editable');
        const imagePath = this.getImageDataPath(targetImage);
        const oldPath = targetImage.getAttribute('src');
        
        if (imagePath) {
            // Update in data structure
            window.DataManager.updateContent(imagePath, newPath);
            
            // Store optimization metadata if available
            if (optimizationResult && optimizationResult.dimensions) {
                const metadataPath = imagePath.replace(/\.[^.]+$/, '_metadata');
                window.DataManager.updateContent(metadataPath, {
                    dimensions: optimizationResult.dimensions,
                    originalSize: optimizationResult.originalSize,
                    optimizedSize: optimizationResult.optimizedSize,
                    compressionRatio: optimizationResult.originalSize / optimizationResult.optimizedSize,
                    responsive: optimizationResult.responsive?.map(v => ({
                        breakpoint: v.breakpoint,
                        width: v.width,
                        height: v.height,
                        filename: v.filename
                    })) || [],
                    lastOptimized: new Date().toISOString()
                });
            }
            
            await window.DataManager.saveSiteData();
            
            // Dispatch image update event
            document.dispatchEvent(new CustomEvent('imagemanager:updated', {
                detail: {
                    imageId,
                    oldPath,
                    newPath,
                    optimization: optimizationResult,
                    timestamp: Date.now()
                }
            }));
        }
    },

    // Get image data path for data manager
    getImageDataPath(targetImage) {
        const imageId = targetImage.getAttribute('data-image-editable');
        
        // Map image locations to data paths
        const pathMap = {
            'logo': 'header.logo',
            'hero': 'hero.backgroundImage',
            'about': 'about.image'
        };
        
        // Check for specific mappings
        for (const [key, path] of Object.entries(pathMap)) {
            if (imageId && imageId.includes(key)) {
                return path;
            }
        }
        
        // For portfolio and service images, try to determine from context
        if (targetImage.closest('.portfolio-grid')) {
            const portfolioItem = targetImage.closest('[data-portfolio-id]');
            if (portfolioItem) {
                const portfolioId = portfolioItem.getAttribute('data-portfolio-id');
                return `portfolio.${portfolioId}.image`;
            }
        }
        
        if (targetImage.closest('.services-grid')) {
            const serviceItem = targetImage.closest('[data-service-id]');
            if (serviceItem) {
                const serviceId = serviceItem.getAttribute('data-service-id');
                return `services.${serviceId}.icon`;
            }
        }
        
        return null;
    },

    // Handle image drop directly on image
    async handleImageDrop(targetImage, file) {
        const validation = this.validateImageFile(file);
        
        if (!validation.valid) {
            this.showStatus(validation.error, 'error');
            return;
        }
        
        // Show quick upload status
        this.showStatus('Processing image...', 'uploading');
        
        try {
            // Process and optimize image with advanced features
            const optimizationResult = await this.optimizeImage(file, targetImage);
            
            // Generate new filename and path
            const newFilename = this.generateNewFilename(file);
            const newPath = this.config.uploadPath + newFilename;
            
            // Update image source
            targetImage.src = newPath;
            
            // Maintain aspect ratio if dimensions are available
            if (optimizationResult.dimensions) {
                this.maintainAspectRatio(targetImage, optimizationResult.dimensions);
            }
            
            // Update responsive image handling
            this.updateResponsiveImageHandling(targetImage, optimizationResult.responsive);
            
            // Update data manager
            await this.updateImageInDataManager(targetImage, newPath, optimizationResult);
            
            // Show success
            this.showStatus('Image replaced successfully!', 'success');
            
        } catch (error) {
            console.error('Error processing dropped image:', error);
            this.showStatus('Failed to process image!', 'error');
        }
    },

    // Close modal
    closeModal(modal) {
        modal.classList.remove('show');
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
            this.state.previewModal = null;
        }, 300);
    },

    // Show status message
    showStatus(message, type) {
        // Remove existing status
        const existingStatus = document.querySelector('.image-upload-status');
        if (existingStatus) {
            existingStatus.remove();
        }
        
        // Create new status
        const status = document.createElement('div');
        status.className = `image-upload-status ${type}`;
        status.textContent = message;
        
        document.body.appendChild(status);
        
        // Show status
        setTimeout(() => status.classList.add('show'), 100);
        
        // Hide after delay
        setTimeout(() => {
            status.classList.remove('show');
            setTimeout(() => {
                if (status.parentNode) {
                    status.remove();
                }
            }, 300);
        }, 4000);
    },

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    // Public API methods
    isEditModeEnabled() {
        return this.state.isEditMode;
    },

    getUploadQueueLength() {
        return this.state.uploadQueue.length;
    },

    // Maintain aspect ratio for container
    maintainAspectRatio(targetImage, newDimensions) {
        const container = targetImage.parentElement;
        if (!container) return;
        
        // Get container dimensions
        const containerRect = container.getBoundingClientRect();
        const containerAspectRatio = containerRect.width / containerRect.height;
        const imageAspectRatio = newDimensions.aspectRatio;
        
        // Apply CSS to maintain aspect ratio
        if (imageAspectRatio > containerAspectRatio) {
            // Image is wider than container
            targetImage.style.width = '100%';
            targetImage.style.height = 'auto';
            targetImage.style.objectFit = 'cover';
        } else {
            // Image is taller than container
            targetImage.style.width = 'auto';
            targetImage.style.height = '100%';
            targetImage.style.objectFit = 'cover';
        }
        
        // Ensure image is centered
        targetImage.style.objectPosition = 'center';
    },

    // Get image optimization statistics
    getOptimizationStats(originalSize, optimizedSize) {
        const compressionRatio = originalSize / optimizedSize;
        const spaceSaved = originalSize - optimizedSize;
        const percentSaved = ((spaceSaved / originalSize) * 100).toFixed(1);
        
        return {
            originalSize: this.formatFileSize(originalSize),
            optimizedSize: this.formatFileSize(optimizedSize),
            spaceSaved: this.formatFileSize(spaceSaved),
            percentSaved: percentSaved + '%',
            compressionRatio: compressionRatio.toFixed(2) + ':1'
        };
    },

    // Batch optimize images
    async batchOptimizeImages(imageFiles, progressCallback = null) {
        const results = [];
        const total = imageFiles.length;
        
        for (let i = 0; i < imageFiles.length; i++) {
            const file = imageFiles[i];
            
            try {
                if (progressCallback) {
                    progressCallback({
                        current: i + 1,
                        total,
                        filename: file.name,
                        status: 'processing'
                    });
                }
                
                const validation = this.validateImageFile(file);
                if (!validation.valid) {
                    results.push({
                        file: file.name,
                        success: false,
                        error: validation.error
                    });
                    continue;
                }
                
                const optimizationResult = await this.optimizeImage(file);
                
                results.push({
                    file: file.name,
                    success: true,
                    optimization: optimizationResult,
                    stats: this.getOptimizationStats(
                        optimizationResult.originalSize,
                        optimizationResult.optimizedSize
                    )
                });
                
            } catch (error) {
                results.push({
                    file: file.name,
                    success: false,
                    error: error.message
                });
            }
        }
        
        if (progressCallback) {
            progressCallback({
                current: total,
                total,
                status: 'complete'
            });
        }
        
        return results;
    },

    // Preload optimized images
    preloadOptimizedImages() {
        const images = document.querySelectorAll('img[data-image-editable]');
        
        images.forEach(img => {
            // Create a new image element for preloading
            const preloadImg = new Image();
            
            // Set up responsive image preloading
            if (img.hasAttribute('srcset')) {
                preloadImg.srcset = img.getAttribute('srcset');
                preloadImg.sizes = img.getAttribute('sizes') || '100vw';
            }
            
            preloadImg.src = img.src;
            
            // Optional: Add to cache or perform other preload operations
            preloadImg.onload = () => {
                console.log(`Preloaded: ${img.src}`);
            };
        });
    },

    // Get image metadata
    async getImageMetadata(file) {
        return new Promise((resolve) => {
            const img = new Image();
            
            img.onload = () => {
                const metadata = {
                    filename: file.name,
                    fileSize: file.size,
                    fileType: file.type,
                    dimensions: {
                        width: img.naturalWidth,
                        height: img.naturalHeight,
                        aspectRatio: img.naturalWidth / img.naturalHeight
                    },
                    lastModified: file.lastModified ? new Date(file.lastModified) : null
                };
                
                resolve(metadata);
            };
            
            img.onerror = () => {
                resolve(null);
            };
            
            img.src = URL.createObjectURL(file);
        });
    },

    // Manual image replacement (for programmatic use)
    async replaceImage(targetSelector, file) {
        const targetImage = document.querySelector(targetSelector);
        if (!targetImage) {
            throw new Error('Target image not found');
        }
        
        const validation = this.validateImageFile(file);
        if (!validation.valid) {
            throw new Error(validation.error);
        }
        
        return this.processImageUpload(file, targetImage, null);
    },

    // Cleanup temporary resources
    cleanup() {
        // Clean up any object URLs that might be lingering
        const images = document.querySelectorAll('img[src^="blob:"]');
        images.forEach(img => {
            URL.revokeObjectURL(img.src);
        });
        
        // Clear upload queue
        this.state.uploadQueue = [];
        
        console.log('Image manager cleanup completed');
    }
};

// Export for use by other modules
window.ImageManager = ImageManager;