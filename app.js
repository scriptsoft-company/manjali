// d:\manjali\app.js

(function() {
  // App state for catalog filters
  const catalogFilters = {
    category: 'All',
    search: '',
    sort: 'name'
  };

  document.addEventListener('DOMContentLoaded', () => {
    initApp();
  });

  function initApp() {
    // Initialize Cart
    window.initCart();
    
    // Setup Navigation Router
    setupRouter();
    
    // Setup Authentication UI bindings
    setupAuthUI();
    
    // Initial Catalog Load
    window.renderCatalog('product-catalog-grid', catalogFilters);
    
    // Set up categories filter
    setupCategoryFilters();

    // Search input listeners
    setupSearchAndSort();

    // Cart Drawer actions
    setupCartDrawerTriggers();

    // Load initial view (Home)
    navigateToView('home');
  }

  /**
   * Handle Single Page View switching
   */
  function setupRouter() {
    const navLinks = document.querySelectorAll('[data-view]');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetView = link.dataset.view;
        
        // Admin guard
        if (targetView === 'admin' && !window.isAdmin()) {
          window.showToast("Access Denied: Admin privileges required. Please sign in with an Admin account.", "error");
          // Trigger sign-in modal
          document.getElementById('google-signin-btn').click();
          return;
        }
        
        navigateToView(targetView);
      });
    });
  }

  function navigateToView(viewId) {
    // Hide all sections
    const sections = document.querySelectorAll('.app-section');
    sections.forEach(s => s.classList.remove('active'));
    
    // Show target section
    const targetSection = document.getElementById(`section-${viewId}`);
    if (targetSection) {
      targetSection.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Update active status on nav links
    const navLinks = document.querySelectorAll('[data-view]');
    navLinks.forEach(link => {
      if (link.dataset.view === viewId) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Perform view-specific renders
    if (viewId === 'shop') {
      window.renderCatalog('product-catalog-grid', catalogFilters);
    } else if (viewId === 'checkout') {
      window.renderCheckoutPage();
    } else if (viewId === 'admin') {
      window.initAdminDashboard();
    }
  }

  // Make navigation globally available
  window.navigateToView = navigateToView;

  /**
   * Bind authentication triggers and manage visual auth states
   */
  function setupAuthUI() {
    const signinBtn = document.getElementById('google-signin-btn');
    const userProfileEl = document.getElementById('user-profile-menu');
    const logoutBtn = document.getElementById('google-logout-btn');
    const loginModalBody = document.getElementById('google-login-modal-content');
    
    // Render login dialog contents
    signinBtn.addEventListener('click', () => {
      window.renderGoogleAuthModal(loginModalBody, (selectedUser) => {
        window.login(selectedUser);
        window.closeModal('google-login-modal');
      });
      window.openModal('google-login-modal');
    });

    logoutBtn.addEventListener('click', () => {
      window.logout();
    });

    // Track auth changes to update header UI
    window.onAuthStateChanged((user) => {
      if (user) {
        // Logged In
        signinBtn.style.display = 'none';
        userProfileEl.style.display = 'flex';
        
        const avatarEl = userProfileEl.querySelector('.user-avatar');
        const nameEl = userProfileEl.querySelector('.user-profile-name');
        
        if (avatarEl) avatarEl.src = user.avatar;
        if (nameEl) nameEl.textContent = user.name;
        
        // Control admin menu item visibility in header
        const adminNavItem = document.querySelector('[data-view="admin"]').parentElement;
        if (adminNavItem) {
          if (user.role === 'admin') {
            adminNavItem.style.display = 'block';
          } else {
            adminNavItem.style.display = 'none';
          }
        }
      } else {
        // Logged Out
        signinBtn.style.display = 'flex';
        userProfileEl.style.display = 'none';
        
        // Hide admin nav link
        const adminNavItem = document.querySelector('[data-view="admin"]').parentElement;
        if (adminNavItem) adminNavItem.style.display = 'none';
        
        // If currently on admin panel, navigate away
        const currentActiveSection = document.querySelector('.app-section.active');
        if (currentActiveSection && currentActiveSection.id === 'section-admin') {
          navigateToView('home');
        }
      }
    });

    // Trigger initial auth load
    const initialUser = window.getCurrentUser();
    if (initialUser) {
      window.login(initialUser);
    } else {
      // If not logged in, trigger logged out UI configurations
      const adminNavItem = document.querySelector('[data-view="admin"]').parentElement;
      if (adminNavItem) adminNavItem.style.display = 'none';
    }
  }

  /**
   * Filter products based on category pill clicks
   */
  function setupCategoryFilters() {
    const categoryContainer = document.querySelector('.category-pills-row');
    if (!categoryContainer) return;

    // Extract unique categories from current items
    const products = window.getProducts();
    const categories = ['All', ...new Set(products.map(p => p.category))];

    categoryContainer.innerHTML = categories.map(cat => `
      <button class="category-pill ${cat === 'All' ? 'active' : ''}" data-category="${cat}">${cat}</button>
    `).join('');

    categoryContainer.querySelectorAll('.category-pill').forEach(pill => {
      pill.addEventListener('click', () => {
        categoryContainer.querySelectorAll('.category-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        
        catalogFilters.category = pill.dataset.category;
        window.renderCatalog('product-catalog-grid', catalogFilters);
      });
    });
  }

  function setupSearchAndSort() {
    const searchInput = document.getElementById('search-products');
    const sortSelect = document.getElementById('sort-products');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        catalogFilters.search = e.target.value;
        window.renderCatalog('product-catalog-grid', catalogFilters);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        catalogFilters.sort = e.target.value;
        window.renderCatalog('product-catalog-grid', catalogFilters);
      });
    }

    // Home page Hero button redirection
    const shopNowBtn = document.querySelector('.hero-cta-btn');
    if (shopNowBtn) {
      shopNowBtn.addEventListener('click', () => {
        const shopTab = document.querySelector('[data-view="shop"]');
        if (shopTab) shopTab.click();
      });
    }
  }

  function setupCartDrawerTriggers() {
    const cartTrigger = document.querySelector('.cart-trigger-btn');
    const closeBtn = document.querySelector('.close-cart-drawer');
    
    if (cartTrigger) {
      cartTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        window.renderCartDrawer();
        window.openModal('cart-drawer');
      });
    }
    
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        window.closeModal('cart-drawer');
      });
    }

    // Close modals when clicking overlay
    const modals = document.querySelectorAll('.modal-overlay');
    modals.forEach(modal => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          window.closeModal(modal.id);
        }
      });
    });

    // Close modals using Esc key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal-overlay.active');
        if (activeModal) {
          window.closeModal(activeModal.id);
        }
      }
    });
  }
})();
