const URLAUTH = '/accounts/login/';

// Exemple de fonction pour récupérer le cookie CSRF
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            // Vérifie si le cookie commence par le nom voulu
            if (cookie.startsWith(name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

        // Initialisation
        document.addEventListener('DOMContentLoaded', function() {
            initAuthForms();
            initPasswordStrength();
            initFormToggles();
        });

        /* =============================================================================
           GESTION DES FORMULAIRES
           ============================================================================= */
        function initAuthForms() {
            // Formulaire de connexion
            const loginForm = document.getElementById('login-form');
            if (loginForm) {
                loginForm.addEventListener('submit', function(e) {
                    e.preventDefault();
                    handleLogin();
                });
            }

            // Formulaire d'inscription
            const signupForm = document.getElementById('signup-form');
            if (signupForm) {
                signupForm.addEventListener('submit', function(e) {
                    e.preventDefault();
                    handleSignup();
                });
            }

            // Validation en temps réel
            const passwordInput = document.getElementById('signup-password');
            if (passwordInput) {
                passwordInput.addEventListener('input', updatePasswordStrength);
            }

            const confirmPasswordInput = document.getElementById('signup-confirm-password');
            if (confirmPasswordInput) {
                confirmPasswordInput.addEventListener('input', validatePasswordMatch);
            }
        }

        /* =============================================================================
           GESTION DE LA CONNEXION
           ============================================================================= */
     function handleLogin() {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    const messageEl = document.getElementById('login-message');
    const loadingEl = document.getElementById('login-loading');

    // Validation basique
    if (!email || !password) {
        showMessage('Veuillez remplir tous les champs', 'error', messageEl);
        return;
    }

    // Afficher le chargement
    if (loadingEl) loadingEl.classList.add('active');

    fetch(URLAUTH, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCookie('csrftoken')  // Assurez-vous d'avoir cette fonction
        },
        body: JSON.stringify({
            email: email,
            password: password,

        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showMessage('Connexion réussie ! Redirection en cours...', 'success', messageEl);
            // Redirection vers le tableau de bord admin
            setTimeout(() => {
                window.location.href = data.redirect_url || '/admin/';
            }, 1500);
        } else {
            showMessage(data.error || 'Email ou mot de passe incorrect', 'error', messageEl);
        }
    })
    .catch(error => {
        console.error('Erreur:', error);
        showMessage('Une erreur est survenue. Veuillez réessayer.', 'error', messageEl);
    })
    .finally(() => {
        // Masquer le chargement
        if (loadingEl) loadingEl.classList.remove('active');
    });
}


        /* =============================================================================
           GESTION DE L'INSCRIPTION
           ============================================================================= */
        function handleSignup() {
            const name = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const phone = document.getElementById('signup-phone').value.trim();
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('signup-confirm-password').value;
            const reason = document.getElementById('signup-reason').value.trim();
            const terms = document.getElementById('signup-terms').checked;
            
            const messageEl = document.getElementById('signup-message');
            const loadingEl = document.getElementById('signup-loading');

            // Validation
            if (!name || !email || !password || !confirmPassword || !reason) {
                showMessage('Veuillez remplir tous les champs obligatoires', 'error', messageEl);
                return;
            }

            if (!terms) {
                showMessage('Veuillez accepter les conditions d\'utilisation', 'error', messageEl);
                return;
            }

            if (password !== confirmPassword) {
                showMessage('Les mots de passe ne correspondent pas', 'error', messageEl);
                return;
            }

            // Vérifier la force du mot de passe
            const strength = checkPasswordStrength(password);
            if (strength < 3) {
                showMessage('Le mot de passe n\'est pas assez fort', 'error', messageEl);
                return;
            }

            // Afficher le chargement
            if (loadingEl) loadingEl.classList.add('active');

            // Simuler une requête d'inscription (à remplacer par votre API réelle)
            setTimeout(() => {
                showMessage('Demande envoyée avec succès ! Un administrateur vous contactera pour valider votre accès.', 'success', messageEl);
                
                // Réinitialiser le formulaire
                document.getElementById('signup-form').reset();
                resetPasswordStrength();
                
                // Basculer vers le formulaire de connexion après 3 secondes
                setTimeout(() => {
                    showLoginForm();
                }, 3000);
                
                // Masquer le chargement
                if (loadingEl) loadingEl.classList.remove('active');
            }, 2000);
        }

        /* =============================================================================
           GESTION DE LA FORCE DU MOT DE PASSE
           ============================================================================= */
        function initPasswordStrength() {
            const passwordInput = document.getElementById('signup-password');
            if (passwordInput) {
                passwordInput.addEventListener('input', updatePasswordStrength);
            }
        }

        function updatePasswordStrength() {
            const password = document.getElementById('signup-password').value;
            const strengthBar = document.getElementById('password-strength-bar');
            const strengthText = document.getElementById('password-strength-text');
            
            // Vérifier les conditions
            const hasLength = password.length >= 8;
            const hasUppercase = /[A-Z]/.test(password);
            const hasNumber = /[0-9]/.test(password);
            const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
            
            // Mettre à jour les indicateurs visuels
            updateCondition('condition-length', hasLength);
            updateCondition('condition-uppercase', hasUppercase);
            updateCondition('condition-number', hasNumber);
            updateCondition('condition-special', hasSpecial);
            
            // Calculer la force
            let strength = 0;
            if (hasLength) strength++;
            if (hasUppercase) strength++;
            if (hasNumber) strength++;
            if (hasSpecial) strength++;
            
            // Mettre à jour la barre de force
            if (strengthBar && strengthText) {
                strengthBar.className = 'strength-fill';
                
                if (strength === 0) {
                    strengthBar.classList.add('weak');
                    strengthText.textContent = 'Très faible';
                    strengthText.style.color = 'var(--danger)';
                } else if (strength === 1) {
                    strengthBar.classList.add('weak');
                    strengthText.textContent = 'Faible';
                    strengthText.style.color = 'var(--danger)';
                } else if (strength === 2) {
                    strengthBar.classList.add('medium');
                    strengthText.textContent = 'Moyen';
                    strengthText.style.color = 'var(--warning)';
                } else if (strength === 3) {
                    strengthBar.classList.add('medium');
                    strengthText.textContent = 'Bon';
                    strengthText.style.color = 'var(--warning)';
                } else if (strength === 4) {
                    strengthBar.classList.add('strong');
                    strengthText.textContent = 'Fort';
                    strengthText.style.color = 'var(--success)';
                }
            }
            
            // Valider la correspondance des mots de passe
            validatePasswordMatch();
        }

        function updateCondition(id, isValid) {
            const condition = document.getElementById(id);
            if (condition) {
                condition.classList.remove('valid', 'invalid');
                condition.classList.add(isValid ? 'valid' : 'invalid');
            }
        }

        function checkPasswordStrength(password) {
            let strength = 0;
            if (password.length >= 8) strength++;
            if (/[A-Z]/.test(password)) strength++;
            if (/[0-9]/.test(password)) strength++;
            if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
            return strength;
        }

        function resetPasswordStrength() {
            const conditions = ['condition-length', 'condition-uppercase', 'condition-number', 'condition-special'];
            conditions.forEach(id => updateCondition(id, false));
            
            const strengthBar = document.getElementById('password-strength-bar');
            const strengthText = document.getElementById('password-strength-text');
            
            if (strengthBar) {
                strengthBar.className = 'strength-fill';
                strengthBar.style.width = '0%';
            }
            
            if (strengthText) {
                strengthText.textContent = 'Force du mot de passe';
                strengthText.style.color = 'var(--gray-500)';
            }
        }

        function validatePasswordMatch() {
            const password = document.getElementById('signup-password').value;
            const confirmPassword = document.getElementById('signup-confirm-password').value;
            const confirmInput = document.getElementById('signup-confirm-password');
            
            if (!password || !confirmPassword) return;
            
            if (password === confirmPassword && password.length > 0) {
                confirmInput.style.borderColor = 'var(--success)';
                confirmInput.style.boxShadow = '0 0 0 3px rgba(16, 185, 129, 0.2)';
            } else {
                confirmInput.style.borderColor = 'var(--danger)';
                confirmInput.style.boxShadow = '0 0 0 3px rgba(239, 68, 68, 0.2)';
            }
        }

        /* =============================================================================
           BASCULE ENTRE FORMULAIRES
           ============================================================================= */
        function initFormToggles() {
            const showSignupBtn = document.getElementById('show-signup');
            const showLoginBtn = document.getElementById('show-login');
            
            if (showSignupBtn) {
                showSignupBtn.addEventListener('click', showSignupForm);
            }
            
            if (showLoginBtn) {
                showLoginBtn.addEventListener('click', showLoginForm);
            }
        }

        function showSignupForm() {
            document.getElementById('login-container').style.display = 'none';
            document.getElementById('signup-container').style.display = 'block';
            
            // Effets visuels
            const signupContainer = document.getElementById('signup-container');
            signupContainer.classList.remove('fade-in');
            void signupContainer.offsetWidth; // Trigger reflow
            signupContainer.classList.add('fade-in');
            
            // Réinitialiser les messages
            document.getElementById('signup-message').classList.remove('show');
        }

        function showLoginForm() {
            document.getElementById('signup-container').style.display = 'none';
            document.getElementById('login-container').style.display = 'block';
            
            // Effets visuels
            const loginContainer = document.getElementById('login-container');
            loginContainer.classList.remove('fade-in');
            void loginContainer.offsetWidth; // Trigger reflow
            loginContainer.classList.add('fade-in');
            
            // Réinitialiser les messages
            document.getElementById('login-message').classList.remove('show');
        }

        /* =============================================================================
           FONCTIONS UTILITAIRES
           ============================================================================= */
        function showMessage(text, type, element) {
            if (!element) return;
            
            element.textContent = text;
            element.className = 'form-message show';
            element.classList.add(type);
            
            // Masquer le message après 5 secondes
            setTimeout(() => {
                element.classList.remove('show');
            }, 5000);
        }

        /* =============================================================================
           SIMULATION DE MOT DE PASSE OUBLIÉ
           ============================================================================= */
        document.querySelector('.forgot-password')?.addEventListener('click', function(e) {
            e.preventDefault();
            
            const email = prompt('Veuillez entrer votre adresse email pour réinitialiser votre mot de passe :');
            if (email) {
                alert(`Un lien de réinitialisation a été envoyé à ${email} (simulation).\n\nDans une implémentation réelle, un email serait envoyé.`);
            }
        });