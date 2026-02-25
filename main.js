/**
 * Portfolio Website - Main JavaScript
 * Vanilla JavaScript for interactive features
 * No dependencies required
 */

(function() {
  'use strict';

  // ============================================================================
  // CONFIGURATION & STATE
  // ============================================================================

  const CONFIG = {
    mobileBreakpoint: 768,
    scrollThreshold: 300,
    smoothScrollDuration: 800,
    scrollOffset: 80,
    debounceDelay: 100
  };

  const STATE = {
    isMobileMenuOpen: false,
    isScrolling: false,
    currentSection: null
  };

  // ============================================================================
  // UTILITY FUNCTIONS
  // ============================================================================

  /**
   * Debounce function to limit how often a function can fire
   * @param {Function} func - Function to debounce
   * @param {number} wait - Wait time in milliseconds
   * @returns {Function} Debounced function
   */
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Throttle function to limit function execution rate
   * @param {Function} func - Function to throttle
   * @param {number} limit - Time limit in milliseconds
   * @returns {Function} Throttled function
   */
  function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  /**
   * Check if device is mobile based on window width
   * @returns {boolean} True if mobile
   */
  function isMobile() {
    return window.innerWidth < CONFIG.mobileBreakpoint;
  }

  /**
   * Get element's offset from top of page
   * @param {HTMLElement} element - Target element
   * @returns {number} Offset in pixels
   */
  function getElementOffset(element) {
    const rect = element.getBoundingClientRect();
    return rect.top + window.pageYOffset;
  }

  /**
   * Smooth scroll to target position
   * @param {number} targetPosition - Target scroll position
   * @param {number} duration - Animation duration in milliseconds
   */
  function smoothScrollTo(targetPosition, duration = CONFIG.smoothScrollDuration) {
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    let startTime = null;

    function animation(currentTime) {
      if (startTime === null) startTime = currentTime;
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);

      // Easing function (ease-in-out)
      const ease = progress < 0.5
        ? 2 * progress * progress
        : -1 + (4 - 2 * progress) * progress;

      window.scrollTo(0, startPosition + (distance * ease));

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    }

    requestAnimationFrame(animation);
  }

  // ============================================================================
  // MOBILE MENU FUNCTIONALITY
  // ============================================================================

  /**
   * Initialize mobile menu toggle functionality
   */
  function initMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navContainer = document.querySelector('.nav-container');

    if (!hamburger || !navMenu) return;

    // Toggle menu on hamburger click
    hamburger.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleMobileMenu();
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
      if (STATE.isMobileMenuOpen &&
          navContainer &&
          !navContainer.contains(e.target)) {
        closeMobileMenu();
      }
    });

    // Close menu when clicking nav links on mobile
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', function() {
        if (isMobile() && STATE.isMobileMenuOpen) {
          closeMobileMenu();
        }
      });
    });

    // Handle window resize
    window.addEventListener('resize', debounce(function() {
      if (!isMobile() && STATE.isMobileMenuOpen) {
        closeMobileMenu();
      }
    }, CONFIG.debounceDelay));
  }

  /**
   * Toggle mobile menu open/closed
   */
  function toggleMobileMenu() {
    if (STATE.isMobileMenuOpen) {
      closeMobileMenu();
    } else {
      openMobileMenu();
    }
  }

  /**
   * Open mobile menu
   */
  function openMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (!hamburger || !navMenu) return;

    STATE.isMobileMenuOpen = true;
    navMenu.classList.add('active');
    hamburger.classList.add('active');
    hamburger.setAttribute('aria-expanded', 'true');

    // Prevent body scroll when menu is open
    document.body.style.overflow = 'hidden';
  }

  /**
   * Close mobile menu
   */
  function closeMobileMenu() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    if (!hamburger || !navMenu) return;

    STATE.isMobileMenuOpen = false;
    navMenu.classList.remove('active');
    hamburger.classList.remove('active');
    hamburger.setAttribute('aria-expanded', 'false');

    // Restore body scroll
    document.body.style.overflow = '';
  }

  // ============================================================================
  // SMOOTH SCROLL FOR ANCHOR LINKS
  // ============================================================================

  /**
   * Initialize smooth scrolling for anchor links
   */
  function initSmoothScroll() {
    // Select all links that start with #
    const anchorLinks = document.querySelectorAll('a[href^="#"]');

    anchorLinks.forEach(link => {
      link.addEventListener('click', function(e) {
        const href = this.getAttribute('href');

        // Skip if href is just "#"
        if (href === '#') return;

        const targetElement = document.querySelector(href);

        if (targetElement) {
          e.preventDefault();

          // Calculate target position with offset for fixed header
          const targetPosition = getElementOffset(targetElement) - CONFIG.scrollOffset;

          // Perform smooth scroll
          smoothScrollTo(targetPosition);

          // Update URL without jumping
          if (history.pushState) {
            history.pushState(null, null, href);
          }

          // Set focus to target element for accessibility
          targetElement.setAttribute('tabindex', '-1');
          targetElement.focus();
        }
      });
    });
  }

  // ============================================================================
  // ACTIVE NAVIGATION HIGHLIGHTING
  // ============================================================================

  /**
   * Initialize active navigation highlighting based on scroll position
   */
  function initActiveNavigation() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    // Update active link on scroll
    const handleScroll = throttle(function() {
      const scrollPosition = window.pageYOffset + CONFIG.scrollOffset + 50;

      let currentActiveSection = null;

      sections.forEach(section => {
        const sectionTop = getElementOffset(section);
        const sectionBottom = sectionTop + section.offsetHeight;

        if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
          currentActiveSection = section.getAttribute('id');
        }
      });

      // Update active state if section changed
      if (currentActiveSection !== STATE.currentSection) {
        STATE.currentSection = currentActiveSection;
        updateActiveNavLink(currentActiveSection);
      }
    }, 100);

    window.addEventListener('scroll', handleScroll);

    // Run once on load
    handleScroll();
  }

  /**
   * Update active class on navigation links
   * @param {string} activeId - ID of the active section
   */
  function updateActiveNavLink(activeId) {
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
      const href = link.getAttribute('href');

      if (href === `#${activeId}`) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });
  }

  // ============================================================================
  // BACK TO TOP BUTTON
  // ============================================================================

  /**
   * Initialize back to top button
   */
  function initBackToTop() {
    // Create back to top button
    const backToTopButton = createBackToTopButton();
    document.body.appendChild(backToTopButton);

    // Show/hide button based on scroll position
    const handleScroll = throttle(function() {
      if (window.pageYOffset > CONFIG.scrollThreshold) {
        backToTopButton.classList.add('visible');
      } else {
        backToTopButton.classList.remove('visible');
      }
    }, 100);

    window.addEventListener('scroll', handleScroll);

    // Scroll to top on click
    backToTopButton.addEventListener('click', function(e) {
      e.preventDefault();
      smoothScrollTo(0);
    });
  }

  /**
   * Create back to top button element
   * @returns {HTMLElement} Button element
   */
  function createBackToTopButton() {
    const button = document.createElement('button');
    button.className = 'back-to-top';
    button.setAttribute('aria-label', 'Back to top');
    button.innerHTML = '&uarr;';

    // Add inline styles for the button
    const style = document.createElement('style');
    style.textContent = `
      .back-to-top {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        width: 3rem;
        height: 3rem;
        background: var(--primary-color, #007bff);
        color: white;
        border: none;
        border-radius: 50%;
        font-size: 1.5rem;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.3s, visibility 0.3s, transform 0.3s;
        z-index: 999;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      }

      .back-to-top.visible {
        opacity: 1;
        visibility: visible;
      }

      .back-to-top:hover {
        transform: translateY(-3px);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
      }

      .back-to-top:active {
        transform: translateY(-1px);
      }

      @media (max-width: 768px) {
        .back-to-top {
          bottom: 1.5rem;
          right: 1.5rem;
          width: 2.5rem;
          height: 2.5rem;
          font-size: 1.25rem;
        }
      }
    `;

    if (!document.querySelector('style[data-back-to-top]')) {
      style.setAttribute('data-back-to-top', 'true');
      document.head.appendChild(style);
    }

    return button;
  }

  // ============================================================================
  // FORM VALIDATION
  // ============================================================================

  /**
   * Initialize form validation for contact forms
   */
  function initFormValidation() {
    const forms = document.querySelectorAll('form[data-validate]');

    forms.forEach(form => {
      form.addEventListener('submit', function(e) {
        if (!validateForm(this)) {
          e.preventDefault();
        }
      });

      // Real-time validation on blur
      const inputs = form.querySelectorAll('input, textarea, select');
      inputs.forEach(input => {
        input.addEventListener('blur', function() {
          validateField(this);
        });

        // Clear error on input
        input.addEventListener('input', function() {
          clearFieldError(this);
        });
      });
    });
  }

  /**
   * Validate entire form
   * @param {HTMLFormElement} form - Form to validate
   * @returns {boolean} True if valid
   */
  function validateForm(form) {
    let isValid = true;
    const fields = form.querySelectorAll('input, textarea, select');

    fields.forEach(field => {
      if (!validateField(field)) {
        isValid = false;
      }
    });

    return isValid;
  }

  /**
   * Validate individual field
   * @param {HTMLElement} field - Field to validate
   * @returns {boolean} True if valid
   */
  function validateField(field) {
    clearFieldError(field);

    // Check required fields
    if (field.hasAttribute('required') && !field.value.trim()) {
      showFieldError(field, 'This field is required');
      return false;
    }

    // Validate email
    if (field.type === 'email' && field.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(field.value)) {
        showFieldError(field, 'Please enter a valid email address');
        return false;
      }
    }

    // Validate URL
    if (field.type === 'url' && field.value.trim()) {
      try {
        new URL(field.value);
      } catch {
        showFieldError(field, 'Please enter a valid URL');
        return false;
      }
    }

    // Validate min/max length
    if (field.hasAttribute('minlength')) {
      const minLength = parseInt(field.getAttribute('minlength'));
      if (field.value.length < minLength) {
        showFieldError(field, `Minimum ${minLength} characters required`);
        return false;
      }
    }

    if (field.hasAttribute('maxlength')) {
      const maxLength = parseInt(field.getAttribute('maxlength'));
      if (field.value.length > maxLength) {
        showFieldError(field, `Maximum ${maxLength} characters allowed`);
        return false;
      }
    }

    return true;
  }

  /**
   * Show error message for field
   * @param {HTMLElement} field - Field with error
   * @param {string} message - Error message
   */
  function showFieldError(field, message) {
    field.classList.add('error');
    field.setAttribute('aria-invalid', 'true');

    let errorElement = field.parentElement.querySelector('.error-message');

    if (!errorElement) {
      errorElement = document.createElement('span');
      errorElement.className = 'error-message';
      errorElement.setAttribute('role', 'alert');
      field.parentElement.appendChild(errorElement);
    }

    errorElement.textContent = message;
  }

  /**
   * Clear error message for field
   * @param {HTMLElement} field - Field to clear
   */
  function clearFieldError(field) {
    field.classList.remove('error');
    field.removeAttribute('aria-invalid');

    const errorElement = field.parentElement.querySelector('.error-message');
    if (errorElement) {
      errorElement.remove();
    }
  }

  // ============================================================================
  // PAGE LOAD ANIMATION
  // ============================================================================

  /**
   * Initialize page load animation
   */
  function initPageLoadAnimation() {
    // Add fade-in class to body
    document.body.classList.add('loaded');

    // Add CSS for fade-in effect if not already present
    if (!document.querySelector('style[data-page-load]')) {
      const style = document.createElement('style');
      style.setAttribute('data-page-load', 'true');
      style.textContent = `
        body {
          opacity: 0;
          transition: opacity 0.5s ease-in;
        }

        body.loaded {
          opacity: 1;
        }
      `;
      document.head.appendChild(style);
    }
  }

  // ============================================================================
  // CONSOLE MESSAGE
  // ============================================================================

  /**
   * Display welcome message in console for developers
   */
  function displayConsoleMessage() {
    const styles = [
      'color: #007bff',
      'font-size: 16px',
      'font-weight: bold'
    ].join(';');

    console.log('%cWelcome to my portfolio!', styles);
    console.log('Built with vanilla HTML, CSS, and JavaScript.');
    console.log('No frameworks, just pure web fundamentals.');
    console.log('Feel free to explore the code!');
  }

  // ============================================================================
  // INITIALIZATION
  // ============================================================================

  /**
   * Initialize all functionality when DOM is ready
   */
  function init() {
    // Initialize all features
    initMobileMenu();
    initSmoothScroll();
    initActiveNavigation();
    initBackToTop();
    initFormValidation();
    initPageLoadAnimation();
    displayConsoleMessage();
  }

  // Run initialization when DOM is fully loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
