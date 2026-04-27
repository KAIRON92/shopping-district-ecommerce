// // ==================== BACKEND CONNECTED ADDRESS.JS ====================
// const API_URL = 'http://localhost:5000/api';

// let addresses = [];
// let editMode = false;
// let editAddressId = null;
// let addressToDelete = null;

// // DOM Elements
// const addressesGrid = document.getElementById('addressesGrid');
// const openModalBtn = document.getElementById('openAddressModalBtn');
// const addressModal = document.getElementById('addressModal');
// const deleteModal = document.getElementById('deleteModal');
// const modalTitle = document.getElementById('modalTitle');

// // Form inputs
// const addressName = document.getElementById('addressName');
// const addressPhone = document.getElementById('addressPhone');
// const addressPincode = document.getElementById('addressPincode');
// const addressLocality = document.getElementById('addressLocality');
// const addressStreet = document.getElementById('addressStreet');
// const addressCity = document.getElementById('addressCity');
// const addressState = document.getElementById('addressState');
// const addressTypeRadios = document.querySelectorAll('input[name="addressType"]');

// // Helper Functions
// function getToken() { return localStorage.getItem('token'); }
// function isLoggedIn() { return localStorage.getItem('token') !== null; }

// function showToast(message, isError = false) {
//     const toast = document.createElement('div');
//     toast.className = 'toast-message';
//     toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i> ${message}`;
//     toast.style.cssText = `
//         position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
//         background: ${isError ? '#f44336' : '#212121'}; color: white;
//         padding: 12px 24px; border-radius: 8px; z-index: 1100;
//         animation: toastFade 2.5s ease forwards;
//     `;
//     document.body.appendChild(toast);
//     setTimeout(() => toast.remove(), 2500);
// }

// function escapeHtml(str) {
//     if (!str) return '';
//     return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
// }

// // ==================== BACKEND API CALLS ====================
// async function loadAddresses() {
//     if (!isLoggedIn()) {
//         window.location.href = 'login.html';
//         return;
//     }

//     try {
//         const response = await fetch(`${API_URL}/address`, {
//             headers: { 'Authorization': `Bearer ${getToken()}` }
//         });
        
//         if (response.status === 401) {
//             localStorage.removeItem('token');
//             window.location.href = 'login.html';
//             return;
//         }
        
//         addresses = await response.json();
//         renderAddresses();
//     } catch (error) {
//         console.error('Error loading addresses:', error);
//         showToast('Error loading addresses', true);
//     }
// }

// async function saveAddressToBackend() {
//     const fullName = addressName.value.trim();
//     const phone = addressPhone.value.trim();
//     const pincode = addressPincode.value.trim();
//     const locality = addressLocality.value.trim();
//     const street = addressStreet.value.trim();
//     const city = addressCity.value.trim();
//     const state = addressState.value.trim();
    
//     if (!fullName) { showToast('Please enter name', true); return; }
//     if (!phone || !/^\d{10}$/.test(phone)) { showToast('Enter valid 10-digit mobile', true); return; }
//     if (!pincode || !/^\d{6}$/.test(pincode)) { showToast('Enter valid 6-digit pincode', true); return; }
//     if (!locality) { showToast('Enter locality', true); return; }
//     if (!street) { showToast('Enter address', true); return; }
//     if (!city) { showToast('Enter city', true); return; }
//     if (!state) { showToast('Enter state', true); return; }
    
//     let selectedType = 'home';
//     for (const radio of addressTypeRadios) {
//         if (radio.checked) { selectedType = radio.value.toLowerCase(); break; }
//     }
    
//     const addressData = { fullName, phone, addressLine1: street, addressLine2: locality, city, state, pincode, addressType: selectedType, isDefault: false };
    
//     try {
//         let response;
//         if (editMode && editAddressId) {
//             response = await fetch(`${API_URL}/address/${editAddressId}`, {
//                 method: 'PUT',
//                 headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` },
//                 body: JSON.stringify(addressData)
//             });
//         } else {
//             response = await fetch(`${API_URL}/address`, {
//                 method: 'POST',
//                 headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` },
//                 body: JSON.stringify(addressData)
//             });
//         }
        
//         if (response.ok) {
//             showToast(editMode ? 'Address updated!' : 'Address added!');
//             closeModal();
//             loadAddresses();
//         } else {
//             showToast('Failed to save address', true);
//         }
//     } catch (error) {
//         showToast('Error saving address', true);
//     }
// }

// async function deleteAddressFromBackend(id) {
//     try {
//         const response = await fetch(`${API_URL}/address/${id}`, {
//             method: 'DELETE',
//             headers: { 'Authorization': `Bearer ${getToken()}` }
//         });
        
//         if (response.ok) {
//             showToast('Address deleted');
//             loadAddresses();
//         } else {
//             showToast('Failed to delete', true);
//         }
//     } catch (error) {
//         showToast('Error deleting', true);
//     }
// }

// async function setDefaultAddress(id) {
//     try {
//         const response = await fetch(`${API_URL}/address/${id}/default`, {
//             method: 'PUT',
//             headers: { 'Authorization': `Bearer ${getToken()}` }
//         });
        
//         if (response.ok) {
//             showToast('Default address updated');
//             loadAddresses();
//         } else {
//             showToast('Failed to set default', true);
//         }
//     } catch (error) {
//         showToast('Error setting default', true);
//     }
// }

// // ==================== RENDER FUNCTIONS ====================
// function renderAddresses() {
//     if (!addressesGrid) return;
    
//     if (addresses.length === 0) {
//         addressesGrid.innerHTML = `<div class="empty-addresses"><i class="fas fa-map-marker-alt"></i><h3>No addresses saved</h3><p>Click "Add a new address" to save your first address</p></div>`;
//         return;
//     }
    
//     addressesGrid.innerHTML = addresses.map(address => `
//         <div class="address-card">
//             <div class="address-content">
//                 <div class="address-name">
//                     <span>${escapeHtml(address.fullName)}</span>
//                     <span class="address-type-badge"><i class="fas ${address.addressType === 'home' ? 'fa-home' : 'fa-briefcase'}"></i> ${address.addressType?.toUpperCase() || 'HOME'}</span>
//                     ${address.isDefault ? '<span class="default-badge"><i class="fas fa-star"></i> DEFAULT</span>' : ''}
//                 </div>
//                 <div class="address-phone">📞 ${escapeHtml(address.phone)}</div>
//                 <div class="address-detail">${escapeHtml(address.addressLine1)}<br>${escapeHtml(address.addressLine2)}<br>${escapeHtml(address.city)}, ${escapeHtml(address.state)}</div>
//                 <div class="address-pincode">PIN: ${escapeHtml(address.pincode)}</div>
//             </div>
//             <div class="address-actions">
//                 <button class="btn-edit-address" onclick="editAddress('${address._id}')"><i class="fas fa-pen"></i> Edit</button>
//                 ${!address.isDefault ? `<button class="btn-default-address" onclick="setDefaultAddress('${address._id}')"><i class="fas fa-star"></i> Set Default</button>` : ''}
//                 <button class="btn-delete-address" onclick="deleteAddressPrompt('${address._id}')"><i class="fas fa-trash-alt"></i> Remove</button>
//             </div>
//         </div>
//     `).join('');
// }

// // ==================== MODAL FUNCTIONS ====================
// function openModal() { addressModal.style.display = 'flex'; }
// function closeModal() { addressModal.style.display = 'none'; resetForm(); }
// function openDeleteModal() { deleteModal.style.display = 'flex'; }
// function closeDeleteModal() { deleteModal.style.display = 'none'; addressToDelete = null; }

// function resetForm() {
//     addressName.value = ''; addressPhone.value = ''; addressPincode.value = '';
//     addressLocality.value = ''; addressStreet.value = ''; addressCity.value = '';
//     addressState.value = ''; document.querySelector('input[name="addressType"][value="HOME"]').checked = true;
//     editMode = false; editAddressId = null;
//     modalTitle.innerHTML = '<i class="fas fa-map-marker-alt"></i> Add New Address';
// }

// function editAddress(id) {
//     const address = addresses.find(a => a._id === id);
//     if (!address) return;
    
//     editMode = true; editAddressId = id;
//     modalTitle.innerHTML = '<i class="fas fa-edit"></i> Edit Address';
    
//     addressName.value = address.fullName;
//     addressPhone.value = address.phone;
//     addressPincode.value = address.pincode;
//     addressLocality.value = address.addressLine2 || '';
//     addressStreet.value = address.addressLine1;
//     addressCity.value = address.city;
//     addressState.value = address.state;
    
//     const radio = document.querySelector(`input[name="addressType"][value="${address.addressType?.toUpperCase()}"]`);
//     if (radio) radio.checked = true;
    
//     openModal();
// }

// function deleteAddressPrompt(id) { addressToDelete = id; openDeleteModal(); }
// function confirmDelete() { if (addressToDelete) { deleteAddressFromBackend(addressToDelete); } closeDeleteModal(); }

// // ==================== INITIALIZE ====================
// document.addEventListener('DOMContentLoaded', () => {
//     if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
//     loadAddresses();
    
//     document.getElementById('saveAddressBtn')?.addEventListener('click', saveAddressToBackend);
//     document.getElementById('confirmDeleteBtn')?.addEventListener('click', confirmDelete);
//     document.getElementById('openAddressModalBtn')?.addEventListener('click', () => { resetForm(); openModal(); });
//     document.querySelectorAll('.close-modal, #cancelAddressBtn, #cancelDeleteBtn').forEach(btn => {
//         btn?.addEventListener('click', () => { closeModal(); closeDeleteModal(); });
//     });
    
//     const style = document.createElement('style');
//     style.textContent = `@keyframes toastFade { 0% { opacity: 0; transform: translateX(-50%) translateY(20px); } 15% { opacity: 1; transform: translateX(-50%) translateY(0); } 85% { opacity: 1; } 100% { opacity: 0; transform: translateX(-50%) translateY(20px); } }`;
//     document.head.appendChild(style);
// });

// window.editAddress = editAddress;
// window.setDefaultAddress = setDefaultAddress;
// window.deleteAddressPrompt = deleteAddressPrompt;

// ==================== BACKEND CONNECTED ADDRESS.JS ====================
const API_URL = 'http://localhost:5000/api';

let addresses = [];
let editMode = false;
let editAddressId = null;
let addressToDelete = null;

function getToken() { return localStorage.getItem('token'); }
function isLoggedIn() { return localStorage.getItem('token') !== null; }

function showToast(message, isError = false) {
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.innerHTML = `<i class="fas ${isError ? 'fa-exclamation-circle' : 'fa-check-circle'}"></i> ${message}`;
    toast.style.cssText = `
        position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
        background: ${isError ? '#f44336' : '#212121'}; color: white;
        padding: 12px 24px; border-radius: 8px; z-index: 1100;
        animation: toastFade 2.5s ease forwards;
    `;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

async function loadAddresses() {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
    try {
        const response = await fetch(`${API_URL}/address`, {
            headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        if (response.status === 401) { localStorage.removeItem('token'); window.location.href = 'login.html'; return; }
        addresses = await response.json();
        renderAddresses();
    } catch (error) {
        console.error('Error:', error);
        showToast('Error loading addresses', true);
    }
}

async function saveAddressToBackend() {
    const fullName = document.getElementById('addressName')?.value.trim();
    const phone = document.getElementById('addressPhone')?.value.trim();
    const pincode = document.getElementById('addressPincode')?.value.trim();
    const locality = document.getElementById('addressLocality')?.value.trim();
    const street = document.getElementById('addressStreet')?.value.trim();
    const city = document.getElementById('addressCity')?.value.trim();
    const state = document.getElementById('addressState')?.value.trim();
    
    if (!fullName) { showToast('Enter name', true); return; }
    if (!phone || !/^\d{10}$/.test(phone)) { showToast('Enter valid 10-digit mobile', true); return; }
    if (!pincode || !/^\d{6}$/.test(pincode)) { showToast('Enter valid 6-digit pincode', true); return; }
    if (!street) { showToast('Enter address', true); return; }
    if (!city) { showToast('Enter city', true); return; }
    
    let selectedType = 'home';
    const radios = document.querySelectorAll('input[name="addressType"]');
    for (const radio of radios) { if (radio.checked) { selectedType = radio.value.toLowerCase(); break; } }
    
    const addressData = { fullName, phone, addressLine1: street, addressLine2: locality || '', city, state, pincode, addressType: selectedType, isDefault: false };
    
    try {
        let response;
        if (editMode && editAddressId) {
            response = await fetch(`${API_URL}/address/${editAddressId}`, {
                method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }, body: JSON.stringify(addressData)
            });
        } else {
            response = await fetch(`${API_URL}/address`, {
                method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getToken()}` }, body: JSON.stringify(addressData)
            });
        }
        if (response.ok) { showToast(editMode ? 'Address updated!' : 'Address added!'); closeModal(); loadAddresses(); }
        else { showToast('Failed to save address', true); }
    } catch (error) { showToast('Error saving address', true); }
}

async function deleteAddressFromBackend(id) {
    try {
        const response = await fetch(`${API_URL}/address/${id}`, { method: 'DELETE', headers: { 'Authorization': `Bearer ${getToken()}` } });
        if (response.ok) { showToast('Address deleted'); loadAddresses(); }
        else { showToast('Failed to delete', true); }
    } catch (error) { showToast('Error deleting', true); }
}

async function setDefaultAddress(id) {
    try {
        const response = await fetch(`${API_URL}/address/${id}/default`, { method: 'PUT', headers: { 'Authorization': `Bearer ${getToken()}` } });
        if (response.ok) { showToast('Default address updated'); loadAddresses(); }
        else { showToast('Failed to set default', true); }
    } catch (error) { showToast('Error setting default', true); }
}

function renderAddresses() {
    const grid = document.getElementById('addressesGrid');
    if (!grid) return;
    if (addresses.length === 0) {
        grid.innerHTML = `<div class="empty-addresses"><i class="fas fa-map-marker-alt"></i><h3>No addresses saved</h3><p>Click "Add a new address" to save your first address</p></div>`;
        return;
    }
    grid.innerHTML = addresses.map(addr => `
        <div class="address-card">
            <div class="address-content">
                <div class="address-name">
                    <span>${escapeHtml(addr.fullName)}</span>
                    <span class="address-type-badge"><i class="fas ${addr.addressType === 'home' ? 'fa-home' : 'fa-briefcase'}"></i> ${(addr.addressType || 'home').toUpperCase()}</span>
                    ${addr.isDefault ? '<span class="default-badge" style="background:#ff6b35; color:white; padding:2px 8px; border-radius:20px; font-size:0.7rem;"><i class="fas fa-star"></i> DEFAULT</span>' : ''}
                </div>
                <div class="address-phone">📞 ${escapeHtml(addr.phone)}</div>
                <div class="address-detail">${escapeHtml(addr.addressLine1)}<br>${escapeHtml(addr.addressLine2 || '')}<br>${escapeHtml(addr.city)}, ${escapeHtml(addr.state)}</div>
                <div class="address-pincode">PIN: ${escapeHtml(addr.pincode)}</div>
            </div>
            <div class="address-actions">
                <button class="btn-edit-address" onclick="editAddress('${addr._id}')"><i class="fas fa-pen"></i> Edit</button>
                ${!addr.isDefault ? `<button class="btn-default-address" onclick="setDefaultAddress('${addr._id}')"><i class="fas fa-star"></i> Set Default</button>` : ''}
                <button class="btn-delete-address" onclick="deleteAddressPrompt('${addr._id}')"><i class="fas fa-trash-alt"></i> Remove</button>
            </div>
        </div>
    `).join('');
}

function openModal() { document.getElementById('addressModal').style.display = 'flex'; }
function closeModal() { document.getElementById('addressModal').style.display = 'none'; resetForm(); }
function openDeleteModal() { document.getElementById('deleteModal').style.display = 'flex'; }
function closeDeleteModal() { document.getElementById('deleteModal').style.display = 'none'; addressToDelete = null; }

function resetForm() {
    document.getElementById('addressName').value = '';
    document.getElementById('addressPhone').value = '';
    document.getElementById('addressPincode').value = '';
    document.getElementById('addressLocality').value = '';
    document.getElementById('addressStreet').value = '';
    document.getElementById('addressCity').value = '';
    document.getElementById('addressState').value = '';
    const defaultRadio = document.querySelector('input[name="addressType"][value="HOME"]');
    if (defaultRadio) defaultRadio.checked = true;
    editMode = false; editAddressId = null;
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) modalTitle.innerHTML = '<i class="fas fa-map-marker-alt"></i> Add New Address';
}

function editAddress(id) {
    const addr = addresses.find(a => a._id === id);
    if (!addr) return;
    editMode = true; editAddressId = id;
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) modalTitle.innerHTML = '<i class="fas fa-edit"></i> Edit Address';
    document.getElementById('addressName').value = addr.fullName;
    document.getElementById('addressPhone').value = addr.phone;
    document.getElementById('addressPincode').value = addr.pincode;
    document.getElementById('addressLocality').value = addr.addressLine2 || '';
    document.getElementById('addressStreet').value = addr.addressLine1;
    document.getElementById('addressCity').value = addr.city;
    document.getElementById('addressState').value = addr.state;
    const radio = document.querySelector(`input[name="addressType"][value="${(addr.addressType || 'home').toUpperCase()}"]`);
    if (radio) radio.checked = true;
    openModal();
}

function deleteAddressPrompt(id) { addressToDelete = id; openDeleteModal(); }
function confirmDelete() { if (addressToDelete) { deleteAddressFromBackend(addressToDelete); } closeDeleteModal(); }

document.addEventListener('DOMContentLoaded', () => {
    if (!isLoggedIn()) { window.location.href = 'login.html'; return; }
    loadAddresses();
    document.getElementById('saveAddressBtn')?.addEventListener('click', saveAddressToBackend);
    document.getElementById('confirmDeleteBtn')?.addEventListener('click', confirmDelete);
    document.getElementById('openAddressModalBtn')?.addEventListener('click', () => { resetForm(); openModal(); });
    document.querySelectorAll('.close-modal, #cancelAddressBtn, #cancelDeleteBtn').forEach(btn => {
        btn?.addEventListener('click', () => { closeModal(); closeDeleteModal(); });
    });
    const style = document.createElement('style');
    style.textContent = `@keyframes toastFade { 0% { opacity: 0; transform: translateX(-50%) translateY(20px); } 15% { opacity: 1; transform: translateX(-50%) translateY(0); } 85% { opacity: 1; } 100% { opacity: 0; transform: translateX(-50%) translateY(20px); } }`;
    document.head.appendChild(style);
});

window.editAddress = editAddress;
window.setDefaultAddress = setDefaultAddress;
window.deleteAddressPrompt = deleteAddressPrompt;