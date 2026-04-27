// ==================== MAIN SCRIPT.JS - COMPLETE VERSION ====================
const API_URL = 'http://localhost:5000/api';

// Global variables
let allProducts = [];
let currentCategory = "all";
let currentSearchTerm = "";

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', async () => {
    await loadProducts();
    loadCategories();
    initDropdowns();
    initLanguageDropdown();
    initDrawer();
    initResponsiveNavbar();
    checkAuth();
    updateCartCount();
    
    // Search functionality
    const searchInput = document.getElementById('searchInputHero');
    const searchBtn = document.getElementById('searchBtnHero');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearchTerm = e.target.value.toLowerCase();
            filterProducts();
        });
    }
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            if (searchInput) {
                currentSearchTerm = searchInput.value.toLowerCase();
                filterProducts();
            }
        });
    }
    
    // Shop now button
    const shopNowBtn = document.getElementById('shopNowBtn');
    if (shopNowBtn) {
        shopNowBtn.onclick = () => {
            document.getElementById('products').scrollIntoView({ behavior: 'smooth' });
        };
    }
    
    // Newsletter subscription
    const subBtn = document.getElementById('subBtn');
    if (subBtn) {
        subBtn.onclick = () => {
            const email = document.getElementById('newsEmail').value;
            if (email) {
                showNotification('🎉 Subscribed successfully!');
                document.getElementById('newsEmail').value = '';
            } else {
                showNotification('Please enter your email!', 'error');
            }
        };
    }
    
    // Location icon
    const locationIcon = document.getElementById('locationIcon');
    if (locationIcon) {
        locationIcon.addEventListener('click', () => {
            window.location.href = 'location.html';
        });
    }
    
    // Floating elements
    initFloatingElements();
});

// ==================== LOAD PRODUCTS ====================
async function loadProducts() {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    grid.innerHTML = '<div class="empty-msg" style="text-align:center; padding:50px;">Loading products...</div>';
    
    try {
        const response = await fetch(`${API_URL}/products`);
        if (!response.ok) throw new Error('Failed to load products');
        
        allProducts = await response.json();
        console.log('✅ Products loaded:', allProducts.length);
        
        if (allProducts.length === 0) {
            grid.innerHTML = '<div class="empty-msg" style="text-align:center; padding:50px;">No products available. Admin can add products.</div>';
            return;
        }
        
        renderProducts(allProducts);
        
    } catch (error) {
        console.error('Error loading products:', error);
        grid.innerHTML = '<div class="empty-msg" style="text-align:center; padding:50px;">Error loading products. Please check if backend server is running on port 5000.</div>';
    }
}

// ==================== RENDER PRODUCTS ====================
function renderProducts(productsToRender) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;
    
    if (productsToRender.length === 0) {
        grid.innerHTML = '<div class="empty-msg" style="text-align:center; padding:50px;">No products found.</div>';
        return;
    }
    
    grid.innerHTML = productsToRender.map(product => `
        <div class="product-card" data-id="${product._id}" data-category="${product.category || 'general'}">
            <a href="product-detail.html?id=${product._id}" class="product-card-link">
                <img src="${product.image}" class="product-img" loading="lazy" 
                     onerror="this.src='https://via.placeholder.com/300?text=No+Image'">
                <div class="product-info">
                    <h3 class="product-title">${product.name}</h3>
                    ${product.showPrice !== false ? `<div class="product-price">₹${(product.price || 0).toLocaleString('en-IN')}</div>` : ''}
                </div>
            </a>
            <div class="product-buttons" style="display: flex; gap: 10px; padding: 0 16px 16px 16px;">
                <button class="add-to-cart-btn" data-id="${product._id}" style="flex:1; background:#ff9f00; border:none; padding:8px; border-radius:8px; color:white; cursor:pointer;">
                    <i class="fas fa-shopping-cart"></i> Add to Cart
                </button>
                <button class="add-to-wishlist-btn" data-id="${product._id}" data-name="${product.name}" data-image="${product.image}" data-price="${product.price}" style="flex:0.3; background:#ff6b35; border:none; padding:8px; border-radius:8px; color:white; cursor:pointer;">
                    <i class="fas fa-heart"></i>
                </button>
            </div>
        </div>
    `).join('');
    
    // Add to Cart buttons
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            const productId = btn.dataset.id;
            await addToCart(productId);
        });
    });
    
    // Add to Wishlist buttons
    document.querySelectorAll('.add-to-wishlist-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();
            const productId = btn.dataset.id;
            const productName = btn.dataset.name;
            const productImage = btn.dataset.image;
            const productPrice = btn.dataset.price;
            await addToWishlist(productId, productName, productImage, productPrice);
        });
    });
    
    setTimeout(() => { filterProducts(); }, 100);
}

// ==================== FILTER PRODUCTS ====================
function filterProducts() {
    const productCards = document.querySelectorAll('.product-card');
    
    productCards.forEach((card) => {
        const productCategory = card.getAttribute('data-category');
        const productTitle = card.querySelector('.product-title')?.innerText.toLowerCase() || '';
        const matchesCategory = currentCategory === "all" || productCategory === currentCategory;
        const matchesSearch = productTitle.includes(currentSearchTerm) || currentSearchTerm === "";
        
        if (matchesCategory && matchesSearch) {
            card.style.display = '';
        } else {
            card.style.display = 'none';
        }
    });
}

// ==================== ADD TO CART ====================
async function addToCart(productId) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        showNotification('Please login to add items to cart', 'error');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }
    
    try {
        // Fetch product details
        const productRes = await fetch(`${API_URL}/products/${productId}`);
        if (!productRes.ok) throw new Error('Product not found');
        const product = await productRes.json();
        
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
                quantity: 1
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification(`✨ ${product.name} added to cart!`, 'success');
            updateCartCount();
        } else {
            showNotification(data.message || 'Failed to add to cart', 'error');
        }
    } catch (error) {
        console.error('Add to cart error:', error);
        showNotification('Error adding to cart. Make sure backend is running.', 'error');
    }
}

// ==================== ADD TO WISHLIST ====================
async function addToWishlist(productId, productName, productImage, productPrice) {
    const token = localStorage.getItem('token');
    
    if (!token) {
        showNotification('Please login to add items to wishlist', 'error');
        setTimeout(() => window.location.href = 'login.html', 1500);
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/wishlist/add`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                productId: productId,
                productName: productName,
                productImage: productImage,
                price: parseInt(productPrice) || 0
            })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showNotification(`❤️ ${productName} added to wishlist!`, 'success');
        } else if (response.status === 400) {
            showNotification('Product already in wishlist', 'error');
        } else {
            showNotification(data.message || 'Failed to add to wishlist', 'error');
        }
    } catch (error) {
        console.error('Add to wishlist error:', error);
        showNotification('Error adding to wishlist', 'error');
    }
}

// ==================== UPDATE CART COUNT ====================
async function updateCartCount() {
    const token = localStorage.getItem('token');
    const cartCountSpan = document.getElementById('navCartCount');
    if (!cartCountSpan) return;
    
    if (!token) {
        cartCountSpan.textContent = '0';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/cart/count`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        cartCountSpan.textContent = data.count || 0;
    } catch (error) {
        console.log('Error fetching cart count:', error);
    }
}

// ==================== CATEGORIES ====================
const categories = [
    { name: "All Products", icon: "fas fa-th-large", catKey: "all" },
    { name: "Electronics", icon: "fas fa-laptop", catKey: "electronics" },
    { name: "Fashion", icon: "fas fa-shirt", catKey: "fashion" },
    { name: "Footwear", icon: "fas fa-shoe-prints", catKey: "footwear" },
    { name: "Accessories", icon: "fas fa-clock", catKey: "accessories" },
    { name: "Home & Living", icon: "fas fa-couch", catKey: "home" },
];

function loadCategories() {
    const categoriesGrid = document.getElementById('categoriesGrid');
    if (!categoriesGrid) return;
    
    categoriesGrid.innerHTML = categories.map(cat => `
        <a href="#" class="category-item ${cat.catKey === 'all' ? 'all-category' : ''}" data-cat="${cat.catKey}">
            <i class="${cat.icon}"></i> ${cat.name}
        </a>
    `).join('');
    
    document.querySelectorAll('.category-item').forEach(cat => {
        cat.addEventListener('click', (e) => {
            e.preventDefault();
            currentCategory = cat.getAttribute('data-cat');
            filterProducts();
            document.getElementById('shopDropdown')?.classList.remove('show');
            document.getElementById('shopDropdownOverlay')?.classList.remove('show');
        });
    });
}

// ==================== AUTH FUNCTIONS ====================
function checkAuth() {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
        const user = JSON.parse(userData);
        const authLinks = document.getElementById('authLinks');
        const userMenu = document.getElementById('userMenu');
        const usernameDisplay = document.getElementById('usernameDisplay');
        
        if (authLinks) authLinks.style.display = 'none';
        if (userMenu) userMenu.style.display = 'block';
        if (usernameDisplay) usernameDisplay.textContent = user.name?.split(' ')[0] || 'User';
    } else {
        const authLinks = document.getElementById('authLinks');
        const userMenu = document.getElementById('userMenu');
        if (authLinks) authLinks.style.display = 'flex';
        if (userMenu) userMenu.style.display = 'none';
    }
}

// Logout
document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.removeItem('token');
    localStorage.removeItem('userData');
    window.location.href = 'index.html';
});

// ==================== UI HELPER ====================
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
    setTimeout(() => notification.remove(), 3000);
}

// Add animation style
const notifStyle = document.createElement('style');
notifStyle.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(notifStyle);

// ==================== DROPDOWNS & DRAWER ====================
function initDropdowns() {
    const shopBtn = document.getElementById('shopDropdownBtn');
    const shopDropdown = document.getElementById('shopDropdown');
    const shopOverlay = document.getElementById('shopDropdownOverlay');
    
    if (shopBtn && shopDropdown && shopOverlay) {
        shopBtn.addEventListener('click', (e) => {
            e.preventDefault();
            shopDropdown.classList.toggle('show');
            shopOverlay.classList.toggle('show');
        });
        shopOverlay.addEventListener('click', () => {
            shopDropdown.classList.remove('show');
            shopOverlay.classList.remove('show');
        });
    }
}

function initLanguageDropdown() {
    const languageBtn = document.getElementById('languageBtn');
    const langDropdown = document.getElementById('langDropdown');
    const langOverlay = document.getElementById('langOverlay');
    
    if (languageBtn && langDropdown && langOverlay) {
        languageBtn.addEventListener('click', (e) => {
            e.preventDefault();
            langDropdown.classList.toggle('show');
            langOverlay.classList.toggle('show');
        });
        langOverlay.addEventListener('click', () => {
            langDropdown.classList.remove('show');
            langOverlay.classList.remove('show');
        });
    }
}

function initDrawer() {
    const menuDrawerBtn = document.getElementById('menuDrawerBtn');
    const sideDrawer = document.getElementById('sideDrawer');
    const drawerOverlay = document.getElementById('drawerOverlay');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');
    
    if (menuDrawerBtn && sideDrawer && drawerOverlay) {
        menuDrawerBtn.addEventListener('click', () => {
            sideDrawer.classList.add('open');
            drawerOverlay.classList.add('show');
        });
        if (closeDrawerBtn) {
            closeDrawerBtn.addEventListener('click', () => {
                sideDrawer.classList.remove('open');
                drawerOverlay.classList.remove('show');
            });
        }
        drawerOverlay.addEventListener('click', () => {
            sideDrawer.classList.remove('open');
            drawerOverlay.classList.remove('show');
        });
    }
}

function initResponsiveNavbar() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    
    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('show');
            navLinks.style.display = navLinks.classList.contains('show') ? 'flex' : 'none';
        });
    }
}

function initFloatingElements() {
    // Back to top
    const floatingArrow = document.getElementById('floatingArrow');
    if (floatingArrow) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 800) {
                floatingArrow.classList.add('show');
            } else {
                floatingArrow.classList.remove('show');
            }
        });
        floatingArrow.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    
    // WhatsApp
    const floatingWhatsApp = document.getElementById('floatingWhatsApp');
    if (floatingWhatsApp) {
        floatingWhatsApp.addEventListener('click', () => {
            window.open('https://wa.me/91967950XXXX', '_blank');
        });
    }
    
    // Cart drawer
    const navCartIcon = document.getElementById('navCartIcon');
    const cartDrawer = document.getElementById('cartDrawer');
    const cartDrawerOverlay = document.getElementById('cartDrawerOverlay');
    const closeDrawerBtn = document.getElementById('closeDrawerBtn');
    
    if (navCartIcon && cartDrawer && cartDrawerOverlay) {
        navCartIcon.addEventListener('click', () => {
            cartDrawer.classList.add('show');
            cartDrawerOverlay.classList.add('show');
            loadCartDrawer();
        });
        if (closeDrawerBtn) {
            closeDrawerBtn.addEventListener('click', () => {
                cartDrawer.classList.remove('show');
                cartDrawerOverlay.classList.remove('show');
            });
        }
        cartDrawerOverlay.addEventListener('click', () => {
            cartDrawer.classList.remove('show');
            cartDrawerOverlay.classList.remove('show');
        });
    }
}

async function loadCartDrawer() {
    const token = localStorage.getItem('token');
    const drawerBody = document.getElementById('cartDrawerBody');
    const drawerFooter = document.getElementById('cartDrawerFooter');
    
    if (!token) {
        if (drawerBody) drawerBody.innerHTML = `<div class="login-prompt-drawer">Login to see cart</div>`;
        if (drawerFooter) drawerFooter.style.display = 'none';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/cart`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        const items = data.items || [];
        
        if (items.length === 0) {
            drawerBody.innerHTML = '<div class="empty-msg">Cart is empty</div>';
            drawerFooter.style.display = 'none';
        } else {
            let html = '';
            items.forEach(item => {
                html += `
                    <div class="drawer-item">
                        <img src="${item.productImage}" class="drawer-item-img">
                        <div class="drawer-item-info">
                            <div class="drawer-item-title">${item.productName}</div>
                            <div class="drawer-item-price">₹${item.price} x ${item.quantity}</div>
                        </div>
                    </div>
                `;
            });
            drawerBody.innerHTML = html;
            drawerFooter.style.display = 'block';
        }
    } catch (error) {
        drawerBody.innerHTML = '<div class="empty-msg">Error loading cart</div>';
    }
}