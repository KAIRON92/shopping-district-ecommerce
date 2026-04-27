// ==================== PRODUCT DETAIL PAGE ====================
const API_URL = 'http://localhost:5000/api';

let currentProduct = null;
let currentQuantity = 1;

// Get product ID from URL
function getProductId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

// Load product from backend
async function loadProduct() {
    const productId = getProductId();
    
    if (!productId) {
        showError('No product ID specified');
        return;
    }

    const container = document.getElementById('productDetailContent');
    
    try {
        const response = await fetch(`${API_URL}/products/${productId}`);
        
        if (!response.ok) {
            throw new Error('Product not found');
        }
        
        currentProduct = await response.json();
        console.log('✅ Product loaded:', currentProduct);
        renderProduct(currentProduct);
        updateCartCount();
        
    } catch (error) {
        console.error('Error loading product:', error);
        container.innerHTML = `
            <div style="background: white; border-radius: 12px; padding: 60px; text-align: center;">
                <i class="fas fa-exclamation-triangle" style="font-size: 60px; color: #ff4444;"></i>
                <h2 style="margin-top: 20px;">Product Not Found</h2>
                <p>The product you're looking for doesn't exist or has been removed.</p>
                <button class="add-to-cart-btn" onclick="location.href='index.html'" style="margin-top: 20px;">Continue Shopping</button>
            </div>
        `;
    }
}

// Render product details
function renderProduct(product) {
    const container = document.getElementById('productDetailContent');
    
    const mrp = Math.round(product.price * 1.3);
    const discountPercent = Math.round((1 - product.price / mrp) * 100);
    const inStock = (product.stock || 10) > 0;
    
    const html = `
        <div class="product-card-detail">
            <div class="product-image-section">
                <img src="${product.image}" class="product-image-main" alt="${product.name}" 
                     onerror="this.src='https://via.placeholder.com/400?text=No+Image'">
            </div>
            <div class="product-info-section">
                <span class="product-category"><i class="fas fa-tag"></i> ${product.category || 'Uncategorized'}</span>
                <h1 class="product-name">${product.name}</h1>
                
                <div class="product-price">
                    ₹${product.price.toLocaleString('en-IN')}
                    <span class="product-original">₹${mrp.toLocaleString('en-IN')}</span>
                    <span class="product-discount">${discountPercent}% off</span>
                </div>
                
                <div class="stock-status">
                    ${inStock ? '<span class="in-stock"><i class="fas fa-check-circle"></i> In Stock</span>' : '<span class="out-stock"><i class="fas fa-times-circle"></i> Out of Stock</span>'}
                </div>
                
                <div class="product-description">
                    ${product.description || 'This product is crafted with premium quality materials. Perfect for your daily needs and style requirements. Shop with confidence with our 30-day return policy.'}
                </div>
                
                <div class="quantity-selector">
                    <button class="qty-btn" id="decreaseQty">−</button>
                    <span class="qty-value" id="qtyValue">1</span>
                    <button class="qty-btn" id="increaseQty">+</button>
                </div>
                
                <div>
                    <button class="add-to-cart-btn" id="addToCartBtn">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="buy-now-btn" id="buyNowBtn">
                        Buy Now
                    </button>
                </div>
            </div>
        </div>
    `;
    
    container.innerHTML = html;
    
    // Attach event listeners
    document.getElementById('decreaseQty')?.addEventListener('click', () => {
        if (currentQuantity > 1) {
            currentQuantity--;
            document.getElementById('qtyValue').innerText = currentQuantity;
        }
    });
    
    document.getElementById('increaseQty')?.addEventListener('click', () => {
        if (inStock && currentQuantity < (product.stock || 10)) {
            currentQuantity++;
            document.getElementById('qtyValue').innerText = currentQuantity;
        }
    });
    
    document.getElementById('addToCartBtn')?.addEventListener('click', () => addToCart(product, currentQuantity));
    document.getElementById('buyNowBtn')?.addEventListener('click', () => buyNow(product, currentQuantity));
}

// Add to cart function
async function addToCart(product, quantity) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        showNotification('Please login to add items to cart', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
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
                productImage: product.image,
                price: product.price,
                quantity: quantity
            })
        });
        
        if (response.ok) {
            showNotification(`✨ ${quantity} × ${product.name} added to cart!`, 'success');
            updateCartCount();
        } else {
            showNotification('Failed to add to cart', 'error');
        }
    } catch (error) {
        console.error('Add to cart error:', error);
        showNotification('Error adding to cart', 'error');
    }
}

// Buy now function
async function buyNow(product, quantity) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        showNotification('Please login to continue', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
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
                productImage: product.image,
                price: product.price,
                quantity: quantity
            })
        });
        
        if (response.ok) {
            showNotification('Redirecting to checkout...', 'success');
            setTimeout(() => {
                window.location.href = 'cart.html';
            }, 1000);
        } else {
            showNotification('Failed to add to cart', 'error');
        }
    } catch (error) {
        console.error('Buy now error:', error);
        showNotification('Error processing request', 'error');
    }
}

// Update cart count in navbar
async function updateCartCount() {
    const token = localStorage.getItem('token');
    const cartCountSpan = document.getElementById('cartCount');
    
    if (!token) {
        if (cartCountSpan) cartCountSpan.innerText = '0';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/cart`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        const totalItems = data.items?.reduce((sum, item) => sum + (item.quantity || 1), 0) || 0;
        if (cartCountSpan) cartCountSpan.innerText = totalItems;
    } catch (error) {
        console.log('Error fetching cart count:', error);
    }
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${type === 'success' ? '#388e3c' : '#ff4444'};
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        font-weight: 500;
    `;
    notification.innerText = message;
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function showError(message) {
    const container = document.getElementById('productDetailContent');
    container.innerHTML = `
        <div style="background: white; border-radius: 12px; padding: 60px; text-align: center;">
            <i class="fas fa-exclamation-triangle" style="font-size: 60px; color: #ff4444;"></i>
            <h2 style="margin-top: 20px;">Error</h2>
            <p>${message}</p>
            <button class="add-to-cart-btn" onclick="location.href='index.html'" style="margin-top: 20px;">Continue Shopping</button>
        </div>
    `;
}

// Add animation style
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProduct();
});