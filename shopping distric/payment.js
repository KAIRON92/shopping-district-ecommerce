// // Payment Data Storage
// let paymentMethods = {
//   cards: [],
//   upi: [],
//   bnpl: []
// };

// let editMode = false;
// let editPaymentId = null;
// let editPaymentType = null;
// let deleteTarget = null;

// // DOM Elements
// const cardsGrid = document.getElementById('cardsGrid');
// const upiGrid = document.getElementById('upiGrid');
// const bnplGrid = document.getElementById('bnplGrid');
// const cardsCount = document.getElementById('cardsCount');
// const upiCount = document.getElementById('upiCount');
// const bnplCount = document.getElementById('bnplCount');
// const emptyState = document.getElementById('emptyState');
// const openModalBtn = document.getElementById('openPaymentModalBtn');
// const paymentModal = document.getElementById('paymentModal');
// const deleteModal = document.getElementById('deleteModal');
// const cardDetailsModal = document.getElementById('cardDetailsModal');
// const closeModalBtn = document.getElementById('closeModalBtn');
// const closeDeleteModalBtn = document.getElementById('closeDeleteModalBtn');
// const closeCardDetailsBtn = document.getElementById('closeCardDetailsBtn');
// const closeCardDetailsModalBtn = document.getElementById('closeCardDetailsModalBtn');
// const cancelPaymentBtn = document.getElementById('cancelPaymentBtn');
// const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
// const savePaymentBtn = document.getElementById('savePaymentBtn');
// const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
// const modalTitle = document.getElementById('modalTitle');

// // Form inputs
// const paymentTypeRadios = document.querySelectorAll('input[name="paymentType"]');
// const cardFields = document.getElementById('cardFields');
// const upiFields = document.getElementById('upiFields');
// const bnplFields = document.getElementById('bnplFields');

// // Card fields
// const cardNumber = document.getElementById('cardNumber');
// const cardExpiry = document.getElementById('cardExpiry');
// const cardCvv = document.getElementById('cardCvv');
// const cardName = document.getElementById('cardName');

// // UPI fields
// const upiId = document.getElementById('upiId');
// const upiBank = document.getElementById('upiBank');

// // BNPL fields
// const bnplProvider = document.getElementById('bnplProvider');
// const bnplMobile = document.getElementById('bnplMobile');
// const bnplLimit = document.getElementById('bnplLimit');

// const setAsDefault = document.getElementById('setAsDefault');

// // Helper Functions
// function generateId() {
//   return 'pay_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
// }

// function showToast(message) {
//   const existingToast = document.querySelector('.toast-message');
//   if (existingToast) existingToast.remove();
  
//   const toast = document.createElement('div');
//   toast.className = 'toast-message';
//   toast.innerHTML = `<i class="fas fa-check-circle" style="margin-right: 8px;"></i>${message}`;
//   document.body.appendChild(toast);
  
//   setTimeout(() => {
//     toast.remove();
//   }, 2500);
// }

// function escapeHtml(str) {
//   if (!str) return '';
//   return str
//     .replace(/&/g, '&amp;')
//     .replace(/</g, '&lt;')
//     .replace(/>/g, '&gt;')
//     .replace(/"/g, '&quot;')
//     .replace(/'/g, '&#39;');
// }

// // Format card number for display
// function formatCardNumber(number) {
//   return '•••• ' + number.slice(-4);
// }

// // Render all payment methods
// function renderPaymentMethods() {
//   // Update counts
//   cardsCount.textContent = paymentMethods.cards.length;
//   upiCount.textContent = paymentMethods.upi.length;
//   bnplCount.textContent = paymentMethods.bnpl.length;
  
//   const totalMethods = paymentMethods.cards.length + paymentMethods.upi.length + paymentMethods.bnpl.length;
  
//   if (totalMethods === 0) {
//     emptyState.style.display = 'block';
//     cardsGrid.innerHTML = '';
//     upiGrid.innerHTML = '';
//     bnplGrid.innerHTML = '';
//     return;
//   }
  
//   emptyState.style.display = 'none';
  
//   // Render Cards
//   if (paymentMethods.cards.length === 0) {
//     cardsGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:20px; color:#999;">No saved cards</div>';
//   } else {
//     cardsGrid.innerHTML = paymentMethods.cards.map(card => `
//       <div class="payment-card ${card.isDefault ? 'default' : ''}">
//         ${card.isDefault ? '<div class="default-badge"><i class="fas fa-star"></i> DEFAULT</div>' : ''}
//         <div class="payment-card-content">
//           <div class="payment-card-header">
//             <div class="payment-icon card">
//               <i class="fas ${card.type === 'credit' ? 'fa-credit-card' : 'fa-id-card'}"></i>
//             </div>
//             <div class="payment-info">
//               <div class="payment-title">${escapeHtml(card.bank || 'Bank Card')}</div>
//               <div class="payment-subtitle">${escapeHtml(card.type === 'credit' ? 'Credit Card' : 'Debit Card')}</div>
//             </div>
//           </div>
//           <div class="payment-details">
//             <div class="detail-row">
//               <span class="detail-label">Card Number</span>
//               <span class="detail-value">${formatCardNumber(card.number)}</span>
//             </div>
//             <div class="detail-row">
//               <span class="detail-label">Expiry</span>
//               <span class="detail-value">${card.expiry}</span>
//             </div>
//             <div class="detail-row">
//               <span class="detail-label">Cardholder</span>
//               <span class="detail-value">${escapeHtml(card.name)}</span>
//             </div>
//           </div>
//         </div>
//         <div class="payment-actions">
//           <button class="btn-payment-action" onclick="viewCardDetails('${card.id}')">
//             <i class="fas fa-eye"></i> View Details
//           </button>
//           <button class="btn-payment-action" onclick="setAsDefaultPayment('${card.id}', 'card')">
//             <i class="fas fa-star"></i> Set Default
//           </button>
//           <button class="btn-payment-action" onclick="deletePaymentMethod('${card.id}', 'card')">
//             <i class="fas fa-trash"></i> Remove
//           </button>
//         </div>
//       </div>
//     `).join('');
//   }
  
//   // Render UPI
//   if (paymentMethods.upi.length === 0) {
//     upiGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:20px; color:#999;">No saved UPI IDs</div>';
//   } else {
//     upiGrid.innerHTML = paymentMethods.upi.map(upi => `
//       <div class="payment-card ${upi.isDefault ? 'default' : ''}">
//         ${upi.isDefault ? '<div class="default-badge"><i class="fas fa-star"></i> DEFAULT</div>' : ''}
//         <div class="payment-card-content">
//           <div class="payment-card-header">
//             <div class="payment-icon upi">
//               <i class="fas fa-mobile-alt"></i>
//             </div>
//             <div class="payment-info">
//               <div class="payment-title">${escapeHtml(upi.id)}</div>
//               <div class="payment-subtitle">${escapeHtml(upi.bank || 'UPI ID')}</div>
//             </div>
//           </div>
//         </div>
//         <div class="payment-actions">
//           <button class="btn-payment-action" onclick="setAsDefaultPayment('${upi.id}', 'upi')">
//             <i class="fas fa-star"></i> Set Default
//           </button>
//           <button class="btn-payment-action" onclick="deletePaymentMethod('${upi.id}', 'upi')">
//             <i class="fas fa-trash"></i> Remove
//           </button>
//         </div>
//       </div>
//     `).join('');
//   }
  
//   // Render BNPL
//   if (paymentMethods.bnpl.length === 0) {
//     bnplGrid.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:20px; color:#999;">No BNPL accounts activated</div>';
//   } else {
//     bnplGrid.innerHTML = paymentMethods.bnpl.map(bnpl => `
//       <div class="payment-card ${bnpl.isDefault ? 'default' : ''}">
//         ${bnpl.isDefault ? '<div class="default-badge"><i class="fas fa-star"></i> DEFAULT</div>' : ''}
//         <div class="payment-card-content">
//           <div class="payment-card-header">
//             <div class="payment-icon bnpl">
//               <i class="fas fa-clock"></i>
//             </div>
//             <div class="payment-info">
//               <div class="payment-title">${escapeHtml(bnpl.provider)}</div>
//               <div class="payment-subtitle">Buy Now Pay Later</div>
//             </div>
//           </div>
//           <div class="payment-details">
//             <div class="detail-row">
//               <span class="detail-label">Mobile Number</span>
//               <span class="detail-value">${escapeHtml(bnpl.mobile)}</span>
//             </div>
//             <div class="detail-row">
//               <span class="detail-label">Credit Limit</span>
//               <span class="detail-value">₹${bnpl.limit.toLocaleString('en-IN')}</span>
//             </div>
//           </div>
//         </div>
//         <div class="payment-actions">
//           <button class="btn-payment-action" onclick="setAsDefaultPayment('${bnpl.id}', 'bnpl')">
//             <i class="fas fa-star"></i> Set Default
//           </button>
//           <button class="btn-payment-action" onclick="deletePaymentMethod('${bnpl.id}', 'bnpl')">
//             <i class="fas fa-trash"></i> Remove
//           </button>
//         </div>
//       </div>
//     `).join('');
//   }
  
//   saveToLocalStorage();
// }

// // View card details
// window.viewCardDetails = function(id) {
//   const card = paymentMethods.cards.find(c => c.id === id);
//   if (card) {
//     const detailsHtml = `
//       <div class="card-details">
//         <div style="text-align:center; margin-bottom:20px;">
//           <i class="fas fa-credit-card" style="font-size:48px;"></i>
//         </div>
//         <div class="card-number-display" style="text-align:center;">${card.number}</div>
//         <div style="display:flex; justify-content:space-between; margin-top:20px;">
//           <div>
//             <div style="font-size:10px; opacity:0.7;">CARDHOLDER NAME</div>
//             <div style="font-weight:600;">${escapeHtml(card.name)}</div>
//           </div>
//           <div>
//             <div style="font-size:10px; opacity:0.7;">EXPIRY</div>
//             <div style="font-weight:600;">${card.expiry}</div>
//           </div>
//         </div>
//         <div style="margin-top:20px; padding-top:15px; border-top:1px solid rgba(255,255,255,0.2);">
//           <div style="font-size:10px; opacity:0.7;">CVV</div>
//           <div style="font-weight:600;">•••</div>
//         </div>
//       </div>
//     `;
//     document.getElementById('cardDetailsBody').innerHTML = detailsHtml;
//     cardDetailsModal.style.display = 'flex';
//   }
// };

// // Set as default payment method
// window.setAsDefaultPayment = function(id, type) {
//   // Remove default from all payment methods of the same type
//   if (type === 'card') {
//     paymentMethods.cards.forEach(card => card.isDefault = false);
//     const card = paymentMethods.cards.find(c => c.id === id);
//     if (card) card.isDefault = true;
//   } else if (type === 'upi') {
//     paymentMethods.upi.forEach(upi => upi.isDefault = false);
//     const upi = paymentMethods.upi.find(u => u.id === id);
//     if (upi) upi.isDefault = true;
//   } else if (type === 'bnpl') {
//     paymentMethods.bnpl.forEach(bnpl => bnpl.isDefault = false);
//     const bnpl = paymentMethods.bnpl.find(b => b.id === id);
//     if (bnpl) bnpl.isDefault = true;
//   }
  
//   renderPaymentMethods();
//   showToast('Default payment method updated');
// };

// // Delete payment method
// window.deletePaymentMethod = function(id, type) {
//   deleteTarget = { id, type };
//   deleteModal.style.display = 'flex';
// };

// function confirmDelete() {
//   if (deleteTarget) {
//     const { id, type } = deleteTarget;
    
//     if (type === 'card') {
//       paymentMethods.cards = paymentMethods.cards.filter(c => c.id !== id);
//     } else if (type === 'upi') {
//       paymentMethods.upi = paymentMethods.upi.filter(u => u.id !== id);
//     } else if (type === 'bnpl') {
//       paymentMethods.bnpl = paymentMethods.bnpl.filter(b => b.id !== id);
//     }
    
//     renderPaymentMethods();
//     showToast('Payment method deleted successfully');
//     deleteTarget = null;
//   }
//   deleteModal.style.display = 'none';
// }

// // Toggle payment method fields
// function togglePaymentFields() {
//   let selectedType = 'card';
//   for (const radio of paymentTypeRadios) {
//     if (radio.checked) {
//       selectedType = radio.value;
//       break;
//     }
//   }
  
//   cardFields.style.display = selectedType === 'card' ? 'block' : 'none';
//   upiFields.style.display = selectedType === 'upi' ? 'block' : 'none';
//   bnplFields.style.display = selectedType === 'bnpl' ? 'block' : 'none';
  
//   if (selectedType === 'bnpl') {
//     const randomLimit = Math.floor(Math.random() * 50000) + 10000;
//     bnplLimit.value = `₹${randomLimit.toLocaleString('en-IN')}`;
//   }
// }

// // Reset modal form
// function resetForm() {
//   document.querySelector('input[name="paymentType"][value="card"]').checked = true;
//   togglePaymentFields();
  
//   cardNumber.value = '';
//   cardExpiry.value = '';
//   cardCvv.value = '';
//   cardName.value = '';
//   upiId.value = '';
//   upiBank.value = '';
//   bnplProvider.value = '';
//   bnplMobile.value = '';
//   setAsDefault.checked = false;
  
//   editMode = false;
//   editPaymentId = null;
//   editPaymentType = null;
//   modalTitle.innerHTML = '<i class="fas fa-plus-circle"></i> Add Payment Method';
// }

// // Format card number input
// cardNumber.addEventListener('input', function(e) {
//   let value = e.target.value.replace(/\D/g, '');
//   if (value.length > 16) value = value.slice(0, 16);
//   let formatted = '';
//   for (let i = 0; i < value.length; i++) {
//     if (i > 0 && i % 4 === 0) formatted += ' ';
//     formatted += value[i];
//   }
//   e.target.value = formatted;
// });

// // Format expiry date
// cardExpiry.addEventListener('input', function(e) {
//   let value = e.target.value.replace(/\D/g, '');
//   if (value.length >= 2) {
//     value = value.slice(0, 2) + '/' + value.slice(2, 4);
//   }
//   e.target.value = value;
// });

// // Open modal for add
// function openModal() {
//   resetForm();
//   paymentModal.style.display = 'flex';
// }

// function closeModal() {
//   paymentModal.style.display = 'none';
// }

// function closeDeleteModal() {
//   deleteModal.style.display = 'none';
//   deleteTarget = null;
// }

// function closeCardDetailsModal() {
//   cardDetailsModal.style.display = 'none';
// }

// // Save payment method
// function savePaymentMethod() {
//   let selectedType = 'card';
//   for (const radio of paymentTypeRadios) {
//     if (radio.checked) {
//       selectedType = radio.value;
//       break;
//     }
//   }
  
//   if (selectedType === 'card') {
//     if (!cardNumber.value.trim() || cardNumber.value.replace(/\s/g, '').length < 16) {
//       showToast('Please enter valid card number');
//       return;
//     }
//     if (!cardExpiry.value.trim() || !cardExpiry.value.match(/^\d{2}\/\d{2}$/)) {
//       showToast('Please enter valid expiry date (MM/YY)');
//       return;
//     }
//     if (!cardCvv.value.trim() || cardCvv.value.length < 3) {
//       showToast('Please enter valid CVV');
//       return;
//     }
//     if (!cardName.value.trim()) {
//       showToast('Please enter cardholder name');
//       return;
//     }
    
//     const cardData = {
//       id: generateId(),
//       number: cardNumber.value.trim(),
//       expiry: cardExpiry.value.trim(),
//       cvv: cardCvv.value.trim(),
//       name: cardName.value.trim(),
//       type: 'debit',
//       bank: 'Bank Card',
//       isDefault: setAsDefault.checked && paymentMethods.cards.length === 0
//     };
    
//     if (setAsDefault.checked) {
//       paymentMethods.cards.forEach(card => card.isDefault = false);
//     }
    
//     paymentMethods.cards.push(cardData);
//     showToast('Card added successfully');
    
//   } else if (selectedType === 'upi') {
//     if (!upiId.value.trim() || !upiId.value.includes('@')) {
//       showToast('Please enter valid UPI ID (username@bank)');
//       return;
//     }
    
//     const upiData = {
//       id: generateId(),
//       upi: upiId.value.trim(),
//       id: upiId.value.trim(),
//       bank: upiBank.value.trim() || 'Bank Account',
//       isDefault: setAsDefault.checked && paymentMethods.upi.length === 0
//     };
    
//     if (setAsDefault.checked) {
//       paymentMethods.upi.forEach(upi => upi.isDefault = false);
//     }
    
//     paymentMethods.upi.push(upiData);
//     showToast('UPI ID added successfully');
    
//   } else if (selectedType === 'bnpl') {
//     if (!bnplProvider.value) {
//       showToast('Please select BNPL provider');
//       return;
//     }
//     if (!bnplMobile.value.trim() || !/^\d{10}$/.test(bnplMobile.value.trim())) {
//       showToast('Please enter valid 10-digit mobile number');
//       return;
//     }
    
//     const limit = parseInt(bnplLimit.value.replace(/[^0-9]/g, ''));
    
//     const bnplData = {
//       id: generateId(),
//       provider: bnplProvider.value,
//       mobile: bnplMobile.value.trim(),
//       limit: limit || 25000,
//       isDefault: setAsDefault.checked && paymentMethods.bnpl.length === 0
//     };
    
//     if (setAsDefault.checked) {
//       paymentMethods.bnpl.forEach(bnpl => bnpl.isDefault = false);
//     }
    
//     paymentMethods.bnpl.push(bnplData);
//     showToast('BNPL activated successfully');
//   }
  
//   renderPaymentMethods();
//   closeModal();
// }

// // Save to localStorage
// function saveToLocalStorage() {
//   localStorage.setItem('shoppingDistrictPayments', JSON.stringify(paymentMethods));
// }

// // Load from localStorage
// function loadFromLocalStorage() {
//   const saved = localStorage.getItem('shoppingDistrictPayments');
//   if (saved) {
//     try {
//       const parsed = JSON.parse(saved);
//       if (parsed.cards) paymentMethods.cards = parsed.cards;
//       if (parsed.upi) paymentMethods.upi = parsed.upi;
//       if (parsed.bnpl) paymentMethods.bnpl = parsed.bnpl;
//     } catch (e) {
//       console.log('Error loading payment methods');
//     }
//   }
  
//   // Add sample data if empty
//   if (paymentMethods.cards.length === 0 && paymentMethods.upi.length === 0 && paymentMethods.bnpl.length === 0) {
//     paymentMethods.cards = [
//       {
//         id: 'card1',
//         number: '4532 1234 5678 9012',
//         expiry: '12/28',
//         cvv: '123',
//         name: 'Ryan Modak',
//         type: 'credit',
//         bank: 'HDFC Bank',
//         isDefault: true
//       }
//     ];
//     paymentMethods.upi = [
//       {
//         id: 'upi1',
//         upi: 'ryan@okhdfcbank',
//         bank: 'HDFC Bank',
//         isDefault: false
//       }
//     ];
//     paymentMethods.bnpl = [
//       {
//         id: 'bnpl1',
//         provider: 'PayLater by SHOPPING DISTRICT',
//         mobile: '9876543210',
//         limit: 50000,
//         isDefault: false
//       }
//     ];
//   }
// }

// // Mobile menu toggle
// function initMobileMenu() {
//   const menuBtn = document.getElementById('mobileMenu');
//   const navLinks = document.querySelector('.nav-links');
//   if (menuBtn && navLinks) {
//     menuBtn.addEventListener('click', () => {
//       navLinks.classList.toggle('show');
//     });
//     document.querySelectorAll('.nav-links a').forEach(link => {
//       link.addEventListener('click', () => navLinks.classList.remove('show'));
//     });
//   }
// }

// // Event Listeners
// function initEventListeners() {
//   if (openModalBtn) openModalBtn.addEventListener('click', openModal);
//   if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
//   if (cancelPaymentBtn) cancelPaymentBtn.addEventListener('click', closeModal);
//   if (closeDeleteModalBtn) closeDeleteModalBtn.addEventListener('click', closeDeleteModal);
//   if (cancelDeleteBtn) cancelDeleteBtn.addEventListener('click', closeDeleteModal);
//   if (confirmDeleteBtn) confirmDeleteBtn.addEventListener('click', confirmDelete);
//   if (savePaymentBtn) savePaymentBtn.addEventListener('click', savePaymentMethod);
//   if (closeCardDetailsBtn) closeCardDetailsBtn.addEventListener('click', closeCardDetailsModal);
//   if (closeCardDetailsModalBtn) closeCardDetailsModalBtn.addEventListener('click', closeCardDetailsModal);
  
//   paymentTypeRadios.forEach(radio => {
//     radio.addEventListener('change', togglePaymentFields);
//   });
  
//   window.addEventListener('click', (event) => {
//     if (event.target === paymentModal) closeModal();
//     if (event.target === deleteModal) closeDeleteModal();
//     if (event.target === cardDetailsModal) closeCardDetailsModal();
//   });
// }

// // Initialize
// document.addEventListener('DOMContentLoaded', () => {
//   loadFromLocalStorage();
//   renderPaymentMethods();
//   initMobileMenu();
//   initEventListeners();
//   togglePaymentFields();
//   console.log('Payment Methods page loaded');
// });

// // ==================== BACKEND CONNECTED PAYMENT.JS ====================
// const API_URL = 'http://localhost:5000/api';

// let paymentMethods = { cards: [], upi: [], bnpl: [] };
// let editMode = false, editPaymentId = null, editPaymentType = null, deleteTarget = null;

// function getToken() { return localStorage.getItem('token'); }
// function isLoggedIn() { return localStorage.getItem('token') !== null; }

// function showToast(message, isError = false) {
//     const toast = document.createElement('div');
//     toast.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:${isError ? '#f44336' : '#4caf50'}; color:white; padding:12px 24px; border-radius:8px; z-index:1100; animation:toastFade 2.5s forwards;`;
//     toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i> ${message}`;
//     document.body.appendChild(toast);
//     setTimeout(() => toast.remove(), 2500);
// }

// function escapeHtml(str) { if (!str) return ''; return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

// async function loadPayments() {
//     if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
//     try {
//         const response = await fetch(`${API_URL}/payments`, { headers: { 'Authorization': `Bearer ${getToken()}` } });
//         if (response.status === 401) { localStorage.removeItem('token'); window.location.href = 'login.html'; return; }
//         if (response.ok) paymentMethods = await response.json();
//         renderPayments();
//     } catch (error) { console.error('Error:', error); }
// }

// async function savePayment() {
//     let selectedType = 'card';
//     const radios = document.querySelectorAll('input[name="paymentType"]');
//     for (const radio of radios) { if (radio.checked) { selectedType = radio.value; break; } }
    
//     let paymentData = { type: selectedType, isDefault: document.getElementById('setAsDefault')?.checked || false };
    
//     if (selectedType === 'card') {
//         const cardNumber = document.getElementById('cardNumber')?.value.replace(/\s/g, '');
//         const cardExpiry = document.getElementById('cardExpiry')?.value;
//         const cardName = document.getElementById('cardName')?.value;
//         if (!cardNumber || cardNumber.length < 16) { showToast('Enter valid card number', true); return; }
//         if (!cardExpiry) { showToast('Enter expiry date', true); return; }
//         if (!cardName) { showToast('Enter cardholder name', true); return; }
//         paymentData = { ...paymentData, cardNumber, cardExpiry, cardName };
//     } else if (selectedType === 'upi') {
//         const upiId = document.getElementById('upiId')?.value;
//         if (!upiId || !upiId.includes('@')) { showToast('Enter valid UPI ID', true); return; }
//         paymentData = { ...paymentData, upiId, bankName: document.getElementById('upiBank')?.value || '' };
//     } else if (selectedType === 'bnpl') {
//         const provider = document.getElementById('bnplProvider')?.value;
//         const mobile = document.getElementById('bnplMobile')?.value;
//         if (!provider) { showToast('Select BNPL provider', true); return; }
//         if (!mobile || !/^\d{10}$/.test(mobile)) { showToast('Enter valid mobile number', true); return; }
//         paymentData = { ...paymentData, provider, mobile };
//     }
    
//     try {
//         let response;
//         if (editMode && editPaymentId) {
//             response = await fetch(`${API_URL}/payments/${editPaymentId}`, {
//                 method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }, body: JSON.stringify(paymentData)
//             });
//         } else {
//             response = await fetch(`${API_URL}/payments`, {
//                 method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }, body: JSON.stringify(paymentData)
//             });
//         }
//         if (response.ok) { showToast(editMode ? 'Payment updated!' : 'Payment added!'); closeModal(); loadPayments(); }
//         else { showToast('Failed to save', true); }
//     } catch (error) { showToast('Error saving', true); }
// }

// async function deletePayment(id) {
//     try {
//         const response = await fetch(`${API_URL}/payments/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${getToken()}` } });
//         if (response.ok) { showToast('Payment deleted'); loadPayments(); }
//         else { showToast('Failed to delete', true); }
//     } catch (error) { showToast('Error deleting', true); }
// }

// async function setDefaultPayment(id) {
//     try {
//         const response = await fetch(`${API_URL}/payments/${id}/default`, { method: 'PUT', headers: { 'Authorization': `Bearer ${getToken()}` } });
//         if (response.ok) { showToast('Default updated'); loadPayments(); }
//         else { showToast('Failed', true); }
//     } catch (error) { showToast('Error', true); }
// }

// function renderPayments() {
//     const cards = paymentMethods.cards || [], upis = paymentMethods.upi || [], bnpls = paymentMethods.bnpl || [];
    
//     document.getElementById('cardsCount').innerText = cards.length;
//     document.getElementById('upiCount').innerText = upis.length;
//     document.getElementById('bnplCount').innerText = bnpls.length;
//     document.getElementById('emptyState').style.display = (cards.length + upis.length + bnpls.length) === 0 ? 'block' : 'none';
    
//     const cardsGrid = document.getElementById('cardsGrid');
//     if (cardsGrid) {
//         if (cards.length === 0) cardsGrid.innerHTML = '<div style="text-align:center; padding:20px;">No saved cards</div>';
//         else {
//             cardsGrid.innerHTML = cards.map(card => `
//                 <div class="payment-card ${card.isDefault ? 'default' : ''}">
//                     ${card.isDefault ? '<div class="default-badge">DEFAULT</div>' : ''}
//                     <div class="payment-card-content">
//                         <div class="payment-card-header">
//                             <div class="payment-icon card"><i class="fas fa-credit-card"></i></div>
//                             <div><div class="payment-title">${escapeHtml(card.cardName || 'Card')}</div><div class="payment-subtitle">Card</div></div>
//                         </div>
//                         <div class="payment-details">
//                             <div><span>Card Number</span><span>•••• ${(card.cardNumber || '').slice(-4)}</span></div>
//                             <div><span>Expiry</span><span>${card.cardExpiry || ''}</span></div>
//                         </div>
//                     </div>
//                     <div class="payment-actions">
//                         ${!card.isDefault ? `<button class="btn-payment-action" onclick="setDefaultPayment('${card._id}')">Set Default</button>` : ''}
//                         <button class="btn-payment-action" onclick="deletePayment('${card._id}')">Remove</button>
//                     </div>
//                 </div>
//             `).join('');
//         }
//     }
// }

// function openModal() { document.getElementById('paymentModal').style.display = 'flex'; resetForm(); }
// function closeModal() { document.getElementById('paymentModal').style.display = 'none'; }
// function closeDeleteModal() { document.getElementById('deleteModal').style.display = 'none'; deleteTarget = null; }

// function resetForm() {
//     document.getElementById('cardNumber').value = '';
//     document.getElementById('cardExpiry').value = '';
//     document.getElementById('cardCvv').value = '';
//     document.getElementById('cardName').value = '';
//     document.getElementById('upiId').value = '';
//     document.getElementById('upiBank').value = '';
//     document.getElementById('bnplProvider').value = '';
//     document.getElementById('bnplMobile').value = '';
//     document.getElementById('setAsDefault').checked = false;
//     editMode = false;
//     document.getElementById('modalTitle').innerHTML = 'Add Payment Method';
// }

// function togglePaymentFields() {
//     let selectedType = 'card';
//     const radios = document.querySelectorAll('input[name="paymentType"]');
//     for (const radio of radios) { if (radio.checked) { selectedType = radio.value; break; } }
//     document.getElementById('cardFields').style.display = selectedType === 'card' ? 'block' : 'none';
//     document.getElementById('upiFields').style.display = selectedType === 'upi' ? 'block' : 'none';
//     document.getElementById('bnplFields').style.display = selectedType === 'bnpl' ? 'block' : 'none';
// }

// document.getElementById('cardNumber')?.addEventListener('input', function(e) {
//     let value = e.target.value.replace(/\D/g, '');
//     if (value.length > 16) value = value.slice(0, 16);
//     let formatted = '';
//     for (let i = 0; i < value.length; i++) { if (i > 0 && i % 4 === 0) formatted += ' '; formatted += value[i]; }
//     e.target.value = formatted;
// });

// document.getElementById('cardExpiry')?.addEventListener('input', function(e) {
//     let value = e.target.value.replace(/\D/g, '');
//     if (value.length >= 2) value = value.slice(0, 2) + '/' + value.slice(2, 4);
//     e.target.value = value;
// });

// document.querySelectorAll('input[name="paymentType"]').forEach(radio => radio.addEventListener('change', togglePaymentFields));

// document.addEventListener('DOMContentLoaded', () => {
//     if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
//     loadPayments();
//     document.getElementById('openPaymentModalBtn')?.addEventListener('click', () => { resetForm(); openModal(); togglePaymentFields(); });
//     document.getElementById('savePaymentBtn')?.addEventListener('click', savePayment);
//     document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => { if (deleteTarget) deletePayment(deleteTarget); closeDeleteModal(); });
//     document.querySelectorAll('.close-modal, #cancelPaymentBtn, #cancelDeleteBtn').forEach(btn => btn?.addEventListener('click', () => { closeModal(); closeDeleteModal(); }));
//     togglePaymentFields();
// });

// window.setDefaultPayment = setDefaultPayment;
// window.deletePayment = (id) => { deleteTarget = id; document.getElementById('deleteModal').style.display = 'flex'; };

// ==================== BACKEND CONNECTED PAYMENT.JS ====================

// ==================== BACKEND CONNECTED PAYMENT.JS ====================
const API_URL = 'http://localhost:5000/api';

let paymentMethods = { cards: [], upi: [], bnpl: [] };
let editMode = false, editPaymentId = null, deleteTarget = null;

function getToken() { return localStorage.getItem('token'); }
function isLoggedIn() { return localStorage.getItem('token') !== null; }

function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.style.cssText = `position:fixed; bottom:30px; left:50%; transform:translateX(-50%); background:${isError ? '#f44336' : '#4caf50'}; color:white; padding:12px 24px; border-radius:8px; z-index:1100; animation:toastFade 2.5s forwards;`;
    toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

function escapeHtml(str) { if (!str) return ''; return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

async function loadPayments() {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
    try {
        const response = await fetch(`${API_URL}/payments`, { headers: { 'Authorization': `Bearer ${getToken()}` } });
        if (response.status === 401) { localStorage.removeItem('token'); window.location.href = 'login.html'; return; }
        if (response.ok) paymentMethods = await response.json();
        renderPayments();
    } catch (error) { console.error('Error:', error); }
}

async function savePayment() {
    let selectedType = 'card';
    const radios = document.querySelectorAll('input[name="paymentType"]');
    for (const radio of radios) { if (radio.checked) { selectedType = radio.value; break; } }
    
    let paymentData = { type: selectedType, isDefault: document.getElementById('setAsDefault')?.checked || false };
    
    if (selectedType === 'card') {
        const cardNumber = document.getElementById('cardNumber')?.value.replace(/\s/g, '');
        const cardExpiry = document.getElementById('cardExpiry')?.value;
        const cardName = document.getElementById('cardName')?.value;
        if (!cardNumber || cardNumber.length < 16) { showToast('Enter valid card number', true); return; }
        if (!cardExpiry) { showToast('Enter expiry date', true); return; }
        if (!cardName) { showToast('Enter cardholder name', true); return; }
        paymentData = { ...paymentData, cardNumber, cardExpiry, cardName };
    } else if (selectedType === 'upi') {
        const upiId = document.getElementById('upiId')?.value;
        if (!upiId || !upiId.includes('@')) { showToast('Enter valid UPI ID', true); return; }
        paymentData = { ...paymentData, upiId, bankName: document.getElementById('upiBank')?.value || '' };
    } else if (selectedType === 'bnpl') {
        const provider = document.getElementById('bnplProvider')?.value;
        const mobile = document.getElementById('bnplMobile')?.value;
        if (!provider) { showToast('Select BNPL provider', true); return; }
        if (!mobile || !/^\d{10}$/.test(mobile)) { showToast('Enter valid mobile number', true); return; }
        paymentData = { ...paymentData, provider, mobile };
    }
    
    try {
        let response;
        if (editMode && editPaymentId) {
            response = await fetch(`${API_URL}/payments/${editPaymentId}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }, body: JSON.stringify(paymentData)
            });
        } else {
            response = await fetch(`${API_URL}/payments`, {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }, body: JSON.stringify(paymentData)
            });
        }
        if (response.ok) { showToast(editMode ? 'Payment updated!' : 'Payment added!'); closeModal(); loadPayments(); }
        else { showToast('Failed to save', true); }
    } catch (error) { showToast('Error saving', true); }
}

async function deletePayment(id) {
    if (!confirm('Delete this payment method?')) return;
    try {
        const response = await fetch(`${API_URL}/payments/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${getToken()}` } });
        if (response.ok) { showToast('Payment deleted'); loadPayments(); }
        else { showToast('Failed to delete', true); }
    } catch (error) { showToast('Error deleting', true); }
}

async function setDefaultPayment(id) {
    try {
        const response = await fetch(`${API_URL}/payments/${id}/default`, { method: 'PUT', headers: { 'Authorization': `Bearer ${getToken()}` } });
        if (response.ok) { showToast('Default updated'); loadPayments(); }
        else { showToast('Failed', true); }
    } catch (error) { showToast('Error', true); }
}

function renderPayments() {
    const cards = paymentMethods.cards || [], upis = paymentMethods.upi || [], bnpls = paymentMethods.bnpl || [];
    
    document.getElementById('cardsCount').innerText = cards.length;
    document.getElementById('upiCount').innerText = upis.length;
    document.getElementById('bnplCount').innerText = bnpls.length;
    const emptyState = document.getElementById('emptyState');
    if (emptyState) emptyState.style.display = (cards.length + upis.length + bnpls.length) === 0 ? 'block' : 'none';
    
    const cardsGrid = document.getElementById('cardsGrid');
    if (cardsGrid) {
        if (cards.length === 0) cardsGrid.innerHTML = '<div style="text-align:center; padding:20px; color:#999;">No saved cards</div>';
        else {
            cardsGrid.innerHTML = cards.map(card => `
                <div class="payment-card ${card.isDefault ? 'default' : ''}">
                    ${card.isDefault ? '<div class="default-badge">DEFAULT</div>' : ''}
                    <div class="payment-card-content">
                        <div class="payment-card-header">
                            <div class="payment-icon card"><i class="fas fa-credit-card"></i></div>
                            <div><div class="payment-title">${escapeHtml(card.cardName || 'Card')}</div><div class="payment-subtitle">Card</div></div>
                        </div>
                        <div class="payment-details">
                            <div><span>Card Number</span><span>•••• ${(card.cardNumber || '').slice(-4)}</span></div>
                            <div><span>Expiry</span><span>${card.cardExpiry || ''}</span></div>
                        </div>
                    </div>
                    <div class="payment-actions">
                        ${!card.isDefault ? `<button class="btn-payment-action" onclick="setDefaultPayment('${card._id}')">Set Default</button>` : ''}
                        <button class="btn-payment-action" onclick="deletePayment('${card._id}')">Delete</button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    const upiGrid = document.getElementById('upiGrid');
    if (upiGrid) {
        if (upis.length === 0) upiGrid.innerHTML = '<div style="text-align:center; padding:20px; color:#999;">No saved UPI IDs</div>';
        else {
            upiGrid.innerHTML = upis.map(upi => `
                <div class="payment-card ${upi.isDefault ? 'default' : ''}">
                    ${upi.isDefault ? '<div class="default-badge">DEFAULT</div>' : ''}
                    <div class="payment-card-content">
                        <div class="payment-card-header"><div class="payment-icon upi"><i class="fas fa-mobile-alt"></i></div>
                        <div><div class="payment-title">${escapeHtml(upi.upiId)}</div><div class="payment-subtitle">UPI</div></div></div>
                    </div>
                    <div class="payment-actions">
                        ${!upi.isDefault ? `<button class="btn-payment-action" onclick="setDefaultPayment('${upi._id}')">Set Default</button>` : ''}
                        <button class="btn-payment-action" onclick="deletePayment('${upi._id}')">Delete</button>
                    </div>
                </div>
            `).join('');
        }
    }
    
    const bnplGrid = document.getElementById('bnplGrid');
    if (bnplGrid) {
        if (bnpls.length === 0) bnplGrid.innerHTML = '<div style="text-align:center; padding:20px; color:#999;">No BNPL accounts</div>';
        else {
            bnplGrid.innerHTML = bnpls.map(bnpl => `
                <div class="payment-card ${bnpl.isDefault ? 'default' : ''}">
                    ${bnpl.isDefault ? '<div class="default-badge">DEFAULT</div>' : ''}
                    <div class="payment-card-content">
                        <div class="payment-card-header"><div class="payment-icon bnpl"><i class="fas fa-clock"></i></div>
                        <div><div class="payment-title">${escapeHtml(bnpl.provider)}</div><div class="payment-subtitle">BNPL</div></div></div>
                        <div class="payment-details"><div>Mobile: ${escapeHtml(bnpl.mobile)}</div></div>
                    </div>
                    <div class="payment-actions">
                        ${!bnpl.isDefault ? `<button class="btn-payment-action" onclick="setDefaultPayment('${bnpl._id}')">Set Default</button>` : ''}
                        <button class="btn-payment-action" onclick="deletePayment('${bnpl._id}')">Delete</button>
                    </div>
                </div>
            `).join('');
        }
    }
}

function openModal() { document.getElementById('paymentModal').style.display = 'flex'; resetForm(); togglePaymentFields(); }
function closeModal() { document.getElementById('paymentModal').style.display = 'none'; }

function resetForm() {
    document.getElementById('cardNumber').value = '';
    document.getElementById('cardExpiry').value = '';
    document.getElementById('cardCvv').value = '';
    document.getElementById('cardName').value = '';
    document.getElementById('upiId').value = '';
    document.getElementById('upiBank').value = '';
    document.getElementById('bnplProvider').value = '';
    document.getElementById('bnplMobile').value = '';
    document.getElementById('setAsDefault').checked = false;
    editMode = false;
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-plus-circle"></i> Add Payment Method';
    document.querySelector('input[name="paymentType"][value="card"]').checked = true;
}

function togglePaymentFields() {
    let selectedType = 'card';
    const radios = document.querySelectorAll('input[name="paymentType"]');
    for (const radio of radios) { if (radio.checked) { selectedType = radio.value; break; } }
    document.getElementById('cardFields').style.display = selectedType === 'card' ? 'block' : 'none';
    document.getElementById('upiFields').style.display = selectedType === 'upi' ? 'block' : 'none';
    document.getElementById('bnplFields').style.display = selectedType === 'bnpl' ? 'block' : 'none';
    if (selectedType === 'bnpl') {
        const randomLimit = Math.floor(Math.random() * 50000) + 10000;
        document.getElementById('bnplLimit').value = `₹${randomLimit.toLocaleString('en-IN')}`;
    }
}

document.getElementById('cardNumber')?.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    let formatted = '';
    for (let i = 0; i < value.length; i++) { if (i > 0 && i % 4 === 0) formatted += ' '; formatted += value[i]; }
    e.target.value = formatted;
});

document.getElementById('cardExpiry')?.addEventListener('input', function(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length >= 2) value = value.slice(0, 2) + '/' + value.slice(2, 4);
    e.target.value = value;
});

document.querySelectorAll('input[name="paymentType"]').forEach(radio => radio.addEventListener('change', togglePaymentFields));

document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
    loadPayments();
    document.getElementById('openPaymentModalBtn')?.addEventListener('click', () => { resetForm(); openModal(); });
    document.getElementById('savePaymentBtn')?.addEventListener('click', savePayment);
    document.querySelectorAll('.close-modal, #cancelPaymentBtn, #cancelDeleteBtn').forEach(btn => btn?.addEventListener('click', closeModal));
    togglePaymentFields();
    const style = document.createElement('style');
    style.textContent = `@keyframes toastFade { 0% { opacity: 0; transform: translateX(-50%) translateY(20px); } 15% { opacity: 1; transform: translateX(-50%) translateY(0); } 85% { opacity: 1; } 100% { opacity: 0; transform: translateX(-50%) translateY(20px); } }`;
    document.head.appendChild(style);
});

window.setDefaultPayment = setDefaultPayment;
window.deletePayment = deletePayment;