// Initialize uniforms array from localStorage
let uniforms = JSON.parse(localStorage.getItem('uniforms')) || [];

// DOM Elements
const uniformsGrid = document.getElementById('uniformsGrid');
const uniformForm = document.getElementById('uniformForm');
const typeFilter = document.getElementById('type-filter');
const listingFilter = document.getElementById('listing-filter');
const modal = document.getElementById('uniformModal');
const modalBody = document.getElementById('modalBody');
const closeBtn = document.querySelector('.close-btn');
const listingTypeSelect = document.getElementById('listing_type');
const priceGroup = document.getElementById('priceGroup');
const imageInput = document.getElementById('image');
const imagePreview = document.getElementById('imagePreview');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    updateStats();
    displayUniforms();
    setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });
    
    // Filters
    typeFilter.addEventListener('change', displayUniforms);
    listingFilter.addEventListener('change', displayUniforms);
    
    // Form submission
    uniformForm.addEventListener('submit', handleFormSubmit);
    
    // Listing type change
    listingTypeSelect.addEventListener('change', (e) => {
        if (e.target.value === 'sell') {
            priceGroup.style.display = 'block';
            document.getElementById('price').required = true;
        } else {
            priceGroup.style.display = 'none';
            document.getElementById('price').required = false;
        }
    });
    
    // Image preview
    imageInput.addEventListener('change', handleImagePreview);
    
    // Modal close
    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
}

// Tab Switching
function switchTab(tabName) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
    document.getElementById(`${tabName}-tab`).classList.add('active');
}

// Update Statistics
function updateStats() {
    const availableUniforms = uniforms.filter(u => u.status === 'available');
    const freeDonations = availableUniforms.filter(u => u.listing_type === 'donate');
    
    document.getElementById('totalItems').textContent = availableUniforms.length;
    document.getElementById('freeDonations').textContent = freeDonations.length;
}

// Display Uniforms
function displayUniforms() {
    const typeFilterValue = typeFilter.value;
    const listingFilterValue = listingFilter.value;
    
    let filteredUniforms = uniforms.filter(u => u.status === 'available');
    
    if (typeFilterValue !== 'all') {
        filteredUniforms = filteredUniforms.filter(u => u.uniform_type === typeFilterValue);
    }
    
    if (listingFilterValue !== 'all') {
        filteredUniforms = filteredUniforms.filter(u => u.listing_type === listingFilterValue);
    }
    
    if (filteredUniforms.length === 0) {
        uniformsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-bag empty-icon"></i>
                <p class="empty-text">No uniforms found matching your filters</p>
            </div>
        `;
        return;
    }
    
    uniformsGrid.innerHTML = filteredUniforms.map(uniform => `
        <div class="uniform-card" data-testid="uniform-card-${uniform.id}" onclick="showUniformDetails('${uniform.id}')">
            <div class="uniform-image-container">
                <img src="${uniform.image_data}" alt="${uniform.uniform_type}" class="uniform-image">
                <div class="uniform-badges">
                    ${uniform.listing_type === 'donate' ? `
                        <span class="badge badge-donate">
                            <i class="fas fa-heart"></i>
                            Free
                        </span>
                    ` : ''}
                    <span class="badge badge-condition">${uniform.condition}</span>
                </div>
            </div>
            
            <div class="uniform-header">
                <h3 class="uniform-title">${capitalize(uniform.uniform_type)}</h3>
                <p class="uniform-size">Size: ${uniform.size}</p>
            </div>
            
            <div class="uniform-content">
                <div class="price-section">
                    ${uniform.listing_type === 'donate' 
                        ? '<span class="price-free">Free</span>' 
                        : `<span class="price-amount">₹${uniform.price}</span>`
                    }
                </div>
                
                <button class="view-details-btn" data-testid="view-details-${uniform.id}">
                    View Details
                </button>
            </div>
        </div>
    `).join('');
}

// Show Uniform Details
function showUniformDetails(id) {
    const uniform = uniforms.find(u => u.id === id);
    if (!uniform) return;
    
    modalBody.innerHTML = `
        <h2 class="modal-title">${capitalize(uniform.uniform_type)} - Size ${uniform.size}</h2>
        <p class="modal-description">Complete uniform details</p>
        
        <img src="${uniform.image_data}" alt="${uniform.uniform_type}" class="dialog-image">
        
        <div class="detail-grid">
            <div class="detail-item">
                <i class="fas fa-tag detail-icon"></i>
                <div>
                    <p class="detail-label">Price</p>
                    <p class="detail-value">${uniform.listing_type === 'donate' ? 'Free' : `₹${uniform.price}`}</p>
                </div>
            </div>
            
            <div class="detail-item">
                <i class="fas fa-phone detail-icon"></i>
                <div>
                    <p class="detail-label">Contact</p>
                    <p class="detail-value">${uniform.contact_info}</p>
                </div>
            </div>
            
            <div class="detail-item">
                <i class="fas fa-map-marker-alt detail-icon"></i>
                <div>
                    <p class="detail-label">Meeting Point</p>
                    <p class="detail-value">${uniform.meeting_location}</p>
                </div>
            </div>
            
            <div class="detail-item">
                <i class="fas fa-clock detail-icon"></i>
                <div>
                    <p class="detail-label">Meeting Time</p>
                    <p class="detail-value">${uniform.meeting_time}</p>
                </div>
            </div>
        </div>
        
        ${uniform.description ? `
            <div class="description-section">
                <p class="description-label">Description</p>
                <p class="description-text">${uniform.description}</p>
            </div>
        ` : ''}
        
        <div class="seller-info">
            <p class="seller-name">Seller: ${uniform.seller_name}</p>
        </div>
        
        <button class="mark-sold-btn" data-testid="mark-sold-${uniform.id}" onclick="markAsSold('${uniform.id}')">
            <i class="fas fa-check-circle"></i>
            Mark as Sold/Exchanged
        </button>
    `;
    
    modal.classList.add('active');
}

// Close Modal
function closeModal() {
    modal.classList.remove('active');
}

// Handle Form Submit
function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(uniformForm);
    const uniform = {
        id: generateId(),
        seller_name: formData.get('seller_name'),
        contact_info: formData.get('contact_info'),
        uniform_type: formData.get('uniform_type'),
        size: formData.get('size'),
        condition: formData.get('condition'),
        price: formData.get('price') || 0,
        listing_type: formData.get('listing_type'),
        meeting_location: formData.get('meeting_location'),
        meeting_time: formData.get('meeting_time'),
        description: formData.get('description') || '',
        image_data: imagePreview.querySelector('img')?.src || '',
        status: 'available',
        created_at: new Date().toISOString()
    };
    
    uniforms.push(uniform);
    saveUniforms();
    
    showToast('Uniform listed successfully!', 'success');
    uniformForm.reset();
    imagePreview.style.display = 'none';
    priceGroup.style.display = 'none';
    
    updateStats();
    displayUniforms();
    switchTab('browse');
}

// Handle Image Preview
function handleImagePreview(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.size > 5000000) {
        showToast('Image size should be less than 5MB', 'error');
        e.target.value = '';
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
        imagePreview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
        imagePreview.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

// Mark as Sold
function markAsSold(id) {
    const uniformIndex = uniforms.findIndex(u => u.id === id);
    if (uniformIndex !== -1) {
        uniforms[uniformIndex].status = 'sold';
        saveUniforms();
        showToast('Uniform marked as sold!', 'success');
        updateStats();
        displayUniforms();
        closeModal();
    }
}

// Save to localStorage
function saveUniforms() {
    localStorage.setItem('uniforms', JSON.stringify(uniforms));
}

// Show Toast Notification
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Utility Functions
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}