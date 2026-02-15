// Performance Utilities for NAMA VENDORMU App

// Debounce function - prevents excessive function calls
function debounce(func, wait = 300) {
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

// Throttle function - limits function execution rate
function throttle(func, limit = 300) {
  let inThrottle;
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

// DOM Cache - cache frequently used DOM elements
const DOMCache = {
  cache: new Map(),
  
  get(id) {
    if (!this.cache.has(id)) {
      const element = document.getElementById(id);
      if (element) {
        this.cache.set(id, element);
      }
    }
    return this.cache.get(id);
  },
  
  query(selector) {
    if (!this.cache.has(selector)) {
      const element = document.querySelector(selector);
      if (element) {
        this.cache.set(selector, element);
      }
    }
    return this.cache.get(selector);
  },
  
  queryAll(selector) {
    return document.querySelectorAll(selector);
  },
  
  clear() {
    this.cache.clear();
  },
  
  remove(key) {
    this.cache.delete(key);
  }
};

// Lazy loading for images
function lazyLoadImages() {
  const images = document.querySelectorAll('img[data-src]');
  
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        observer.unobserve(img);
      }
    });
  });
  
  images.forEach(img => imageObserver.observe(img));
}

// Batch DOM updates to prevent layout thrashing
function batchDOMUpdates(updates) {
  requestAnimationFrame(() => {
    updates.forEach(update => update());
  });
}

// Optimize array operations
const ArrayUtils = {
  // Chunk array into smaller arrays
  chunk(array, size) {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  },
  
  // Remove duplicates efficiently
  unique(array) {
    return [...new Set(array)];
  },
  
  // Group array by property
  groupBy(array, key) {
    return array.reduce((result, item) => {
      const group = item[key];
      if (!result[group]) {
        result[group] = [];
      }
      result[group].push(item);
      return result;
    }, {});
  }
};

// Performance monitor
const PerformanceMonitor = {
  marks: new Map(),
  
  start(name) {
    this.marks.set(name, performance.now());
  },
  
  end(name) {
    const startTime = this.marks.get(name);
    if (startTime) {
      const duration = performance.now() - startTime;
      console.log(`⏱️ ${name}: ${duration.toFixed(2)}ms`);
      this.marks.delete(name);
      return duration;
    }
    return null;
  },
  
  measure(name, fn) {
    this.start(name);
    const result = fn();
    this.end(name);
    return result;
  },
  
  async measureAsync(name, fn) {
    this.start(name);
    const result = await fn();
    this.end(name);
    return result;
  }
};

// Memory efficient string operations
const StringUtils = {
  // Template string builder (more efficient than concatenation)
  build(template, values) {
    return template.replace(/\${(\w+)}/g, (_, key) => values[key] || '');
  },
  
  // Normalize whitespace
  normalizeWhitespace(str) {
    return str.replace(/\s+/g, ' ').trim();
  },
  
  // Truncate with ellipsis
  truncate(str, length, ellipsis = '...') {
    if (str.length <= length) return str;
    return str.substring(0, length - ellipsis.length) + ellipsis;
  }
};

// Export utilities to window
window.debounce = debounce;
window.throttle = throttle;
window.DOMCache = DOMCache;
window.lazyLoadImages = lazyLoadImages;
window.batchDOMUpdates = batchDOMUpdates;
window.ArrayUtils = ArrayUtils;
window.PerformanceMonitor = PerformanceMonitor;
window.StringUtils = StringUtils;

console.log('✅ Performance utilities loaded');
