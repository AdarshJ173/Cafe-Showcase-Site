/**
 * CAFE SHOWCASE - Animation Components
 * Lightweight animation functions and GSAP integrations
 */

const CafeAnimations = {
  // Initialize animations system
  init() {
    this.initScrollAnimations();
    this.initHoverEffects();
    this.initPageTransitions();
    this.checkGSAPAvailability();
  },

  // Check if GSAP is available for advanced animations
  checkGSAPAvailability() {
    if (typeof gsap !== 'undefined') {
      this.initGSAPAnimations();
      console.log('GSAP animations initialized');
    } else {
      this.initFallbackAnimations();
      console.log('Using fallback animations');
    }
  },

  // GSAP-based animations (when available)
  initGSAPAnimations() {
    // Hero text animation with GSAP
    gsap.timeline()
      .from('.hero-title-line', {
        y: 100,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out'
      })
      .from('.hero-description', {
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: 'power2.out'
      }, '-=0.4')
      .from('.hero-actions', {
        y: 30,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out'
      }, '-=0.3');

    // ScrollTrigger animations
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
      
      // Fade up animations
      gsap.utils.toArray('.st-fade-in').forEach(element => {
        gsap.from(element, {
          y: 60,
          opacity: 0,
          duration: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 85%',
            end: 'bottom 15%',
            toggleActions: 'play none none reverse'
          }
        });
      });

      // Stagger animations
      gsap.utils.toArray('.st-stagger').forEach(container => {
        const items = container.querySelectorAll(':scope > *');
        gsap.from(items, {
          y: 40,
          opacity: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: container,
            start: 'top 85%',
            toggleActions: 'play none none reverse'
          }
        });
      });

      // Parallax effects
      gsap.utils.toArray('.parallax-element').forEach(element => {
        const speed = element.dataset.speed || 0.5;
        gsap.to(element, {
          yPercent: -100 * speed,
          ease: 'none',
          scrollTrigger: {
            trigger: element,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        });
      });
    }

    // Menu item hover animations
    document.querySelectorAll('.menu-preview-item').forEach(item => {
      const tl = gsap.timeline({ paused: true });
      
      tl.to(item, {
        y: -10,
        rotationY: 5,
        scale: 1.02,
        duration: 0.3,
        ease: 'power2.out'
      });

      item.addEventListener('mouseenter', () => tl.play());
      item.addEventListener('mouseleave', () => tl.reverse());
    });
  },

  // Fallback animations using CSS and vanilla JS
  initFallbackAnimations() {
    // Intersection Observer for scroll animations
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const fadeInObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
          fadeInObserver.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observe elements for fade-in animation
    document.querySelectorAll(`
      .animate-fade-up,
      .st-fade-in,
      .menu-preview-item,
      .stat-item
    `).forEach(el => {
      fadeInObserver.observe(el);
    });

    // Stagger animations
    document.querySelectorAll('.st-stagger').forEach(container => {
      const children = container.children;
      const staggerObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            Array.from(children).forEach((child, index) => {
              setTimeout(() => {
                child.classList.add('animate-in');
              }, index * 100);
            });
            staggerObserver.unobserve(entry.target);
          }
        });
      }, observerOptions);
      
      staggerObserver.observe(container);
    });

    // Add CSS for fallback animations
    this.addFallbackCSS();
  },

  // Add CSS for fallback animations
  addFallbackCSS() {
    const style = document.createElement('style');
    style.textContent = `
      .animate-fade-up,
      .st-fade-in,
      .st-stagger > * {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
      }

      .animate-fade-up.animate-in,
      .st-fade-in.animate-in,
      .st-stagger > *.animate-in {
        opacity: 1;
        transform: translateY(0);
      }

      .menu-preview-item {
        transition: transform 0.3s ease-out;
      }

      .menu-preview-item.animate-in {
        opacity: 1;
        transform: translateY(0);
      }
    `;
    document.head.appendChild(style);
  },

  // Scroll-based animations
  initScrollAnimations() {
    let ticking = false;

    const updateScrollAnimations = () => {
      const scrollTop = window.pageYOffset;
      
      // Parallax elements
      document.querySelectorAll('.parallax-element').forEach(element => {
        if (!element.dataset.gsap) { // Only if not handled by GSAP
          const speed = parseFloat(element.dataset.speed) || 0.5;
          const yPos = -(scrollTop * speed);
          element.style.transform = `translateY(${yPos}px)`;
        }
      });

      // Navbar scroll effect
      const navbar = document.querySelector('.navbar');
      if (navbar) {
        if (scrollTop > 100) {
          navbar.classList.add('scrolled');
        } else {
          navbar.classList.remove('scrolled');
        }
      }

      ticking = false;
    };

    const requestTick = () => {
      if (!ticking) {
        requestAnimationFrame(updateScrollAnimations);
        ticking = true;
      }
    };

    window.addEventListener('scroll', requestTick, { passive: true });
  },

  // Hover effects and micro-interactions
  initHoverEffects() {
    // Button hover effects
    document.querySelectorAll('.btn').forEach(button => {
      button.addEventListener('mouseenter', (e) => {
        if (!e.target.classList.contains('loading')) {
          e.target.style.transform = 'translateY(-2px)';
        }
      });

      button.addEventListener('mouseleave', (e) => {
        e.target.style.transform = 'translateY(0)';
      });
    });

    // Card hover effects (fallback)
    if (typeof gsap === 'undefined') {
      document.querySelectorAll('.menu-preview-item').forEach(item => {
        item.addEventListener('mouseenter', () => {
          item.style.transform = 'translateY(-8px)';
        });

        item.addEventListener('mouseleave', () => {
          item.style.transform = 'translateY(0)';
        });
      });
    }

    // Image hover effects
    document.querySelectorAll('.item-image').forEach(img => {
      const container = img.closest('.item-image-container');
      if (container) {
        container.addEventListener('mouseenter', () => {
          img.style.transform = 'scale(1.05)';
        });

        container.addEventListener('mouseleave', () => {
          img.style.transform = 'scale(1)';
        });
      }
    });
  },

  // Page transition effects
  initPageTransitions() {
    // Smooth page transitions for internal navigation
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="/"], a[href^="./"], a[href^="../"]');
      
      if (link && !link.hasAttribute('target')) {
        const href = link.getAttribute('href');
        
        // Skip if it's a hash link or external
        if (href.startsWith('#') || href.includes('://')) return;
        
        e.preventDefault();
        this.transitionToPage(href);
      }
    });
  },

  // Page transition animation
  transitionToPage(href) {
    const body = document.body;
    
    // Add exit animation
    body.style.opacity = '0';
    body.style.transform = 'translateY(-20px)';
    body.style.transition = 'all 0.3s ease-out';
    
    setTimeout(() => {
      window.location.href = href;
    }, 300);
  },

  // Animate number counters
  animateCounter(element, target, duration = 2000) {
    const start = parseInt(element.textContent) || 0;
    const startTime = performance.now();
    
    const updateCounter = (currentTime) => {
      const elapsedTime = currentTime - startTime;
      const progress = Math.min(elapsedTime / duration, 1);
      
      // Ease out function
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = Math.floor(start + (target - start) * easedProgress);
      
      element.textContent = currentValue;
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = target;
      }
    };
    
    requestAnimationFrame(updateCounter);
  },

  // Loading animations
  showLoadingState(element) {
    element.classList.add('loading');
    element.disabled = true;
  },

  hideLoadingState(element) {
    element.classList.remove('loading');
    element.disabled = false;
  },

  // Modal animations
  showModal(modalElement) {
    modalElement.style.display = 'flex';
    modalElement.style.opacity = '0';
    
    requestAnimationFrame(() => {
      modalElement.style.transition = 'opacity 0.3s ease-out';
      modalElement.style.opacity = '1';
      
      const content = modalElement.querySelector('.modal-content');
      if (content) {
        content.style.transform = 'scale(0.9)';
        content.style.transition = 'transform 0.3s ease-out';
        
        requestAnimationFrame(() => {
          content.style.transform = 'scale(1)';
        });
      }
    });
  },

  hideModal(modalElement) {
    const content = modalElement.querySelector('.modal-content');
    
    if (content) {
      content.style.transform = 'scale(0.9)';
    }
    
    modalElement.style.opacity = '0';
    
    setTimeout(() => {
      modalElement.style.display = 'none';
    }, 300);
  },

  // Utility: Create reveal animation
  createRevealAnimation(element, options = {}) {
    const defaults = {
      delay: 0,
      duration: 800,
      direction: 'up',
      distance: 30
    };
    
    const config = { ...defaults, ...options };
    
    // Set initial state
    element.style.opacity = '0';
    element.style.transition = `all ${config.duration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    
    switch (config.direction) {
      case 'up':
        element.style.transform = `translateY(${config.distance}px)`;
        break;
      case 'down':
        element.style.transform = `translateY(-${config.distance}px)`;
        break;
      case 'left':
        element.style.transform = `translateX(${config.distance}px)`;
        break;
      case 'right':
        element.style.transform = `translateX(-${config.distance}px)`;
        break;
    }
    
    // Trigger animation
    setTimeout(() => {
      element.style.opacity = '1';
      element.style.transform = 'translate(0, 0)';
    }, config.delay);
  }
};

// Initialize animations when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  CafeAnimations.init();
});

// Export for use in other modules
window.CafeAnimations = CafeAnimations;
