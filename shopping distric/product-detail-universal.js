// ========== BACKEND CONNECTED UNIVERSAL PRODUCT DETAIL ==========
const API_URL = 'http://localhost:5000/api';

let currentProduct = null;
let currentQuantity = 1;
let relatedProducts = [];
let recommendedProducts = [];
let isLoggedIn = false;

// ========== DOM ELEMENTS ==========
let productContent, cartCountBadge, cartItemsList, cartTotalPriceSpan;
let sideCart, cartOverlay, loginModal, toastMsg;

// ========== HELPER FUNCTIONS ==========
function showToast(message, isError = false) {
    const toast = document.getElementById('toastMsg');
    if (!toast) return;
    toast.innerText = message;
    toast.style.background = isError ? '#dc3545' : '#212121';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

function getProductId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// ========== ADD TO CART (GLOBAL) ==========
window.addToCartFromAnywhere = async function(productId, productName, productImage, productPrice) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        showToast('Please login first', true);
        window.openLoginModal();
        return false;
    }
    
    try {
        const response = await fetch(`${API_URL}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: productId,
                productName: productName,
                productImage: productImage,
                price: productPrice,
                quantity: 1
            })
        });
        
        if (response.ok) {
            showToast(`${productName} added to cart! ✨`);
            window.updateCartCount();
            return true;
        } else {
            showToast('Failed to add to cart', true);
            return false;
        }
    } catch (error) {
        showToast('Error adding to cart', true);
        return false;
    }
};

// ========== ADD TO CART (with animation) ==========
async function addToCart(product, quantity) {
    const token = localStorage.getItem('token');
    const btn = document.getElementById('addToCartBtn');
    
    if (!token) {
        showToast('Please login first', true);
        openLoginModal();
        return false;
    }
    
    // Button loading state
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Adding...';
    btn.disabled = true;
    btn.style.opacity = '0.7';
    
    try {
        const response = await fetch(`${API_URL}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: product._id,
                productName: product.name,
                productImage: product.image || product.mainImage,
                price: product.price,
                quantity: quantity
            })
        });
        
        if (response.ok) {
            // Success animation
            btn.innerHTML = '<i class="fas fa-check"></i> Added!';
            btn.style.background = '#4caf50';
            showToast(`${product.name} added to cart! ✨`);
            updateCartCount();
            
            // Reset button after 1.5 seconds
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.style.background = '#ff9f00';
                btn.disabled = false;
                btn.style.opacity = '1';
            }, 1500);
            return true;
        } else {
            btn.innerHTML = originalText;
            btn.disabled = false;
            btn.style.opacity = '1';
            showToast('Failed to add to cart', true);
            return false;
        }
    } catch (error) {
        btn.innerHTML = originalText;
        btn.disabled = false;
        btn.style.opacity = '1';
        showToast('Error adding to cart', true);
        return false;
    }
}

// ========== ADD TO WISHLIST (with animation) ==========
async function addToWishlist(product) {
    const token = localStorage.getItem('token');
    const btn = document.getElementById('wishlistBtn');
    
    if (!token) {
        showToast('Please login first', true);
        openLoginModal();
        return;
    }
    
    // Button loading animation
    btn.style.transform = 'scale(0.95)';
    btn.style.opacity = '0.7';
    
    try {
        const response = await fetch(`${API_URL}/wishlist/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: product._id,
                productName: product.name,
                productImage: product.image || product.mainImage,
                price: product.price
            })
        });
        
        btn.style.transform = '';
        btn.style.opacity = '';
        
        if (response.ok) {
            // Change heart to solid red
            btn.innerHTML = '<i class="fas fa-heart" style="color: #ff4444;"></i> Wishlist';
            btn.style.animation = 'heartBeat 0.3s ease';
            showToast(`${product.name} added to wishlist! ❤️`);
        } else if (response.status === 400) {
            btn.innerHTML = '<i class="fas fa-heart" style="color: #ff4444;"></i> Wishlist';
            btn.style.animation = 'heartBeat 0.3s ease';
            showToast('Product already in wishlist', true);
        } else {
            showToast('Failed to add to wishlist', true);
        }
    } catch (error) {
        btn.style.transform = '';
        btn.style.opacity = '';
        showToast('Error adding to wishlist', true);
    }
}

// ========== BUY NOW (faster) ==========
async function buyNow(product) {
    const token = localStorage.getItem('token');
    const btn = document.getElementById('buyNowBtn');
    
    if (!token) {
        showToast('Please login first', true);
        openLoginModal();
        return;
    }
    
    // Button loading state
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Processing...';
    btn.disabled = true;
    btn.style.opacity = '0.7';
    
    try {
        const response = await fetch(`${API_URL}/cart/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: product._id,
                productName: product.name,
                productImage: product.image || product.mainImage,
                price: product.price,
                quantity: 1
            })
        });
        
        if (response.ok) {
            btn.innerHTML = '<i class="fas fa-check"></i> Redirecting...';
            showToast('Redirecting to checkout...');
            setTimeout(() => {
                window.location.href = 'checkout.html';
            }, 800);
        } else {
            btn.innerHTML = originalText;
            btn.disabled = false;
            btn.style.opacity = '1';
            showToast('Failed to process', true);
        }
    } catch (error) {
        btn.innerHTML = originalText;
        btn.disabled = false;
        btn.style.opacity = '1';
        showToast('Error processing request', true);
    }
}

// ========== UPDATE CART COUNT ==========
window.updateCartCount = async function() {
    const token = localStorage.getItem('token');
    const cartCountSpan = document.getElementById('cartCountBadge');
    if (!cartCountSpan) return;
    
    if (!token) {
        cartCountSpan.innerText = '0';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/cart/count`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        cartCountSpan.innerText = data.count || 0;
    } catch (error) {
        console.log('Error fetching cart count');
    }
};

// ========== LOAD CART DRAWER ==========
async function loadCartDrawer() {
    const token = localStorage.getItem('token');
    const cartItemsListEl = document.getElementById('cartItemsList');
    const cartTotalPriceSpanEl = document.getElementById('cartTotalPrice');
    
    if (!cartItemsListEl) return;
    
    if (!token) {
        cartItemsListEl.innerHTML = '<div class="empty-cart-msg">Login to see cart</div>';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/cart`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        const items = data.items || [];
        
        if (items.length === 0) {
            cartItemsListEl.innerHTML = '<div class="empty-cart-msg">Your cart is empty</div>';
            if (cartTotalPriceSpanEl) cartTotalPriceSpanEl.innerText = '₹0';
            return;
        }
        
        let total = 0;
        let html = '';
        items.forEach(item => {
            total += item.price * item.quantity;
            html += `
                <div class="cart-item">
                    <img src="${item.productImage}" class="cart-item-img">
                    <div class="cart-item-details">
                        <div class="cart-item-title">${escapeHtml(item.productName)}</div>
                        <div class="cart-item-price">₹${item.price} x ${item.quantity}</div>
                    </div>
                    <div class="cart-item-total">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
                </div>
            `;
        });
        cartItemsListEl.innerHTML = html;
        if (cartTotalPriceSpanEl) cartTotalPriceSpanEl.innerText = `₹${total.toLocaleString('en-IN')}`;
    } catch (error) {
        cartItemsListEl.innerHTML = '<div class="empty-cart-msg">Error loading cart</div>';
    }
}

// ========== CART UI FUNCTIONS ==========
function openSideCart() {
    const sideCartEl = document.getElementById('sideCart');
    const cartOverlayEl = document.getElementById('cartOverlay');
    if (sideCartEl) sideCartEl.classList.add('open');
    if (cartOverlayEl) cartOverlayEl.classList.add('open');
    loadCartDrawer();
}

function closeSideCart() {
    const sideCartEl = document.getElementById('sideCart');
    const cartOverlayEl = document.getElementById('cartOverlay');
    if (sideCartEl) sideCartEl.classList.remove('open');
    if (cartOverlayEl) cartOverlayEl.classList.remove('open');
}

// ========== LOGIN FUNCTIONS ==========
window.openLoginModal = function() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.classList.add('show');
};

function closeLoginModal() {
    const modal = document.getElementById('loginModal');
    if (modal) modal.classList.remove('show');
}

async function handleLogin() {
    const email = document.getElementById('loginEmail')?.value;
    const password = document.getElementById('loginPassword')?.value;
    
    if (!email || !password) {
        showToast('Please enter email and password', true);
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('userData', JSON.stringify(data.user));
            isLoggedIn = true;
            showToast('Login successful!');
            closeLoginModal();
            const loginBtn = document.getElementById('loginBtn');
            if (loginBtn) loginBtn.innerHTML = '<i class="fas fa-user-check"></i> Account';
            updateCartCount();
            location.reload();
        } else {
            showToast(data.message || 'Login failed', true);
        }
    } catch (error) {
        showToast('Server error', true);
    }
}

// ========== LOAD PRODUCTS ==========
async function loadRelatedProducts(category, excludeId) {
    try {
        const response = await fetch(`${API_URL}/products/category/${category}`);
        if (response.ok) {
            let products = await response.json();
            relatedProducts = products.filter(p => p._id !== excludeId).slice(0, 8);
        }
    } catch (error) {
        relatedProducts = [];
    }
}

async function loadRecommendations(currentCategory) {
    try {
        const response = await fetch(`${API_URL}/products`);
        if (response.ok) {
            let allProducts = await response.json();
            recommendedProducts = allProducts
                .filter(p => p._id !== currentProduct?._id && p.category !== currentCategory)
                .slice(0, 6);
        }
    } catch (error) {
        recommendedProducts = [];
    }
}

// ========== RENDER PRODUCT DETAIL ==========
function renderProduct(product) {
    const mrp = product.comparePrice || Math.round(product.price * 1.3);
    const discountPercent = mrp > product.price ? Math.round((1 - product.price / mrp) * 100) : 0;
    
    let images = [];
    if (product.images && product.images.length) {
        images = product.images;
    } else if (product.mainImage) {
        images = [{ url: product.mainImage, isMain: true }];
    } else if (product.image) {
        images = [{ url: product.image, isMain: true }];
    }
    
    let galleryHtml = `
        <div class="main-image">
            <img id="mainProductImg" src="${images.find(i => i.isMain)?.url || images[0]?.url || product.image}" alt="${escapeHtml(product.name)}" onerror="this.src='https://via.placeholder.com/400?text=No+Image'">
        </div>
    `;
    
    if (images.length > 1) {
        galleryHtml += `<div class="thumbnail-row">`;
        images.forEach((img, index) => {
            galleryHtml += `<img src="${img.url}" class="thumb ${img.isMain ? 'active' : ''}" onclick="changeMainImage('${img.url}', this)">`;
        });
        galleryHtml += `</div>`;
    }
    
    let specsHtml = '';
    if (product.specifications && product.specifications.length) {
        specsHtml = `<table class="specs-table">`;
        product.specifications.forEach(spec => {
            if (spec.label && spec.value) {
                specsHtml += `<tr><th>${escapeHtml(spec.label)}</th><td>${escapeHtml(spec.value)}</th></tr>`;
            }
        });
        specsHtml += `</table>`;
    }
    
    let featuresHtml = '';
    if (product.features && product.features.length) {
        featuresHtml = `<ul class="features-list">`;
        product.features.forEach(feature => {
            if (feature.title) {
                featuresHtml += `<li><i class="${feature.icon || 'fas fa-check-circle'}"></i> ${escapeHtml(feature.title)}</li>`;
            }
        });
        featuresHtml += `</ul>`;
    } else {
        featuresHtml = `
            <ul>
                <li>✓ Premium quality product</li>
                <li>✓ ${product.warranty || '1 year'} warranty</li>
                <li>✓ ${product.returnPolicy || '30 days return policy'}</li>
                <li>✓ Free shipping on orders above ₹999</li>
            </ul>
        `;
    }
    
    const html = `
        <div class="product-detail-card">
            <div class="product-gallery">
                ${galleryHtml}
            </div>
            <div class="product-info-detail">
                <h1>${escapeHtml(product.name)}</h1>
                
                ${product.brand ? `<div class="brand"><i class="fas fa-building"></i> ${escapeHtml(product.brand)}</div>` : ''}
                
                <div class="rating">
                    <span class="stars">★★★★★</span> Based on customer reviews
                </div>
                
                <div class="price-block">
                    <span class="current-price">₹${product.price.toLocaleString('en-IN')}</span>
                    ${mrp > product.price ? `<span class="mrp">₹${mrp.toLocaleString('en-IN')}</span>` : ''}
                    ${discountPercent > 0 ? `<span class="discount-badge">Save ${discountPercent}%</span>` : ''}
                </div>
                
                <div class="delivery">
                    <div><i class="fas fa-truck-fast"></i> ${product.shippingInfo || 'FREE delivery on orders above ₹999'}</div>
                    <div><i class="fas fa-undo-alt"></i> ${product.returnPolicy || '30 days return policy'}</div>
                    <div><i class="fas fa-shield-alt"></i> Warranty: ${product.warranty || '1 Year'}</div>
                    <div class="stock-status">${(product.stock || 10) > 0 ? '<span style="color:#4caf50;">✅ In Stock</span>' : '<span style="color:#f44336;">❌ Out of Stock</span>'}</div>
                </div>
                
                <div class="action-buttons">
                    <button class="add-to-cart-btn" id="addToCartBtn"><i class="fas fa-cart-plus"></i> Add to Cart</button>
                    <button class="buy-now-btn" id="buyNowBtn"><i class="fas fa-bolt"></i> Buy Now</button>
                </div>
                <div class="quick-actions">
                    <button class="quick-action-btn" id="wishlistBtn"><i class="far fa-heart"></i> Wishlist</button>
                    <button class="quick-action-btn" id="shareBtn"><i class="fas fa-share-alt"></i> Share</button>
                </div>
            </div>
        </div>
        
        <div class="specs-description">
            <div class="specs">
                <h3><i class="fas fa-info-circle"></i> Product Specifications</h3>
                ${product.shortDescription ? `<p class="short-desc">${escapeHtml(product.shortDescription)}</p>` : ''}
                ${product.fullDescription ? `<div class="full-desc">${escapeHtml(product.fullDescription)}</div>` : ''}
                ${specsHtml}
            </div>
            <div class="about">
                <h3><i class="fas fa-star-of-life"></i> Key Features</h3>
                ${featuresHtml}
                ${product.dimensions ? `<p class="dimensions"><i class="fas fa-ruler"></i> Dimensions: ${escapeHtml(product.dimensions)}</p>` : ''}
                ${product.weight ? `<p class="weight"><i class="fas fa-weight-hanging"></i> Weight: ${escapeHtml(product.weight)}</p>` : ''}
            </div>
        </div>
    `;
    
    const content = document.getElementById('productContent');
    if (content) content.innerHTML = html;
    
    // Attach event listeners
    document.getElementById('addToCartBtn')?.addEventListener('click', () => addToCart(currentProduct, 1));
    document.getElementById('buyNowBtn')?.addEventListener('click', () => buyNow(currentProduct));
    document.getElementById('wishlistBtn')?.addEventListener('click', () => addToWishlist(currentProduct));
    document.getElementById('shareBtn')?.addEventListener('click', () => {
        navigator.clipboard.writeText(window.location.href);
        showToast('Product link copied!');
    });
}

function renderRelatedProducts() {
    if (!relatedProducts.length) return;
    
    let html = `
        <div class="related-products-section">
            <div class="section-header">
                <h3><i class="fas fa-tags"></i> Related Products</h3>
                <span class="section-subtitle">You might also like these</span>
            </div>
            <div class="products-grid">
    `;
    
    for (let product of relatedProducts) {
        html += `
            <div class="product-card" onclick="location.href='product-detail-universal.html?id=${product._id}'">
                <img src="${product.image || product.mainImage}" class="product-img" onerror="this.src='https://via.placeholder.com/200?text=No+Image'">
                <div class="product-info">
                    <h4 class="product-title">${escapeHtml(product.name)}</h4>
                    <div class="product-price">₹${product.price.toLocaleString('en-IN')}</div>
                    <button class="quick-add-cart" data-id="${product._id}">Add to Cart</button>
                </div>
            </div>
        `;
    }
    
    html += `</div></div>`;
    const content = document.getElementById('productContent');
    if (content) content.insertAdjacentHTML('beforeend', html);
    
    document.querySelectorAll('.quick-add-cart').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const productId = btn.dataset.id;
            const productRes = await fetch(`${API_URL}/products/${productId}`);
            const product = await productRes.json();
            addToCart(product, 1);
        });
    });
}

function renderRecommendations() {
    if (!recommendedProducts.length) return;
    
    let html = `
        <div class="recommended-section">
            <div class="section-header">
                <h3><i class="fas fa-star"></i> You May Also Like</h3>
                <span class="section-subtitle">Based on your interests</span>
            </div>
            <div class="products-grid">
    `;
    
    for (let product of recommendedProducts) {
        html += `
            <div class="product-card" onclick="location.href='product-detail-universal.html?id=${product._id}'">
                <img src="${product.image || product.mainImage}" class="product-img" onerror="this.src='https://via.placeholder.com/200?text=No+Image'">
                <div class="product-info">
                    <h4 class="product-title">${escapeHtml(product.name)}</h4>
                    <div class="product-price">₹${product.price.toLocaleString('en-IN')}</div>
                    <button class="quick-add-cart" data-id="${product._id}">Add to Cart</button>
                </div>
            </div>
        `;
    }
    
    html += `</div></div>`;
    const content = document.getElementById('productContent');
    if (content) content.insertAdjacentHTML('beforeend', html);
    
    document.querySelectorAll('.quick-add-cart').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.stopPropagation();
            const productId = btn.dataset.id;
            const productRes = await fetch(`${API_URL}/products/${productId}`);
            const product = await productRes.json();
            addToCart(product, 1);
        });
    });
}

// Change main image
window.changeMainImage = function(url, element) {
    const mainImg = document.getElementById('mainProductImg');
    if (mainImg) mainImg.src = url;
    document.querySelectorAll('.thumb').forEach(thumb => thumb.classList.remove('active'));
    element.classList.add('active');
};

// ========== LOAD PRODUCT MAIN ==========
async function loadProduct() {
    const productId = getProductId();
    const content = document.getElementById('productContent');
    
    if (!productId) {
        if (content) content.innerHTML = '<div class="loading-spinner"><p>No product ID specified</p><button onclick="location.href=\'index.html\'">Go Home</button></div>';
        return;
    }
    
    if (content) content.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-pulse"></i><p>Loading product...</p></div>';
    
    try {
        const productResponse = await fetch(`${API_URL}/products/${productId}`);
        if (!productResponse.ok) throw new Error('Product not found');
        currentProduct = await productResponse.json();
        
        await loadRelatedProducts(currentProduct.category, currentProduct._id);
        await loadRecommendations(currentProduct.category);
        
        renderProduct(currentProduct);
        renderRelatedProducts();
        renderRecommendations();
        updateCartCount();
        
    } catch (error) {
        if (content) content.innerHTML = `<div class="loading-spinner"><p>Product not found</p><button onclick="location.href='index.html'">Continue Shopping</button></div>`;
    }
}

// ========== INITIALIZE ==========
document.addEventListener('DOMContentLoaded', () => {
    // Initialize DOM references
    productContent = document.getElementById('productContent');
    cartCountBadge = document.getElementById('cartCountBadge');
    cartItemsList = document.getElementById('cartItemsList');
    cartTotalPriceSpan = document.getElementById('cartTotalPrice');
    sideCart = document.getElementById('sideCart');
    cartOverlay = document.getElementById('cartOverlay');
    loginModal = document.getElementById('loginModal');
    toastMsg = document.getElementById('toastMsg');
    
    // Add styles with animations
    const style = document.createElement('style');
    style.textContent = `
        .loading-spinner { text-align: center; padding: 60px; }
        .product-detail-card { background: white; border-radius: 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; padding: 32px; margin-bottom: 32px; }
        .product-gallery { display: flex; flex-direction: column; gap: 16px; }
        .main-image { background: #fafafa; border-radius: 20px; padding: 20px; text-align: center; }
        .main-image img { max-width: 100%; max-height: 400px; object-fit: contain; }
        .thumbnail-row { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
        .thumb { width: 70px; height: 70px; object-fit: cover; border-radius: 12px; cursor: pointer; border: 2px solid transparent; }
        .thumb.active { border-color: #dd4d0a; }
        .price-block { background: #fef3e8; padding: 16px; border-radius: 16px; }
        .current-price { font-size: 32px; font-weight: 800; color: #dd4d0a; }
        .mrp { text-decoration: line-through; color: #878787; margin-left: 12px; }
        .discount-badge { background: #e53935; color: white; padding: 4px 12px; border-radius: 30px; margin-left: 12px; display: inline-block; }
        .action-buttons { display: flex; gap: 16px; margin: 16px 0; }
        .add-to-cart-btn, .buy-now-btn, .quick-action-btn { transition: all 0.2s ease !important; }
        .add-to-cart-btn:active, .buy-now-btn:active, .quick-action-btn:active { transform: scale(0.97) !important; }
        .add-to-cart-btn { flex: 1; background: #ff9f00; border: none; padding: 14px; border-radius: 12px; font-weight: 700; cursor: pointer; }
        .buy-now-btn { flex: 1; background: #fb641b; border: none; padding: 14px; border-radius: 12px; font-weight: 700; color: white; cursor: pointer; }
        .quick-actions { display: flex; gap: 12px; }
        .quick-action-btn { flex: 1; background: #f2f2f2; border: none; padding: 10px; border-radius: 30px; cursor: pointer; }
        .specs-description { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; background: white; border-radius: 24px; padding: 28px; }
        .specs-table { width: 100%; border-collapse: collapse; }
        .specs-table th, .specs-table td { padding: 10px; border-bottom: 1px solid #eee; text-align: left; }
        .specs-table th { width: 35%; font-weight: 600; }
        .features-list { list-style: none; padding: 0; }
        .features-list li { margin: 10px 0; }
        .features-list li i { color: #4caf50; margin-right: 10px; }
        .related-products-section, .recommended-section { background: white; border-radius: 24px; padding: 24px; margin-top: 32px; }
        .section-header { display: flex; justify-content: space-between; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 2px solid #dd4d0a; }
        .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }
        .product-card { border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden; cursor: pointer; transition: 0.2s; }
        .product-card:hover { transform: translateY(-4px); box-shadow: 0 8px 20px rgba(0,0,0,0.1); }
        .product-img { width: 100%; height: 180px; object-fit: cover; }
        .product-info { padding: 12px; text-align: center; }
        .product-title { font-size: 0.9rem; font-weight: 500; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .product-price { font-size: 1rem; font-weight: 700; color: #dd4d0a; margin-bottom: 8px; }
        .quick-add-cart { background: #ff9f00; border: none; padding: 6px; border-radius: 6px; color: white; cursor: pointer; width: 100%; }
        .cart-item { display: flex; gap: 12px; padding: 12px 0; border-bottom: 1px solid #eee; }
        .cart-item-img { width: 50px; height: 50px; object-fit: cover; border-radius: 8px; }
        .cart-item-details { flex: 1; }
        .cart-item-title { font-size: 13px; font-weight: 500; }
        .cart-item-price { font-size: 12px; color: #dd4d0a; }
        .cart-item-total { font-weight: 600; }
        .login-modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 2000; justify-content: center; align-items: center; }
        .login-modal.show { display: flex; }
        .modal-content { background: white; border-radius: 16px; width: 90%; max-width: 400px; }
        .modal-header { background: #dd4d0a; color: white; padding: 20px; display: flex; justify-content: space-between; }
        .modal-body { padding: 30px; }
        .modal-body input { width: 100%; padding: 12px; margin-bottom: 16px; border: 1px solid #ddd; border-radius: 8px; }
        .modal-login-btn { width: 100%; background: #dd4d0a; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; }
        .close-modal { background: none; border: none; font-size: 24px; cursor: pointer; color: white; }
        .cart-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1200; visibility: hidden; }
        .cart-overlay.open { visibility: visible; }
        .side-cart { position: fixed; top: 0; right: -400px; width: 380px; height: 100%; background: white; z-index: 1300; transition: right 0.3s; display: flex; flex-direction: column; }
        .side-cart.open { right: 0; }
        .cart-header { background: #dd4d0a; color: white; padding: 16px; display: flex; justify-content: space-between; }
        .cart-items-list { flex: 1; overflow-y: auto; padding: 16px; }
        .cart-footer { padding: 16px; border-top: 1px solid #ddd; }
        .checkout-btn { width: 100%; background: #dd4d0a; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; }
        .toast-message { position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: #212121; color: white; padding: 12px 24px; border-radius: 40px; z-index: 1500; opacity: 0; transition: opacity 0.3s; }
        .toast-message.show { opacity: 1; }
        @keyframes heartBeat { 0% { transform: scale(1); } 50% { transform: scale(1.2); } 100% { transform: scale(1); } }
        @keyframes checkMark { 0% { transform: scale(0); opacity: 0; } 50% { transform: scale(1.2); } 100% { transform: scale(1); opacity: 1; } }
        @media (max-width: 800px) { .product-detail-card { grid-template-columns: 1fr; } .specs-description { grid-template-columns: 1fr; } .products-grid { grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); } }
    `;
    document.head.appendChild(style);
    
    // Event listeners
    document.getElementById('loginBtn')?.addEventListener('click', () => {
        const modal = document.getElementById('loginModal');
        if (modal) modal.classList.add('show');
    });
    document.getElementById('closeModalBtn')?.addEventListener('click', closeLoginModal);
    document.getElementById('modalLoginBtn')?.addEventListener('click', handleLogin);
    document.getElementById('cartToggleBtn')?.addEventListener('click', openSideCart);
    document.getElementById('closeCartBtn')?.addEventListener('click', closeSideCart);
    document.getElementById('cartOverlay')?.addEventListener('click', closeSideCart);
    document.getElementById('checkoutBtn')?.addEventListener('click', () => {
        window.location.href = 'checkout.html';
    });
    
    // Close modal on outside click
    window.onclick = (event) => {
        const modal = document.getElementById('loginModal');
        if (event.target === modal) closeLoginModal();
        if (event.target === document.getElementById('cartOverlay')) closeSideCart();
    };
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                window.location.href = `index.html?search=${encodeURIComponent(searchInput.value)}`;
            }
        });
    }
    
    const token = localStorage.getItem('token');
    if (token) {
        isLoggedIn = true;
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) loginBtn.innerHTML = '<i class="fas fa-user-check"></i> Account';
    }
    
    updateCartCount();
    loadProduct();
});