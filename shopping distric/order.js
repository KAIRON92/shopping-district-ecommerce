// // Sample order data (each order can have multiple items)
// const ordersData = [
//   {
//     id: "ORD-1001",
//     date: "March 15, 2026",
//     status: "Delivered",
//     statusClass: "status-delivered",
//     items: [
//       {
//         name: "UltraSync Wireless Headphones",
//         price: 4999,
//         quantity: 1,
//         image: "https://th.bing.com/th/id/OIP.0QnoR0hz-Nx9f4-wvTuSfQHaHa?w=155&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
//         imageAlt: "Headphones"
//       },
//       {
//         name: "SmartFit Fitness Tracker",
//         price: 2999,
//         quantity: 2,
//         image: "https://th.bing.com/th/id/OIP.KSSCQW-Upy9eGwa6KCD1LAHaHa?w=193&h=192&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
//         imageAlt: "Fitness band"
//       }
//     ]
//   },
//   {
//     id: "ORD-1002",
//     date: "April 02, 2026",
//     status: "Shipped",
//     statusClass: "status-shipped",
//     items: [
//       {
//         name: "Vortex Mechanical Keyboard",
//         price: 8499,
//         quantity: 1,
//         image: "data:image/webp;base64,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",
//         imageAlt: "Keyboard"
//       }
//     ]
//   },
//   {
//     id: "ORD-1003",
//     date: "April 28, 2026",
//     status: "Processing",
//     statusClass: "status-processing",
//     items: [
//       {
//         name: "AeroGrip Gaming Mouse",
//         price: 3499,
//         quantity: 1,
//         image: "https://th.bing.com/th/id/OIP.CsEcYA7cJrlIbu601l3h5wHaFj?w=235&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
//         imageAlt: "Gaming mouse"
//       },
//       {
//         name: "RGB Extended Mouse Pad",
//         price: 1299,
//         quantity: 1,
//         image: "data:image/webp;base64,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",
//         imageAlt: "Mousepad"
//       }
//     ]
//   },
//   {
//     id: "ORD-1004",
//     date: "May 10, 2025",
//     status: "Delivered",
//     statusClass: "status-delivered",
//     items: [
//       {
//         name: "EdgeBook Pro 14",
//         price: 89999,
//         quantity: 1,
//         image: "data:image/webp;base64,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",
//         imageAlt: "Laptop"
//       }
//     ]
//   }
// ];

// // Helper: calculate total for an order
// function calculateOrderTotal(order) {
//   return order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
// }

// // Helper: get status icon
// function getStatusIcon(status) {
//   if (status === 'Delivered') return 'fa-check-circle';
//   if (status === 'Shipped') return 'fa-shipping-fast';
//   return 'fa-spinner';
// }

// // Get order details by ID
// function getOrderDetailsById(id) {
//   return ordersData.find(order => order.id === id);
// }

// // Render all orders
// function renderOrders() {
//   const container = document.getElementById('ordersList');
//   if (!container) return;

//   if (ordersData.length === 0) {
//     container.innerHTML = `<div class="empty-orders"><i class="fas fa-shopping-bag" style="font-size:48px; color:#cbd5e1"></i><h3>No orders yet</h3><p>Your order history will appear here.</p></div>`;
//     return;
//   }

//   let ordersHTML = '';
//   for (const order of ordersData) {
//     const totalAmount = calculateOrderTotal(order);
//     let itemsHTML = '';
//     for (const item of order.items) {
//       const itemSubtotal = item.price * item.quantity;
//       itemsHTML += `
//         <div class="order-item-row">
//           <div class="item-img">
//             <img src="${item.image}" alt="${item.imageAlt || item.name}" loading="lazy" onerror="this.src='https://placehold.co/100x100?text=Product'">
//           </div>
//           <div class="item-details">
//             <div class="item-name">${item.name}</div>
//             <div class="item-price">₹${item.price.toLocaleString('en-IN')}</div>
//             <div class="item-quantity">Qty: ${item.quantity}</div>
//           </div>
//           <div class="item-total">
//             <div class="label">Total</div>
//             <div class="amount">₹${itemSubtotal.toLocaleString('en-IN')}</div>
//           </div>
//         </div>
//       `;
//     }

//     ordersHTML += `
//       <div class="order-card" data-order-id="${order.id}">
//         <div class="order-header">
//           <div class="order-id"><i class="fas fa-receipt"></i> Order #${order.id}</div>
//           <div class="order-date"><i class="far fa-calendar-alt"></i> ${order.date}</div>
//           <div class="order-status ${order.statusClass}"><i class="fas ${getStatusIcon(order.status)}"></i> ${order.status}</div>
//         </div>
//         <div class="order-items">
//           ${itemsHTML}
//         </div>
//         <div class="order-footer">
//           <div class="order-total">Total paid: <span>₹${totalAmount.toLocaleString('en-IN')}</span></div>
//           <div style="display: flex; gap: 12px;">
//             <button class="btn-track" data-order="${order.id}"><i class="fas fa-map-marker-alt"></i> Track order</button>
//             <button class="btn-reorder" data-order="${order.id}"><i class="fas fa-redo-alt"></i> Buy again</button>
//           </div>
//         </div>
//       </div>
//     `;
//   }
//   container.innerHTML = ordersHTML;

//   // attach event listeners for Track & Buy again buttons (dynamic)
//   document.querySelectorAll('.btn-track').forEach(btn => {
//     btn.addEventListener('click', (e) => {
//       e.stopPropagation();
//       const orderId = btn.getAttribute('data-order');
//       const order = getOrderDetailsById(orderId);
//       alert(`📦 Tracking info for order ${orderId}:\nCurrent status: ${order?.status || 'Unknown'}\nEstimated delivery: within 2-3 business days.`);
//     });
//   });

//   document.querySelectorAll('.btn-reorder').forEach(btn => {
//     btn.addEventListener('click', (e) => {
//       e.stopPropagation();
//       const orderId = btn.getAttribute('data-order');
//       alert(`🛍️ Reorder placed for order ${orderId}! Items have been added to your cart.`);
//     });
//   });
// }

// // Mobile menu toggle
// function initMobileMenu() {
//   const menuBtn = document.getElementById('mobileMenu');
//   const navLinks = document.querySelector('.nav-links');
//   if (menuBtn && navLinks) {
//     menuBtn.addEventListener('click', () => {
//       navLinks.classList.toggle('show');
//     });
//     // close menu when a link is clicked (optional)
//     document.querySelectorAll('.nav-links a').forEach(link => {
//       link.addEventListener('click', () => navLinks.classList.remove('show'));
//     });
//   }
// }

// // Initialize page
// document.addEventListener('DOMContentLoaded', () => {
//   renderOrders();
//   initMobileMenu();
// });

// // ==================== BACKEND CONNECTED ORDERS.JS ====================
// const API_URL = 'http://localhost:5000/api';

// function getToken() { return localStorage.getItem('token'); }
// function isLoggedIn() { return localStorage.getItem('token') !== null; }

// function showNotification(message, isError = false) {
//     const toast = document.createElement('div');
//     toast.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:${isError ? '#f44336' : '#4caf50'}; color:white; padding:12px 24px; border-radius:8px; z-index:1100; animation:toastFade 2.5s forwards;`;
//     toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i> ${message}`;
//     document.body.appendChild(toast);
//     setTimeout(() => toast.remove(), 2500);
// }

// async function loadOrders() {
//     if (!isLoggedIn()) {
//         document.getElementById('ordersList').innerHTML = `<div class="empty-orders"><i class="fas fa-lock"></i><h3>Login to View Orders</h3><button onclick="location.href='login.html'">Login</button></div>`;
//         return;
//     }
    
//     try {
//         const response = await fetch(`${API_URL}/orders/my-orders`, { headers: { 'Authorization': `Bearer ${getToken()}` } });
//         if (response.status === 401) { localStorage.removeItem('token'); location.reload(); return; }
        
//         const orders = await response.json();
        
//         if (orders.length === 0) {
//             document.getElementById('ordersList').innerHTML = `<div class="empty-orders"><i class="fas fa-shopping-bag"></i><h3>No Orders Yet</h3><button onclick="location.href='index.html'">Start Shopping</button></div>`;
//             return;
//         }
        
//         let html = '';
//         for (const order of orders) {
//             const statusClass = `status-${order.status}`;
//             const statusIcon = order.status === 'delivered' ? 'fa-check-circle' : order.status === 'shipped' ? 'fa-shipping-fast' : 'fa-spinner';
            
//             let itemsHtml = '';
//             for (const item of order.items.slice(0, 2)) {
//                 itemsHtml += `
//                     <div class="order-item-row">
//                         <div class="item-img"><img src="${item.productImage}" onerror="this.src='https://via.placeholder.com/80'"></div>
//                         <div class="item-details"><div class="item-name">${item.productName}</div><div class="item-price">₹${item.price}</div><div class="item-quantity">Qty: ${item.quantity}</div></div>
//                         <div class="item-total">₹${item.price * item.quantity}</div>
//                     </div>
//                 `;
//             }
            
//             html += `
//                 <div class="order-card">
//                     <div class="order-header">
//                         <div class="order-id">${order.orderId}</div>
//                         <div class="order-date">${new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
//                         <div class="order-status ${statusClass}"><i class="fas ${statusIcon}"></i> ${order.status.toUpperCase()}</div>
//                     </div>
//                     <div class="order-items">${itemsHtml}</div>
//                     <div class="order-footer">
//                         <div class="order-total">Total: ₹${order.finalAmount.toLocaleString('en-IN')}</div>
//                         <button class="btn-view" onclick="location.href='order-details.html?orderId=${order.orderId}'">View Details</button>
//                     </div>
//                 </div>
//             `;
//         }
//         document.getElementById('ordersList').innerHTML = html;
//     } catch (error) {
//         document.getElementById('ordersList').innerHTML = '<div class="empty-orders"><p>Error loading orders</p></div>';
//     }
// }

// document.addEventListener('DOMContentLoaded', loadOrders);

// const style = document.createElement('style');
// style.textContent = `@keyframes toastFade { 0% { opacity: 0; transform: translateX(-50%) translateY(20px); } 15% { opacity: 1; transform: translateX(-50%) translateY(0); } 85% { opacity: 1; } 100% { opacity: 0; transform: translateX(-50%) translateY(20px); } }`;
// document.head.appendChild(style);

// ==================== BACKEND CONNECTED ORDERS.JS ====================
const API_URL = 'http://localhost:5000/api';

function getToken() { return localStorage.getItem('token'); }
function isLoggedIn() { return localStorage.getItem('token') !== null; }

async function loadOrders() {
    if (!isLoggedIn()) {
        document.getElementById('ordersList').innerHTML = `<div class="empty-orders"><i class="fas fa-lock"></i><h3>Login to View Orders</h3><button onclick="location.href='login.html'">Login</button></div>`;
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/orders/my-orders`, { headers: { 'Authorization': `Bearer ${getToken()}` } });
        if (response.status === 401) { localStorage.removeItem('token'); location.reload(); return; }
        
        const orders = await response.json();
        
        if (orders.length === 0) {
            document.getElementById('ordersList').innerHTML = `<div class="empty-orders"><i class="fas fa-shopping-bag"></i><h3>No Orders Yet</h3><button onclick="location.href='index.html'">Start Shopping</button></div>`;
            return;
        }
        
        let html = '';
        for (const order of orders) {
            html += `
                <div class="order-card">
                    <div class="order-header">
                        <div class="order-id">${order.orderId}</div>
                        <div class="order-date">${new Date(order.createdAt).toLocaleDateString('en-IN')}</div>
                        <div class="order-status status-${order.status}">${order.status.toUpperCase()}</div>
                    </div>
                    <div class="order-items">
                        ${order.items.slice(0, 2).map(item => `
                            <div class="order-item-row">
                                <div class="item-img"><img src="${item.productImage}" onerror="this.src='https://via.placeholder.com/80'"></div>
                                <div class="item-details"><div class="item-name">${item.productName}</div><div class="item-price">₹${item.price}</div><div class="item-quantity">Qty: ${item.quantity}</div></div>
                                <div class="item-total">₹${item.price * item.quantity}</div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="order-footer">
                        <div class="order-total">Total: ₹${order.finalAmount.toLocaleString('en-IN')}</div>
                        <button class="btn-view" onclick="location.href='order-details.html?orderId=${order.orderId}'">View Details</button>
                    </div>
                </div>
            `;
        }
        document.getElementById('ordersList').innerHTML = html;
    } catch (error) {
        document.getElementById('ordersList').innerHTML = '<div class="empty-orders"><p>Error loading orders</p></div>';
    }
}

document.addEventListener('DOMContentLoaded', loadOrders);