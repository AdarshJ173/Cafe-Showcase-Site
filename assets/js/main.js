/**
 * CAFE SHOWCASE - Main JavaScript
 * Core functionality and initialization
 */

// Main Application Object
const CafeShowcase = {
  // Configuration
  config: {
    animationDuration: 300,
    scrollOffset: 100,
    breakpoints: {
      mobile: 768,
      tablet: 1024,
      desktop: 1200
    }
  },

  // Initialize application
  init() {
    this.bindEvents();
    this.initNavigation();
    this.initScrollEffects();
    this.initAnimationObserver();
    this.initCounterAnimations();
    this.initModals();
    this.initMobileMenu();
    this.loadMenuData();
    console.log('Cafe Showcase initialized successfully');
  },

  // Bind global event listeners
  bindEvents() {
    window.addEventListener('load', () => {
      this.hideLoader();
      this.initParallax();
    });

    window.addEventListener('resize', this.debounce(() => {
      this.handleResize();
    }, 250));

    window.addEventListener('scroll', this.throttle(() => {
      this.handleScroll();
    }, 16)); // ~60fps

    // Handle reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.disableAnimations();
    }
  },

  // Navigation functionality
  initNavigation() {
    const navbar = document.querySelector('.navbar');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Smooth scroll for navigation links
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        
        // Only handle anchor links
        if (href && href.startsWith('#')) {
          e.preventDefault();
          const target = document.querySelector(href);
          
          if (target) {
            this.smoothScroll(target, 80); // Account for fixed navbar
            this.setActiveNavLink(link);
          }
        }
      });
    });

    // Update active nav link on scroll
    this.updateActiveNavOnScroll();
  },

  // Smooth scroll implementation
  smoothScroll(target, offset = 0) {
    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
    
    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  },

  // Set active navigation link
  setActiveNavLink(activeLink) {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.remove('active');
    });
    activeLink.classList.add('active');
  },

  // Update active navigation link based on scroll position
  updateActiveNavOnScroll() {
    const sections = document.querySelectorAll('section[id]');
    
    window.addEventListener('scroll', () => {
      const scrollPos = window.scrollY + 100;
      
      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
          const activeLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
          if (activeLink && !activeLink.classList.contains('active')) {
            this.setActiveNavLink(activeLink);
          }
        }
      });
    });
  },

  // Mobile menu functionality
  initMobileMenu() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (!navToggle || !navMenu) return;
    
    navToggle.addEventListener('click', () => {
      const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      
      navToggle.setAttribute('aria-expanded', !isExpanded);
      navMenu.classList.toggle('active');
      
      // Prevent body scroll when menu is open
      document.body.style.overflow = isExpanded ? '' : 'hidden';
    });

    // Close menu on link click
    navMenu.addEventListener('click', (e) => {
      if (e.target.classList.contains('nav-link')) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      }
    });

    // Close menu on outside click
    document.addEventListener('click', (e) => {
      if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
        navToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  },

  // Scroll effects
  initScrollEffects() {
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
      if (window.scrollY > 100) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  },

  // Initialize Intersection Observer for animations
  initAnimationObserver() {
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          
          // Trigger stagger animations
          if (entry.target.classList.contains('stagger-animation')) {
            this.triggerStaggerAnimation(entry.target);
          }
        }
      });
    }, observerOptions);

    // Observe elements with animation classes
    const animatedElements = document.querySelectorAll(`
      .animate-fade-up,
      .animate-fade-up-delay,
      .animate-fade-up-delay-2,
      .animate-fade-up-delay-3,
      .animate-scale-up,
      .animate-slide-left,
      .animate-slide-right,
      .animate-counter,
      .stagger-animation
    `);

    animatedElements.forEach(el => observer.observe(el));
  },

  // Trigger stagger animations
  triggerStaggerAnimation(container) {
    const children = container.children;
    Array.from(children).forEach((child, index) => {
      setTimeout(() => {
        child.classList.add('in-view');
      }, index * 100);
    });
  },

  // Counter animations
  initCounterAnimations() {
    const counterElements = document.querySelectorAll('.stat-number[data-target]');
    
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    counterElements.forEach(el => counterObserver.observe(el));
  },

  // Animate counter from 0 to target value
  animateCounter(element) {
    const target = parseInt(element.dataset.target);
    const duration = 2000;
    const startTime = performance.now();
    
    const updateCounter = (currentTime) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      
      // Easing function (ease-out)
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(target * easedProgress);
      
      element.textContent = currentValue;
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = target;
      }
    };
    
    requestAnimationFrame(updateCounter);
  },

  // Modal functionality
  initModals() {
    const modalContainer = document.getElementById('modal-container');
    const modalClose = document.querySelector('.modal-close');
    
    if (!modalContainer) return;

    // Open modal function
    window.openModal = (content, title = '') => {
      const modalBody = modalContainer.querySelector('.modal-body');
      modalBody.innerHTML = content;
      
      if (title) {
        modalBody.insertAdjacentHTML('afterbegin', `<h2 id="modal-title">${title}</h2>`);
      }
      
      modalContainer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      
      // Focus management
      const firstFocusable = modalContainer.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (firstFocusable) firstFocusable.focus();
    };

    // Close modal function
    window.closeModal = () => {
      modalContainer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    // Close modal events
    modalClose?.addEventListener('click', window.closeModal);
    
    modalContainer.addEventListener('click', (e) => {
      if (e.target === modalContainer) {
        window.closeModal();
      }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalContainer.getAttribute('aria-hidden') === 'false') {
        window.closeModal();
      }
    });

    // Quick view buttons
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('quick-view-btn')) {
        const itemId = e.target.dataset.itemId;
        this.showQuickView(itemId);
      }
    });
  },

  // Show product quick view
  showQuickView(itemId) {
    // This will be populated from menu data
    const item = this.getMenuItemById(itemId);
    
    if (!item) {
      console.error(`Menu item with ID ${itemId} not found`);
      return;
    }

    const quickViewContent = `
      <div class="quick-view-content">
        <div class="quick-view-image">
          <img src="${item.image}" alt="${item.name}" />
        </div>
        <div class="quick-view-details">
          <h3 class="quick-view-title">${item.name}</h3>
          <p class="quick-view-description">${item.description}</p>
          <div class="quick-view-price">$${item.price}</div>
          
          <div class="quick-view-nutrition">
            <h4>Nutrition Facts</h4>
            <div class="nutrition-grid">
              <div class="nutrition-item">
                <span>Calories</span>
                <span>${item.nutrition?.calories || 'N/A'}</span>
              </div>
              <div class="nutrition-item">
                <span>Caffeine</span>
                <span>${item.nutrition?.caffeine || 'N/A'}</span>
              </div>
            </div>
          </div>
          
          <div class="quick-view-actions">
            <button class="btn btn-primary">Add to Favorites</button>
            <button class="btn btn-secondary" onclick="closeModal()">Close</button>
          </div>
        </div>
      </div>
    `;

    window.openModal(quickViewContent, 'Quick View');
  },

  // Parallax effects
  initParallax() {
    if (window.innerWidth <= this.config.breakpoints.mobile) return;
    
    const parallaxElements = document.querySelectorAll('.parallax-element');
    
    window.addEventListener('scroll', () => {
      const scrollTop = window.pageYOffset;
      
      parallaxElements.forEach(element => {
        const speed = element.dataset.speed || 0.5;
        const yPos = -(scrollTop * speed);
        element.style.transform = `translateY(${yPos}px)`;
      });
    });
  },

  // Load menu data
  async loadMenuData() {
    try {
      const response = await fetch('assets/data/menu-items.json');
      this.menuData = await response.json();
    } catch (error) {
      console.error('Error loading menu data:', error);
      this.menuData = { menuItems: [] };
    }
  },

  // Get menu item by ID
  getMenuItemById(id) {
    return this.menuData?.menuItems?.find(item => item.id === id);
  },

  // Handle window resize
  handleResize() {
    // Reinitialize parallax on desktop
    if (window.innerWidth > this.config.breakpoints.mobile) {
      this.initParallax();
    }
    
    // Close mobile menu on resize to desktop
    if (window.innerWidth > this.config.breakpoints.mobile) {
      const navMenu = document.querySelector('.nav-menu');
      const navToggle = document.querySelector('.nav-toggle');
      
      if (navMenu && navToggle) {
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    }
  },

  // Handle scroll events
  handleScroll() {
    // Additional scroll-based functionality can be added here
  },

  // Hide loader
  hideLoader() {
    const loader = document.querySelector('.page-loader');
    if (loader) {
      loader.style.opacity = '0';
      setTimeout(() => {
        loader.remove();
      }, 300);
    }
  },

  // Disable animations for reduced motion preference
  disableAnimations() {
    const style = document.createElement('style');
    style.textContent = `
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
      }
    `;
    document.head.appendChild(style);
  },

  // Utility: Debounce function
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Utility: Throttle function
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Utility: Get viewport dimensions
  getViewport() {
    return {
      width: window.innerWidth || document.documentElement.clientWidth,
      height: window.innerHeight || document.documentElement.clientHeight
    };
  },

  // Utility: Check if element is in viewport
  isInViewport(element, offset = 0) {
    const rect = element.getBoundingClientRect();
    const viewport = this.getViewport();
    
    return (
      rect.top >= -offset &&
      rect.left >= -offset &&
      rect.bottom <= viewport.height + offset &&
      rect.right <= viewport.width + offset
    );
  },

  // Form validation utility
  validateForm(form) {
    const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
      if (!input.value.trim()) {
        isValid = false;
        input.classList.add('error');
      } else {
        input.classList.remove('error');
      }
    });
    
    return isValid;
  },

  // Local storage utilities
  storage: {
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    },
    
    get(key) {
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
      } catch (error) {
        console.error('Error reading from localStorage:', error);
        return null;
      }
    },
    
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (error) {
        console.error('Error removing from localStorage:', error);
      }
    }
  }
};

// Initialize application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  CafeShowcase.init();
});

// Export for use in other modules
window.CafeShowcase = CafeShowcase;

// Service Worker registration
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}
