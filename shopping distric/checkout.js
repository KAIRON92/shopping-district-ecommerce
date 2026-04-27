const API_URL = 'http://localhost:5000/api';

let cartItems = [];
let addresses = [];
let selectedAddressId = null;
let selectedPaymentMethod = 'cod';
let cartData = null;

function isLoggedIn() {
    return localStorage.getItem('token') !== null;
}

function getToken() {
    return localStorage.getItem('token');
}

function showNotification(message, isError = false) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: ${isError ? '#f44336' : '#4caf50'};
        color: white;
        padding: 12px 24px;
        border-radius: 8px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.innerText = message;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

async function loadCart() {
    const token = getToken();
    try {
        const response = await fetch(`${API_URL}/cart`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        cartData = await response.json();
        cartItems = cartData.items || [];
        return cartItems.length > 0;
    } catch (error) {
        console.error('Error loading cart:', error);
        return false;
    }
}

async function loadAddresses() {
    const token = getToken();
    try {
        const response = await fetch(`${API_URL}/address`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        addresses = await response.json();
        
        // Find default address
        const defaultAddr = addresses.find(a => a.isDefault);
        if (defaultAddr && !selectedAddressId) {
            selectedAddressId = defaultAddr._id;
        }
        return addresses;
    } catch (error) {
        console.error('Error loading addresses:', error);
        return [];
    }
}

function calculateTotals() {
    let totalAmount = 0;
    cartItems.forEach(item => {
        totalAmount += item.price * item.quantity;
    });
    const deliveryCharges = totalAmount > 999 ? 0 : 40;
    const finalAmount = totalAmount + deliveryCharges;
    return { totalAmount, deliveryCharges, finalAmount };
}

function renderCheckout() {
    const { totalAmount, deliveryCharges, finalAmount } = calculateTotals();
    
    // Addresses HTML
    let addressesHtml = '';
    if (addresses.length === 0) {
        addressesHtml = `
            <div style="text-align: center; padding: 20px;">
                <p>No addresses saved.</p>
                <a href="add-address.html?redirect=checkout" class="btn-link">+ Add New Address</a>
            </div>
        `;
    } else {
        addresses.forEach(addr => {
            const isSelected = selectedAddressId === addr._id;
            addressesHtml += `
                <div class="address-item ${isSelected ? 'selected' : ''}" onclick="selectAddress('${addr._id}')">
                    <div class="address-name">
                        <span>${addr.fullName}</span>
                        <span class="address-badge ${addr.isDefault ? 'default' : ''}">${addr.addressType} ${addr.isDefault ? '• Default' : ''}</span>
                    </div>
                    <div class="address-details">
                        ${addr.addressLine1}, ${addr.addressLine2 ? addr.addressLine2 + ', ' : ''}
                        ${addr.city}, ${addr.state} - ${addr.pincode}<br>
                        Phone: ${addr.phone}
                    </div>
                </div>
            `;
        });
        addressesHtml += `
            <div style="margin-top: 12px;">
                <a href="address-book.html" class="btn-link"><i class="fas fa-plus"></i> Add New Address</a>
            </div>
        `;
    }
    
    // Payment methods HTML
    const paymentMethods = [
        { id: 'cod', name: 'Cash on Delivery', icon: 'fas fa-money-bill-wave', desc: 'Pay when you receive' },
        { id: 'card', name: 'Credit/Debit Card', icon: 'fas fa-credit-card', desc: 'Pay via card' },
        { id: 'upi', name: 'UPI', icon: 'fas fa-mobile-alt', desc: 'Google Pay, PhonePe, etc.' }
    ];
    
    let paymentHtml = '';
    paymentMethods.forEach(method => {
        const isSelected = selectedPaymentMethod === method.id;
        paymentHtml += `
            <div class="payment-method ${isSelected ? 'selected' : ''}" onclick="selectPayment('${method.id}')">
                <i class="${method.icon}" style="font-size: 24px; color: #dd4d0a;"></i>
                <div style="flex: 1;">
                    <div style="font-weight: 500;">${method.name}</div>
                    <div style="font-size: 0.7rem; color: #666;">${method.desc}</div>
                </div>
                ${isSelected ? '<i class="fas fa-check-circle" style="color: #dd4d0a;"></i>' : ''}
            </div>
        `;
    });
    
    // Cart items HTML
    let cartHtml = '';
    cartItems.forEach(item => {
        cartHtml += `
            <div class="cart-item">
                <img src="${item.productImage}" class="cart-item-img" onerror="this.src='https://via.placeholder.com/60'">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.productName}</div>
                    <div class="cart-item-price">₹${item.price} x ${item.quantity}</div>
                </div>
                <div style="font-weight: 600;">₹${(item.price * item.quantity).toLocaleString()}</div>
            </div>
        `;
    });
    
    const html = `
        <div class="checkout-left">
            <!-- Address Section -->
            <div class="section-card">
                <div class="section-title">
                    <span><i class="fas fa-map-marker-alt"></i> Delivery Address</span>
                    <a href="address-book.html" class="btn-link">Manage Addresses</a>
                </div>
                <div id="addressList">
                    ${addressesHtml}
                </div>
            </div>
            
            <!-- Payment Section -->
            <div class="section-card">
                <div class="section-title">
                    <span><i class="fas fa-credit-card"></i> Payment Method</span>
                </div>
                ${paymentHtml}
            </div>
        </div>
        
        <div class="checkout-right">
            <div class="section-card">
                <div class="section-title">
                    <span><i class="fas fa-shopping-cart"></i> Order Summary</span>
                </div>
                <div>
                    ${cartHtml}
                </div>
                <div style="margin-top: 15px;">
                    <div class="price-row">
                        <span>Items Total</span>
                        <span>₹${totalAmount.toLocaleString()}</span>
                    </div>
                    <div class="price-row">
                        <span>Delivery Charges</span>
                        <span>${deliveryCharges === 0 ? 'FREE' : '₹' + deliveryCharges}</span>
                    </div>
                    <div class="price-row total-row">
                        <span>Total Amount</span>
                        <span>₹${finalAmount.toLocaleString()}</span>
                    </div>
                </div>
                <button class="place-order-btn" id="placeOrderBtn" ${!selectedAddressId ? 'disabled' : ''}>
                    Place Order
                </button>
                ${!selectedAddressId ? '<p style="color: red; font-size: 0.7rem; margin-top: 10px;">Please select a delivery address</p>' : ''}
            </div>
        </div>
    `;
    
    document.getElementById('checkoutContent').innerHTML = html;
    
    document.getElementById('placeOrderBtn')?.addEventListener('click', placeOrder);
}

function selectAddress(addressId) {
    selectedAddressId = addressId;
    renderCheckout();
}

function selectPayment(method) {
    selectedPaymentMethod = method;
    renderCheckout();
}

async function placeOrder() {
    if (!selectedAddressId) {
        showNotification('Please select a delivery address', true);
        return;
    }
    
    const selectedAddress = addresses.find(a => a._id === selectedAddressId);
    if (!selectedAddress) {
        showNotification('Invalid address', true);
        return;
    }
    
    const btn = document.getElementById('placeOrderBtn');
    btn.innerText = 'Processing...';
    btn.disabled = true;
    
    const token = getToken();
    const { finalAmount, totalAmount, deliveryCharges } = calculateTotals();
    
    try {
        const response = await fetch(`${API_URL}/orders/create`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                shippingAddress: {
                    fullName: selectedAddress.fullName,
                    phone: selectedAddress.phone,
                    address: `${selectedAddress.addressLine1}, ${selectedAddress.addressLine2 || ''} ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pincode}`,
                    city: selectedAddress.city,
                    state: selectedAddress.state,
                    pincode: selectedAddress.pincode
                },
                paymentMethod: selectedPaymentMethod
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification(`🎉 Order placed! Order ID: ${data.order.orderId}`);
            setTimeout(() => {
                window.location.href = `order-confirmation.html?orderId=${data.order.orderId}`;
            }, 1500);
        } else {
            showNotification(data.message || 'Failed to place order', true);
            btn.innerText = 'Place Order';
            btn.disabled = false;
        }
    } catch (error) {
        console.error('Order error:', error);
        showNotification('Error placing order', true);
        btn.innerText = 'Place Order';
        btn.disabled = false;
    }
}

async function init() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    const hasCartItems = await loadCart();
    if (!hasCartItems) {
        window.location.href = 'cart.html';
        return;
    }
    
    await loadAddresses();
    renderCheckout();
}

document.addEventListener('DOMContentLoaded', init);

const style = document.createElement('style');
style.textContent = `@keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
document.head.appendChild(style);