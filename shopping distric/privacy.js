// Mobile menu toggle (same as Profile page)
function initMobileMenu() {
  const menuBtn = document.getElementById('mobileMenu');
  const navLinks = document.querySelector('.nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });
    // close menu when a link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('show'));
    });
  }
}

// Copy to clipboard helper
async function copyToClipboard(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    alert(successMessage);
  } catch (err) {
    // Fallback for older browsers
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
    alert(successMessage);
  }
}

// Attach copy functionality
function initCopyButtons() {
  const copyPolicyBtn = document.getElementById('copyPolicyBtn');
  if (copyPolicyBtn) {
    copyPolicyBtn.addEventListener('click', () => {
      const summary = `PRIVACY SUMMARY – SHOPPING DISTRICT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✓ Information collected: Account details, order info, browsing data.
✓ How we use data: Order fulfillment, service improvement, fraud prevention.
✓ Data sharing: Never sold. Shared only with payment processors, shipping carriers or legal authorities.
✓ Cookies: Essential & analytics cookies for better experience.
✓ Your rights: Access, correct, or delete your data anytime.`;
      copyToClipboard(summary, '📋 Privacy summary copied to clipboard!');
    });
  }

  const copySecurityBtn = document.getElementById('copySecurityEmail');
  if (copySecurityBtn) {
    copySecurityBtn.addEventListener('click', () => {
      const emailSpan = document.getElementById('securityEmail');
      const email = emailSpan ? emailSpan.innerText : 'security@shoppingdistrict.com';
      copyToClipboard(email, '📧 Security email copied to clipboard!');
    });
  }

  const copyPrivacyBtn = document.getElementById('copyPrivacyEmail');
  if (copyPrivacyBtn) {
    copyPrivacyBtn.addEventListener('click', () => {
      const emailSpan = document.getElementById('privacyEmail');
      const email = emailSpan ? emailSpan.innerText : 'privacy@shoppingdistrict.com';
      copyToClipboard(email, '📧 Privacy contact email copied to clipboard!');
    });
  }
}

// Security badge interactive alerts
function initSecurityBadgeAlerts() {
  const badges = document.querySelectorAll('.security-badge');
  badges.forEach(badge => {
    badge.addEventListener('click', (e) => {
      e.stopPropagation();
      const badgeText = badge.innerText.trim();
      alert(`🔒 ${badgeText} – This security measure is actively protecting our platform.`);
    });
  });
}

// Trust seal click handler
function initTrustSeal() {
  const trustSeal = document.querySelector('.trust-seal');
  if (trustSeal) {
    trustSeal.addEventListener('click', () => {
      alert('✅ SHOPPING DISTRICT: All transactions are protected with 256-bit SSL encryption & PCI DSS compliance. Your data is safe with us!');
    });
  }
}

// Smooth scroll behavior for container (like Profile page)
function enhanceContainer() {
  const scrollContainer = document.querySelector('.scroll-container');
  if (scrollContainer) {
    scrollContainer.style.scrollBehavior = 'smooth';
  }
}

// Initialize everything
document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initCopyButtons();
  initSecurityBadgeAlerts();
  initTrustSeal();
  enhanceContainer();
  console.log('Privacy & Security page ready — scroll-container active (like Profile page)');
});