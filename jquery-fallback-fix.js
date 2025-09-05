/**
 * jQuery and Bootstrap Fallback Loader
 * This script provides a fallback mechanism when jQuery fails to load due to MIME type issues
 */

(function() {
    'use strict';
    
    // Configuration for fallback CDNs
    const JQUERY_FALLBACKS = [
        'https://ajax.googleapis.com/ajax/libs/jquery/3.6.0/jquery.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js',
        'https://code.jquery.com/jquery-3.6.0.min.js',
        '//ajax.aspnetcdn.com/ajax/jQuery/jquery-3.6.0.min.js'
    ];
    
    const BOOTSTRAP_FALLBACKS = [
        'https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js',
        'https://stackpath.bootstrapcdn.com/bootstrap/4.5.2/js/bootstrap.bundle.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.1.3/js/bootstrap.bundle.min.js'
    ];
    
    let jqueryLoadAttempts = 0;
    let bootstrapLoadAttempts = 0;
    
    /**
     * Check if jQuery is loaded
     */
    function isJQueryLoaded() {
        return typeof window.jQuery !== 'undefined' && typeof window.$ !== 'undefined';
    }
    
    /**
     * Check if Bootstrap is loaded
     */
    function isBootstrapLoaded() {
        return typeof window.bootstrap !== 'undefined';
    }
    
    /**
     * Load script from URL
     */
    function loadScript(url, onSuccess, onError) {
        const script = document.createElement('script');
        script.src = url;
        script.async = false; // Ensure sequential loading
        
        script.onload = function() {
            console.log('Successfully loaded script from:', url);
            if (onSuccess) onSuccess();
        };
        
        script.onerror = function() {
            console.error('Failed to load script from:', url);
            if (onError) onError();
        };
        
        document.head.appendChild(script);
    }
    
    /**
     * Try to load jQuery from fallback CDNs
     */
    function loadJQueryFallback() {
        if (isJQueryLoaded()) {
            console.log('jQuery is already loaded, version:', window.jQuery.fn.jquery);
            loadBootstrapIfNeeded();
            return;
        }
        
        if (jqueryLoadAttempts >= JQUERY_FALLBACKS.length) {
            console.error('Failed to load jQuery from all fallback sources');
            showErrorMessage('Unable to load jQuery. Some features may not work properly.');
            return;
        }
        
        const url = JQUERY_FALLBACKS[jqueryLoadAttempts];
        console.log('Attempting to load jQuery from:', url);
        jqueryLoadAttempts++;
        
        loadScript(url, 
            function() {
                if (isJQueryLoaded()) {
                    console.log('jQuery loaded successfully, version:', window.jQuery.fn.jquery);
                    loadBootstrapIfNeeded();
                } else {
                    loadJQueryFallback(); // Try next fallback
                }
            },
            function() {
                loadJQueryFallback(); // Try next fallback
            }
        );
    }
    
    /**
     * Try to load Bootstrap from fallback CDNs
     */
    function loadBootstrapFallback() {
        if (isBootstrapLoaded()) {
            console.log('Bootstrap is already loaded');
            initializePage();
            return;
        }
        
        if (bootstrapLoadAttempts >= BOOTSTRAP_FALLBACKS.length) {
            console.error('Failed to load Bootstrap from all fallback sources');
            showErrorMessage('Unable to load Bootstrap. UI may not display correctly.');
            return;
        }
        
        const url = BOOTSTRAP_FALLBACKS[bootstrapLoadAttempts];
        console.log('Attempting to load Bootstrap from:', url);
        bootstrapLoadAttempts++;
        
        loadScript(url,
            function() {
                if (isBootstrapLoaded()) {
                    console.log('Bootstrap loaded successfully');
                    initializePage();
                } else {
                    loadBootstrapFallback(); // Try next fallback
                }
            },
            function() {
                loadBootstrapFallback(); // Try next fallback
            }
        );
    }
    
    /**
     * Load Bootstrap if jQuery is available
     */
    function loadBootstrapIfNeeded() {
        if (!isJQueryLoaded()) {
            console.error('Cannot load Bootstrap without jQuery');
            return;
        }
        
        // Check if Bootstrap is needed (look for Bootstrap classes in HTML)
        const hasBootstrapElements = document.querySelector('[class*="btn-"], [class*="col-"], [class*="modal"], [class*="dropdown"]');
        
        if (hasBootstrapElements || !isBootstrapLoaded()) {
            loadBootstrapFallback();
        } else {
            initializePage();
        }
    }
    
    /**
     * Initialize page-specific functionality after libraries are loaded
     */
    function initializePage() {
        console.log('All libraries loaded, initializing page...');
        
        // Trigger custom event to notify that libraries are ready
        const event = new CustomEvent('librariesLoaded', {
            detail: {
                jquery: isJQueryLoaded(),
                bootstrap: isBootstrapLoaded()
            }
        });
        document.dispatchEvent(event);
        
        // Re-initialize any Bootstrap components if needed
        if (isBootstrapLoaded() && isJQueryLoaded()) {
            // Initialize tooltips
            const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
            if (window.bootstrap.Tooltip) {
                tooltipTriggerList.map(function (tooltipTriggerEl) {
                    return new window.bootstrap.Tooltip(tooltipTriggerEl);
                });
            }
            
            // Initialize popovers
            const popoverTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="popover"]'));
            if (window.bootstrap.Popover) {
                popoverTriggerList.map(function (popoverTriggerEl) {
                    return new window.bootstrap.Popover(popoverTriggerEl);
                });
            }
        }
        
        // Call any existing initialization functions
        if (typeof window.initializeBlockedPage === 'function') {
            window.initializeBlockedPage();
        }
    }
    
    /**
     * Show error message to user
     */
    function showErrorMessage(message) {
        console.error(message);
        
        // Try to show a user-friendly error message
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = 'position: fixed; top: 10px; right: 10px; background: #f8d7da; color: #721c24; padding: 10px 15px; border: 1px solid #f5c6cb; border-radius: 4px; z-index: 9999;';
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        
        // Auto-hide after 10 seconds
        setTimeout(function() {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 10000);
    }
    
    /**
     * Main initialization
     */
    function init() {
        console.log('Initializing jQuery/Bootstrap fallback loader...');
        
        // Check if we're on a Securly blocked page
        const isSecurlyPage = window.location.hostname.includes('securly.com') || 
                             window.location.search.includes('blocked');
        
        if (!isSecurlyPage) {
            console.log('Not a Securly page, skipping fallback loader');
            return;
        }
        
        // Wait a bit to see if jQuery loads normally
        setTimeout(function() {
            if (!isJQueryLoaded()) {
                console.warn('jQuery not loaded, attempting fallback...');
                loadJQueryFallback();
            } else {
                console.log('jQuery loaded normally');
                loadBootstrapIfNeeded();
            }
        }, 100);
    }
    
    // Start initialization when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    // Also try on window load as a final fallback
    window.addEventListener('load', function() {
        setTimeout(function() {
            if (!isJQueryLoaded()) {
                console.warn('jQuery still not loaded after window.load, final fallback attempt...');
                loadJQueryFallback();
            }
        }, 500);
    });
    
    // Expose functions globally for debugging
    window.jqueryFallbackDebug = {
        isJQueryLoaded: isJQueryLoaded,
        isBootstrapLoaded: isBootstrapLoaded,
        loadJQueryFallback: loadJQueryFallback,
        loadBootstrapFallback: loadBootstrapFallback,
        JQUERY_FALLBACKS: JQUERY_FALLBACKS,
        BOOTSTRAP_FALLBACKS: BOOTSTRAP_FALLBACKS
    };
    
})();