// ==================== BACKEND CONNECTED CART.JS ====================
const API_URL = 'http://localhost:5000/api';

// Global variables
let cartItems = [];
let allProducts = [];

// ==================== CHECK AUTH ====================
function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

function getToken() {
    return localStorage.getItem('token');
}

// ==================== LOAD PRODUCTS FROM BACKEND ====================
async function loadAllProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        if (response.ok) {
            allProducts = await response.json();
            console.log('✅ Products loaded:', allProducts.length);
        } else {
            console.error('Failed to load products');
        }
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// ==================== LOAD CART FROM BACKEND ====================
async function loadCart() {
    if (!isLoggedIn()) {
        showLoginMessage();
        return;
    }

    const token = getToken();
    
    try {
        const response = await fetch(`${API_URL}/cart`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            cartItems = data.items || [];
            console.log('✅ Cart loaded:', cartItems.length, 'items');
            showCartContent();
            renderCart();
            updateNavCartCount();
        } else if (response.status === 401) {
            localStorage.removeItem('token');
            showLoginMessage();
        } else {
            console.error('Failed to load cart');
            renderCart();
        }
    } catch (error) {
        console.error('Error loading cart:', error);
        renderCart();
    }
}

// ==================== UPDATE CART COUNT IN NAVBAR ====================
function updateNavCartCount() {
    const totalItems = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const cartCountSpan = document.getElementById('cartCount');
    if (cartCountSpan) {
        cartCountSpan.innerText = totalItems;
    }
}

// ==================== RENDER CART ====================
async function renderCart() {
    const container = document.getElementById('cartItemsList');
    const itemCountSpan = document.getElementById('itemCount');
    const totalItemsLabel = document.getElementById('totalItemsLabel');
    const totalMrpSpan = document.getElementById('totalMrp');
    const discountSpan = document.getElementById('discountAmount');
    const deliverySpan = document.getElementById('deliveryCharges');
    const totalAmountSpan = document.getElementById('totalAmount');
    const savingsMsg = document.getElementById('savingsMessage');

    if (!isLoggedIn()) {
        showLoginMessage();
        return;
    }

    if (!cartItems || cartItems.length === 0) {
        container.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Your cart is empty!</p>
                <button class="shop-now-btn" onclick="location.href='index.html'">Shop Now</button>
            </div>
        `;
        if (itemCountSpan) itemCountSpan.innerText = '0';
        if (totalItemsLabel) totalItemsLabel.innerText = '0';
        if (totalMrpSpan) totalMrpSpan.innerText = '₹0';
        if (discountSpan) discountSpan.innerText = '−₹0';
        if (deliverySpan) deliverySpan.innerText = '₹0';
        if (totalAmountSpan) totalAmountSpan.innerText = '₹0';
        if (savingsMsg) savingsMsg.innerHTML = '';
        return;
    }

    const itemCount = cartItems.reduce((s, item) => s + (item.quantity || 1), 0);
    if (itemCountSpan) itemCountSpan.innerText = itemCount;
    if (totalItemsLabel) totalItemsLabel.innerText = itemCount;

    let totalAmount = 0;
    let itemsHtml = '';

    for (let item of cartItems) {
        const itemTotal = (item.price || 0) * (item.quantity || 1);
        totalAmount += itemTotal;

        const mrp = item.price ? Math.round(item.price * 1.3) : item.price;
        const discountPercent = mrp > item.price ? Math.round((1 - item.price / mrp) * 100) : 0;

        itemsHtml += `
            <div class="cart-item" data-id="${item.productId}">
                <img src="${item.productImage || 'https://via.placeholder.com/112?text=Product'}" 
                     class="cart-item-img" alt="${item.productName}" 
                     onerror="this.src='https://via.placeholder.com/112?text=No+Image'">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.productName}</div>
                    <div class="cart-item-price">
                        ₹${(item.price || 0).toLocaleString('en-IN')}
                        ${mrp > item.price ? `<span class="cart-item-original">₹${mrp.toLocaleString('en-IN')}</span>` : ''}
                        ${discountPercent > 0 ? `<span class="cart-item-discount">${discountPercent}% off</span>` : ''}
                    </div>
                    <div class="quantity-control">
                        <button class="qty-btn" data-id="${item.productId}" data-delta="-1">−</button>
                        <span class="item-qty">${item.quantity || 1}</span>
                        <button class="qty-btn" data-id="${item.productId}" data-delta="1">+</button>
                        <button class="remove-btn" data-id="${item.productId}">REMOVE</button>
                    </div>
                </div>
                <div class="cart-item-total">
                    ₹${itemTotal.toLocaleString('en-IN')}
                    <span>Inclusive of tax</span>
                </div>
            </div>
        `;
    }

    container.innerHTML = itemsHtml;

    // Price details calculations
    const totalMrp = totalAmount * 1.3;
    const discount = totalMrp - totalAmount;
    let delivery = totalAmount > 999 ? 0 : 40;
    if (totalAmount === 0) delivery = 0;
    const finalAmount = totalAmount + delivery;

    if (totalMrpSpan) totalMrpSpan.innerText = `₹${Math.round(totalMrp).toLocaleString('en-IN')}`;
    if (discountSpan) discountSpan.innerText = `−₹${Math.round(discount).toLocaleString('en-IN')}`;
    if (deliverySpan) deliverySpan.innerText = delivery === 0 ? 'FREE' : `₹${delivery}`;
    if (totalAmountSpan) totalAmountSpan.innerText = `₹${Math.round(finalAmount).toLocaleString('en-IN')}`;
    if (savingsMsg) savingsMsg.innerHTML = discount > 0 ? `🎉 You saved ₹${Math.round(discount).toLocaleString('en-IN')} on this order!` : '';

    // Attach event listeners
    attachCartEvents();
}

// ==================== ATTACH CART EVENTS ====================
function attachCartEvents() {
    document.querySelectorAll('.qty-btn').forEach(btn => {
        btn.removeEventListener('click', handleQuantityChange);
        btn.addEventListener('click', handleQuantityChange);
    });
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.removeEventListener('click', handleRemoveItem);
        btn.addEventListener('click', handleRemoveItem);
    });
}

// ==================== UPDATE QUANTITY ====================
async function updateQuantity(productId, delta) {
    if (!isLoggedIn()) {
        showLoginMessage();
        return;
    }

    const token = getToken();
    const currentItem = cartItems.find(item => item.productId == productId);
    const newQuantity = (currentItem?.quantity || 0) + delta;

    if (newQuantity <= 0) {
        await removeFromCart(productId);
    } else {
        try {
            const response = await fetch(`${API_URL}/cart/update`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ productId, quantity: newQuantity })
            });

            if (response.ok) {
                await loadCart();
            } else if (response.status === 404) {
                await addToCart(productId, newQuantity);
            } else {
                console.error('Failed to update quantity');
            }
        } catch (error) {
            console.error('Error updating quantity:', error);
        }
    }
}

// ==================== ADD TO CART ====================
async function addToCart(productId, quantity = 1) {
    if (!isLoggedIn()) {
        showLoginMessage();
        return false;
    }

    const token = getToken();
    
    const product = allProducts.find(p => p._id == productId);
    if (!product) {
        console.error('Product not found');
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
                productId: product._id,
                productName: product.name,
                productImage: product.image,
                price: product.price,
                quantity: quantity
            })
        });

        if (response.ok) {
            await loadCart();
            showNotification(`${product.name} added to cart!`);
            return true;
        } else {
            console.error('Failed to add to cart');
            return false;
        }
    } catch (error) {
        console.error('Error adding to cart:', error);
        return false;
    }
}

// ==================== REMOVE FROM CART ====================
async function removeFromCart(productId) {
    if (!isLoggedIn()) return;

    const token = getToken();

    try {
        const response = await fetch(`${API_URL}/cart/remove/${productId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            await loadCart();
            showNotification('Item removed from cart');
        } else {
            console.error('Failed to remove item');
        }
    } catch (error) {
        console.error('Error removing item:', error);
    }
}

// ==================== HANDLE QUANTITY CHANGE ====================
async function handleQuantityChange(e) {
    const btn = e.currentTarget;
    const productId = btn.dataset.id;
    const delta = parseInt(btn.dataset.delta);
    await updateQuantity(productId, delta);
}

// ==================== HANDLE REMOVE ====================
async function handleRemoveItem(e) {
    const productId = e.currentTarget.dataset.id;
    await removeFromCart(productId);
}

// ==================== RENDER RECOMMENDATIONS ====================
async function renderRecommendations() {
    const grid = document.getElementById('recommendedGrid');
    if (!grid) return;

    if (!allProducts.length) {
        await loadAllProducts();
    }

    if (!allProducts.length) {
        grid.innerHTML = '<div style="text-align: center; padding: 40px;">No products found</div>';
        return;
    }

    const cartProductIds = cartItems.map(item => item.productId);
    const recommended = allProducts
        .filter(p => !cartProductIds.includes(p._id))
        .slice(0, 8);

    if (recommended.length === 0) {
        grid.innerHTML = '<div style="text-align: center; padding: 40px;">No recommendations available</div>';
        return;
    }

    let html = '';
    for (let product of recommended) {
        html += `
            <div class="recommend-card" onclick="location.href='product-detail.html?id=${product._id}'">
                <img src="${product.image}" class="recommend-img" alt="${product.name}" 
                     onerror="this.src='https://via.placeholder.com/200?text=No+Image'">
                <div class="recommend-details">
                    <div class="recommend-name">${product.name}</div>
                    <div class="recommend-price">
                        ₹${(product.price || 0).toLocaleString('en-IN')}
                    </div>
                    <button class="add-to-cart-rec" data-id="${product._id}">Add to Cart</button>
                </div>
            </div>
        `;
    }

    grid.innerHTML = html;

    document.querySelectorAll('.add-to-cart-rec').forEach(btn => {
        btn.removeEventListener('click', handleRecommendAdd);
        btn.addEventListener('click', handleRecommendAdd);
    });
}

// ==================== HANDLE RECOMMEND ADD ====================
async function handleRecommendAdd(e) {
    e.stopPropagation();
    const productId = e.currentTarget.dataset.id;
    const success = await addToCart(productId, 1);
    if (success) {
        const btn = e.currentTarget;
        const originalText = btn.innerText;
        btn.innerText = '✓ Added!';
        setTimeout(() => {
            btn.innerText = originalText;
        }, 1000);
    }
}

// ==================== CHECKOUT FUNCTION ====================
// async function checkout() {
//     if (!isLoggedIn()) {
//         showNotification('Please login to place order', 'error');
//         setTimeout(() => window.location.href = 'login.html', 1500);
//         return;
//     }

//     if (!cartItems || cartItems.length === 0) {
//         showNotification('Your cart is empty!', 'error');
//         return;
//     }

//     const checkoutBtn = document.getElementById('checkoutBtn');
//     const originalText = checkoutBtn.innerText;
//     checkoutBtn.innerText = 'Processing...';
//     checkoutBtn.disabled = true;

//     try {
//         const token = getToken();
        
//         const userRes = await fetch(`${API_URL}/auth/profile`, {
//             headers: { 'Authorization': `Bearer ${token}` }
//         });
//         const userData = await userRes.json();
        
//         const response = await fetch(`${API_URL}/orders/create`, {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//                 'Authorization': `Bearer ${token}`
//             },
//             body: JSON.stringify({
//                 shippingAddress: {
//                     fullName: userData.name,
//                     phone: userData.phone,
//                     address: userData.location?.address || 'Address not set',
//                     city: userData.location?.countryName || 'Not specified'
//                 },
//                 paymentMethod: 'cod'
//             })
//         });
        
//         const data = await response.json();
        
//         if (response.ok) {
//             showNotification(`🎉 Order placed! ID: ${data.order.orderId}`, 'success');
//             cartItems = [];
//             renderCart();
//             updateNavCartCount();
            
//             setTimeout(() => {
//                 window.location.href = `order-confirmation.html?orderId=${data.order.orderId}`;
//             }, 1500);
//         } else {
//             showNotification(data.message || 'Failed to place order', 'error');
//             checkoutBtn.innerText = originalText;
//             checkoutBtn.disabled = false;
//         }
//     } catch (error) {
//         console.error('Checkout error:', error);
//         showNotification('Error placing order. Please try again.', 'error');
//         checkoutBtn.innerText = originalText;
//         checkoutBtn.disabled = false;
//     }
// }
async function checkout() {
    if (!isLoggedIn()) {
        showNotification('Please login to place order', 'error');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }

    if (!cartItems || cartItems.length === 0) {
        showNotification('Your cart is empty!', 'error');
        return;
    }
    
    // Redirect to checkout page where user can select address & payment
    window.location.href = 'checkout.html';
}

// ==================== UI HELPER FUNCTIONS ====================
function showLoginMessage() {
    const loginMsg = document.getElementById('loginRequiredMsg');
    const cartContent = document.getElementById('cartContent');
    if (loginMsg) loginMsg.style.display = 'block';
    if (cartContent) cartContent.style.display = 'none';
}

function showCartContent() {
    const loginMsg = document.getElementById('loginRequiredMsg');
    const cartContent = document.getElementById('cartContent');
    if (loginMsg) loginMsg.style.display = 'none';
    if (cartContent) cartContent.style.display = 'block';
}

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

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async () => {
    await loadAllProducts();
    await loadCart();
    await renderRecommendations();

    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }

    const cartIcon = document.getElementById('cartIcon');
    if (cartIcon) {
        cartIcon.addEventListener('click', () => {
            location.href = 'cart.html';
        });
    }
});