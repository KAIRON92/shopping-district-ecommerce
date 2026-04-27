// ==================== WISHLIST - BACKEND CONNECTED ====================
const API_URL = 'http://localhost:5000/api';

let wishlistItems = [];

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

function getToken() {
    return localStorage.getItem('token');
}

// Show login prompt if not logged in
function showLoginPrompt() {
    const container = document.getElementById('wishlistContent');
    container.innerHTML = `
        <div class="login-prompt">
            <i class="fas fa-lock" style="font-size: 60px; color: #dd4d0a; margin-bottom: 20px;"></i>
            <h2>Login to View Wishlist</h2>
            <p>Save your favorite items and shop them later!</p>
            <div style="margin-top: 25px;">
                <button class="shop-now-btn" onclick="location.href='login.html'" style="margin-right: 10px;">Login</button>
                <button class="shop-now-btn" style="background: #dd4d0a;" onclick="location.href='signup.html'">Sign Up</button>
            </div>
        </div>
    `;
}

// Load wishlist from backend
async function loadWishlist() {
    if (!isLoggedIn()) {
        showLoginPrompt();
        updateCartCount();
        return;
    }

    const token = getToken();
    const container = document.getElementById('wishlistContent');

    try {
        const response = await fetch(`${API_URL}/wishlist`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 401) {
            localStorage.removeItem('token');
            showLoginPrompt();
            return;
        }

        if (!response.ok) {
            throw new Error('Failed to load wishlist');
        }

        wishlistItems = await response.json();
        console.log('✅ Wishlist loaded:', wishlistItems.length, 'items');
        renderWishlist();
        updateCartCount();

    } catch (error) {
        console.error('Error loading wishlist:', error);
        container.innerHTML = `
            <div class="empty-wishlist">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Error loading wishlist. Please try again.</p>
                <button class="shop-now-btn" onclick="loadWishlist()">Retry</button>
            </div>
        `;
    }
}

// Render wishlist items
function renderWishlist() {
    const container = document.getElementById('wishlistContent');

    if (!wishlistItems || wishlistItems.length === 0) {
        container.innerHTML = `
            <div class="empty-wishlist">
                <i class="far fa-heart"></i>
                <p>Your wishlist is empty!</p>
                <button class="shop-now-btn" onclick="location.href='index.html'">Start Shopping</button>
            </div>
        `;
        return;
    }

    let html = '<div class="wishlist-grid">';
    
    for (let item of wishlistItems) {
        const addedDate = item.addedAt ? new Date(item.addedAt).toLocaleDateString('en-IN') : 'Recently';
        
        html += `
            <div class="wishlist-item" data-id="${item._id}" data-product-id="${item.productId}">
                <img src="${item.productImage || 'https://via.placeholder.com/120?text=Product'}" 
                     class="item-image" 
                     alt="${item.productName}"
                     onerror="this.src='https://via.placeholder.com/120?text=No+Image'">
                <div class="item-details">
                    <a href="product-detail.html?id=${item.productId}" class="item-name">${item.productName}</a>
                    <div class="item-price">₹${(item.price || 0).toLocaleString('en-IN')}</div>
                    <div class="item-added"><i class="far fa-calendar-alt"></i> Added on ${addedDate}</div>
                    <div class="item-actions">
                        <button class="btn-add-cart" onclick="addToCartFromWishlist('${item.productId}', '${item.productName.replace(/'/g, "\\'")}', '${item.productImage}', ${item.price || 0})">
                            <i class="fas fa-shopping-cart"></i> Add to Cart
                        </button>
                        <button class="btn-remove" onclick="removeFromWishlist('${item._id}')">
                            <i class="fas fa-trash"></i> Remove
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

// Add to cart from wishlist
async function addToCartFromWishlist(productId, productName, productImage, price) {
    if (!isLoggedIn()) {
        showNotification('Please login to add items to cart', 'error');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }

    const token = getToken();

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
                price: price,
                quantity: 1
            })
        });

        if (response.ok) {
            showNotification(`✨ ${productName} added to cart!`, 'success');
            updateCartCount();
            
            // Optional: Remove from wishlist after adding to cart? (user choice)
            // Uncomment below if you want auto-remove
            // const wishlistItem = wishlistItems.find(item => item.productId == productId);
            // if (wishlistItem) removeFromWishlist(wishlistItem._id);
        } else {
            const error = await response.json();
            showNotification(error.message || 'Failed to add to cart', 'error');
        }
    } catch (error) {
        console.error('Add to cart error:', error);
        showNotification('Error adding to cart', 'error');
    }
}

// Remove from wishlist
async function removeFromWishlist(wishlistId) {
    if (!isLoggedIn()) return;

    const token = getToken();

    try {
        const response = await fetch(`${API_URL}/wishlist/${wishlistId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            showNotification('Removed from wishlist', 'success');
            loadWishlist(); // Reload wishlist
        } else {
            showNotification('Failed to remove from wishlist', 'error');
        }
    } catch (error) {
        console.error('Remove error:', error);
        showNotification('Error removing item', 'error');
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
        const response = await fetch(`${API_URL}/cart/count`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (cartCountSpan) cartCountSpan.innerText = data.count || 0;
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
    loadWishlist();
});