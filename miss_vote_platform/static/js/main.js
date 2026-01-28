/* =============================================================================
   JAVASCRIPT PRINCIPAL
   Utilitaires et fonctions communes
   ============================================================================= */

/* =============================================================================
   FONCTIONS UTILITAIRES
   ============================================================================= */

/**
 * Debounce - Limite la fréquence d'exécution d'une fonction
 * @param {Function} func - Fonction à exécuter
 * @param {number} wait - Délai d'attente en ms
 * @returns {Function} - Fonction débouncée
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func.apply(this, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Throttle - Limite la fréquence d'exécution d'une fonction
 * @param {Function} func - Fonction à exécuter
 * @param {number} limit - Délai limite en ms
 * @returns {Function} - Fonction throttlée
 */
function throttle(func, limit) {
    let inThrottle;
    return function executedFunction(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

/**
 * Récupérer un cookie par son nom
 * @param {string} name - Nom du cookie
 * @returns {string|null} - Valeur du cookie ou null
 */
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

/**
 * Récupérer les headers AJAX avec CSRF
 * @returns {Object} - Headers pour fetch
 */
function getAjaxHeaders() {
    return {
        'X-CSRFToken': getCookie('csrftoken'),
        'Content-Type': 'application/json'
    };
}

/**
 * Formater un nombre avec des séparateurs de milliers
 * @param {number} num - Nombre à formater
 * @returns {string} - Nombre formaté
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

/**
 * Formater une date
 * @param {Date} date - Date à formater
 * @returns {string} - Date formatée
 */
function formatDate(date) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('fr-FR', options);
}

/**
 * Obtenir les paramètres d'URL
 * @returns {Object} - Paramètres d'URL
 */
function getUrlParams() {
    const params = new URLSearchParams(window.location.search);
    const result = {};
    for (const [key, value] of params) {
        result[key] = value;
    }
    return result;
}

/* =============================================================================
   SYSTÈME DE NOTIFICATIONS
   ============================================================================= */

const Notification = {
    container: null,
    
    init() {
        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'notifications-container';
            this.container.className = 'notifications-container';
            document.body.appendChild(this.container);
        }
    },
    
    show(message, type = 'info', duration = 4000) {
        this.init();
        
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <span class="notification-icon">${this.getIcon(type)}</span>
                <span class="notification-message">${message}</span>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        this.container.appendChild(notification);
        
        // Animation d'entrée
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Suppression automatique
        if (duration > 0) {
            setTimeout(() => {
                this.dismiss(notification);
            }, duration);
        }
        
        return notification;
    },
    
    dismiss(notification) {
        notification.classList.remove('show');
        notification.classList.add('hide');
        setTimeout(() => {
            notification.remove();
        }, 300);
    },
    
    getIcon(type) {
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        return icons[type] || icons.info;
    },
    
    success(message, duration) {
        return this.show(message, 'success', duration);
    },
    
    error(message, duration) {
        return this.show(message, 'error', duration);
    },
    
    warning(message, duration) {
        return this.show(message, 'warning', duration);
    },
    
    info(message, duration) {
        return this.show(message, 'info', duration);
    }
};

// Rendre la fonction globale
window.showNotification = function(message, type, duration) {
    Notification.show(message, type, duration);
};

/* =============================================================================
   GESTION DU CHARGEMENT
   ============================================================================= */

const Loading = {
    overlay: null,
    
    show(text = 'Chargement...') {
        if (!this.overlay) {
            this.overlay = document.createElement('div');
            this.overlay.id = 'loading-overlay';
            this.overlay.className = 'loading-overlay';
            this.overlay.innerHTML = `
                <div class="loading-spinner"></div>
                <p class="loading-text">${text}</p>
            `;
            document.body.appendChild(this.overlay);
        }
        this.overlay.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    },
    
    hide() {
        if (this.overlay) {
            this.overlay.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
};

window.showLoading = function(text) {
    Loading.show(text);
};

window.hideLoading = function() {
    Loading.hide();
};

/* =============================================================================
   VALIDATION DE FORMULAIRE
   ============================================================================= */

const Validator = {
    rules: {
        required: (value) => value.trim() !== '',
        email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        phone: (value) => /^[\d\s\-\+\(\)]{10,}$/.test(value),
        minLength: (value, min) => value.length >= min,
        maxLength: (value, max) => value.length <= max,
        numeric: (value) => /^\d+$/.test(value),
        positive: (value) => parseFloat(value) > 0
    },
    
    validate(formData, rules) {
        const errors = {};
        
        for (const [field, fieldRules] of Object.entries(rules)) {
            const value = formData[field];
            errors[field] = [];
            
            for (const rule of fieldRules) {
                if (typeof rule === 'object') {
                    const { type, message, param } = rule;
                    if (this.rules[type] && !this.rules[type](value, param)) {
                        errors[field].push(message || `Champ invalide`);
                    }
                } else if (typeof rule === 'string' && this.rules[rule]) {
                    if (!this.rules[rule](value)) {
                        errors[field].push(`Champ requis`);
                    }
                }
            }
            
            if (errors[field].length === 0) {
                delete errors[field];
            }
        }
        
        return errors;
    },
    
    showErrors(form, errors) {
        // Supprimer les erreurs précédentes
        form.querySelectorAll('.form-error').forEach(el => el.remove());
        form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
        
        // Afficher les nouvelles erreurs
        for (const [field, messages] of Object.entries(errors)) {
            const input = form.querySelector(`[name="${field}"]`);
            if (input) {
                input.classList.add('input-error');
                
                const errorEl = document.createElement('div');
                errorEl.className = 'form-error';
                errorEl.textContent = messages[0];
                input.parentNode.appendChild(errorEl);
            }
        }
    },
    
    clearErrors(form) {
        form.querySelectorAll('.form-error').forEach(el => el.remove());
        form.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
    }
};

// Rendre la fonction globale
window.validateForm = function(form, rules) {
    const formData = {};
    const formElements = form.querySelectorAll('input, select, textarea');
    
    formElements.forEach(el => {
        if (el.name) {
            formData[el.name] = el.value;
        }
    });
    
    return Validator.validate(formData, rules);
};

/* =============================================================================
   MODALES
   ============================================================================= */

const Modal = {
    open(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    },
    
    close(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
    },
    
    closeAll() {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
};

window.openModal = function(modalId) {
    Modal.open(modalId);
};

window.closeModal = function(modalId) {
    Modal.close(modalId);
};

/* =============================================================================
   API HELPER
   ============================================================================= */

const API = {
    async get(url) {
        const response = await fetch(url, {
            method: 'GET',
            headers: getAjaxHeaders()
        });
        return this.handleResponse(response);
    },
    
    async post(url, data) {
        const response = await fetch(url, {
            method: 'POST',
            headers: getAjaxHeaders(),
            body: JSON.stringify(data)
        });
        return this.handleResponse(response);
    },
    
    async put(url, data) {
        const response = await fetch(url, {
            method: 'PUT',
            headers: getAjaxHeaders(),
            body: JSON.stringify(data)
        });
        return this.handleResponse(response);
    },
    
    async delete(url) {
        const response = await fetch(url, {
            method: 'DELETE',
            headers: getAjaxHeaders()
        });
        return this.handleResponse(response);
    },
    
    async handleResponse(response) {
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Erreur serveur');
            }
            return data;
        }
        
        if (!response.ok) {
            throw new Error('Erreur serveur');
        }
        
        return { success: true };
    }
};

window.API = API;

/* =============================================================================
   ANIMATIONS
   ============================================================================= */

/**
 * Appliquer une animation d'entrée aux éléments
 */
function animateElements() {
    const elements = document.querySelectorAll('.animate-on-load');
    
    elements.forEach((el, index) => {
        el.style.animationDelay = `${index * 0.1}s`;
        el.classList.add('animated');
    });
}

/**
 * Faire défiler jusqu'à un élément
 * @param {string} elementId - ID de l'élément
 * @param {number} offset - Décalage en px
 */
function scrollToElement(elementId, offset = 0) {
    const element = document.getElementById(elementId);
    if (element) {
        const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    }
}

/* =============================================================================
   INITIALISATION GLOBALE
   ============================================================================= */

document.addEventListener('DOMContentLoaded', function() {
    // Initialiser les notifications
    Notification.init();
    
    // Initialiser les animations
    animateElements();
    
    // Fermer les modales avec la touche Échap
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            Modal.closeAll();
        }
    });
    
    // Gérer les liens avec attribut data-confirm
    document.querySelectorAll('a[data-confirm]').forEach(link => {
        link.addEventListener('click', function(e) {
            if (!confirm(this.getAttribute('data-confirm'))) {
                e.preventDefault();
            }
        });
    });
    
    // Gérer les boutons avec attribut data-confirm
    document.querySelectorAll('button[data-confirm]').forEach(button => {
        button.addEventListener('click', function() {
            if (confirm(this.getAttribute('data-confirm'))) {
                const form = this.closest('form');
                if (form) {
                    form.submit();
                }
            }
        });
    });
});

// Export pour les modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        debounce,
        throttle,
        getCookie,
        getAjaxHeaders,
        formatNumber,
        formatDate,
        getUrlParams,
        Validator,
        API,
        Loading,
        Notification
    };
}

