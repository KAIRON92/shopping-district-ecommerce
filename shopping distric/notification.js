// Notification Data
let notifications = [
  {
    id: "notif1",
    type: "order",
    title: "Order Update",
    message: "Your recent order #OD123456789 (Premium Wireless Headphones) has been successfully delivered!",
    time: "Just now",
    timestamp: Date.now(),
    read: false,
    orderId: "OD123456789"
  },
  {
    id: "notif2",
    type: "order",
    title: "Order Update",
    message: "Your order #OD987654321 (Smart Watch Series 7) has been shipped and will arrive by tomorrow.",
    time: "2 hours ago",
    timestamp: Date.now() - 2 * 60 * 60 * 1000,
    read: false,
    orderId: "OD987654321"
  },
  {
    id: "notif3",
    type: "offer",
    title: "Exclusive Offer!",
    message: "Get 30% off on premium headphones! Use code AUDIO30. Offer ends this weekend!",
    time: "1 hour ago",
    timestamp: Date.now() - 1 * 60 * 60 * 1000,
    read: false,
    couponCode: "AUDIO30"
  },
  {
    id: "notif4",
    type: "offer",
    title: "Flash Sale Alert",
    message: "Up to 50% off on electronics! Shop now before stocks run out!",
    time: "5 hours ago",
    timestamp: Date.now() - 5 * 60 * 60 * 1000,
    read: true
  },
  {
    id: "notif5",
    type: "security",
    title: "Security Alert",
    message: "New login detected for your account from a new device (Windows PC). If this wasn't you, review your account security immediately.",
    time: "Yesterday, 11:45 PM",
    timestamp: Date.now() - 1 * 24 * 60 * 60 * 1000,
    read: false
  },
  {
    id: "notif6",
    type: "order",
    title: "Order Update",
    message: "Your order #OD456789012 (UltraSync Wireless Headphones) is out for delivery!",
    time: "Yesterday",
    timestamp: Date.now() - 1 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000,
    read: true,
    orderId: "OD456789012"
  },
  {
    id: "notif7",
    type: "offer",
    title: "Weekend Special",
    message: "Free shipping on all orders above ₹999! Use code: FREESHIP",
    time: "2 days ago",
    timestamp: Date.now() - 2 * 24 * 60 * 60 * 1000,
    read: true,
    couponCode: "FREESHIP"
  }
];

let currentFilter = "all";

// DOM Elements
const notificationsList = document.getElementById('notificationsList');
const markAllReadContainer = document.getElementById('markAllReadContainer');
const markAllReadBtn = document.getElementById('markAllReadBtn');
const scrollContainer = document.getElementById('notificationsScrollContainer');

// Helper Functions
function showToast(message) {
  const existingToast = document.querySelector('.toast-message');
  if (existingToast) existingToast.remove();
  
  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.innerHTML = `<i class="fas fa-check-circle" style="margin-right: 8px;"></i>${message}`;
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.remove();
  }, 2500);
}

// Format time display
function formatTimeDisplay(notif) {
  return notif.time;
}

// Get icon class based on notification type
function getIconClass(type) {
  switch(type) {
    case 'order':
      return 'order';
    case 'offer':
      return 'offer';
    case 'security':
      return 'security';
    default:
      return 'order';
  }
}

function getIconSymbol(type) {
  switch(type) {
    case 'order':
      return '<i class="fas fa-box"></i>';
    case 'offer':
      return '<i class="fas fa-tag"></i>';
    case 'security':
      return '<i class="fas fa-shield-alt"></i>';
    default:
      return '<i class="fas fa-bell"></i>';
  }
}

// Render notifications based on filter
function renderNotifications() {
  if (!notificationsList) return;
  
  let filteredNotifications = notifications;
  
  if (currentFilter !== 'all') {
    filteredNotifications = notifications.filter(n => n.type === currentFilter);
  }
  
  // Sort by timestamp (newest first)
  filteredNotifications.sort((a, b) => b.timestamp - a.timestamp);
  
  const unreadCount = notifications.filter(n => !n.read).length;
  
  // Update page title with unread count
  if (unreadCount > 0) {
    document.title = `(${unreadCount}) Notifications | SHOPPING DISTRICT`;
  } else {
    document.title = `Notifications | SHOPPING DISTRICT`;
  }
  
  // Show/hide mark all read button
  if (markAllReadContainer) {
    markAllReadContainer.style.display = unreadCount > 0 ? 'block' : 'none';
  }
  
  if (filteredNotifications.length === 0) {
    notificationsList.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-bell-slash"></i>
        <h3>No notifications</h3>
        <p>You're all caught up! Check back later for updates.</p>
      </div>
    `;
    return;
  }
  
  notificationsList.innerHTML = filteredNotifications.map(notif => `
    <div class="notification-item ${!notif.read ? 'unread' : ''}" data-id="${notif.id}" data-type="${notif.type}">
      <div class="notification-icon ${getIconClass(notif.type)}">
        ${getIconSymbol(notif.type)}
      </div>
      <div class="notification-content">
        <div class="notification-title">${escapeHtml(notif.title)}</div>
        <div class="notification-message">
          ${formatNotificationMessage(notif)}
        </div>
        <div class="notification-time">
          <i class="fas fa-clock"></i> ${formatTimeDisplay(notif)}
          ${!notif.read ? '<span style="color:#ff6b35; margin-left:8px;">● New</span>' : ''}
        </div>
      </div>
    </div>
  `).join('');
  
  // Add click event listeners to notification items
  document.querySelectorAll('.notification-item').forEach(item => {
    item.addEventListener('click', () => {
      const id = item.getAttribute('data-id');
      markAsRead(id);
    });
  });
}

// Format notification message with highlights
function formatNotificationMessage(notif) {
  let message = escapeHtml(notif.message);
  
  // Highlight order numbers
  if (notif.orderId) {
    message = message.replace(notif.orderId, `<span class="order-id">${notif.orderId}</span>`);
  }
  
  // Highlight coupon codes
  if (notif.couponCode) {
    message = message.replace(notif.couponCode, `<span class="order-id">${notif.couponCode}</span>`);
  }
  
  return message;
}

// Escape HTML
function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Mark single notification as read
function markAsRead(id) {
  const notification = notifications.find(n => n.id === id);
  if (notification && !notification.read) {
    notification.read = true;
    renderNotifications();
    saveToLocalStorage();
    showToast('Marked as read');
  }
}

// Mark all as read
function markAllAsRead() {
  const unreadNotifications = notifications.filter(n => !n.read);
  
  if (unreadNotifications.length === 0) {
    showToast('No unread notifications');
    return;
  }
  
  notifications.forEach(n => {
    n.read = true;
  });
  
  renderNotifications();
  saveToLocalStorage();
  showToast(`Marked ${unreadNotifications.length} notification(s) as read`);
}

// Save to localStorage
function saveToLocalStorage() {
  localStorage.setItem('shoppingDistrictNotifications', JSON.stringify(notifications));
}

// Load from localStorage
function loadFromLocalStorage() {
  const saved = localStorage.getItem('shoppingDistrictNotifications');
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        notifications = parsed;
      }
    } catch (e) {
      console.log('Error loading notifications');
    }
  }
}

// Add sample notification (for demo purposes)
function addSampleNotification() {
  // Check if we already have notifications
  if (notifications.length === 0) {
    notifications = [
      {
        id: "notif1",
        type: "order",
        title: "Order Update",
        message: "Your recent order #OD123456789 (Premium Wireless Headphones) has been successfully delivered!",
        time: "Just now",
        timestamp: Date.now(),
        read: false,
        orderId: "OD123456789"
      },
      {
        id: "notif2",
        type: "offer",
        title: "Offer Alert",
        message: "Exclusive Offer: Get 30% off on premium headphones! Use code AUDIO30. Offer ends soon!",
        time: "1 hour ago",
        timestamp: Date.now() - 1 * 60 * 60 * 1000,
        read: false,
        couponCode: "AUDIO30"
      },
      {
        id: "notif3",
        type: "security",
        title: "Security Alert",
        message: "New login detected for your account from a new device (Windows PC). If this wasn't you, review your account security immediately.",
        time: "Yesterday, 11:45 PM",
        timestamp: Date.now() - 1 * 24 * 60 * 60 * 1000,
        read: false
      }
    ];
    renderNotifications();
    saveToLocalStorage();
  }
}

// Filter buttons functionality
function initFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active class
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update filter
      currentFilter = btn.getAttribute('data-filter');
      renderNotifications();
    });
  });
}

// Mobile menu toggle
function initMobileMenu() {
  const menuBtn = document.getElementById('mobileMenu');
  const navLinks = document.querySelector('.nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('show'));
    });
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadFromLocalStorage();
  addSampleNotification(); // Add sample notifications if none exist
  renderNotifications();
  initFilters();
  initMobileMenu();
  
  if (markAllReadBtn) {
    markAllReadBtn.addEventListener('click', markAllAsRead);
  }
  
  console.log('Notifications page loaded - Flipkart style');
});