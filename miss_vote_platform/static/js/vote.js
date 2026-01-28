/* =============================================================================
   JAVASCRIPT POUR LA PAGE DE VOTE
   Gestion du processus de vote en 3 étapes
   ============================================================================= */

document.addEventListener('DOMContentLoaded', function() {
    // Initialiser les fonctionnalités
    initVoteProcess();
    initSearch();
    initSelection();
    initConfirmation();
    initValidation();
});

/* =============================================================================
   ÉTAPE 1: SÉLECTION DE LA CANDIDATE
   ============================================================================= */

let selectedCandidate = null;
const VOTE_STEPS = {
    SELECTION: 1,
    CONFIRMATION: 2,
    VALIDATION: 3
};

function initSearch() {
    const searchInput = document.getElementById('vote-search');
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(function() {
            const query = this.value.toLowerCase().trim();
            filterVoteCandidates(query);
        }, 300));
    }
}

/**
 * Filtrer les candidates dans la page de vote
 * @param {string} query - Terme de recherche
 */
function filterVoteCandidates(query) {
    const cards = document.querySelectorAll('.vote-candidate-card');
    
    cards.forEach(card => {
        const id = card.getAttribute('data-id');
        const label = document.querySelector(`label[for="candidate-${id}"]`);
        
        if (label) {
            const name = label.querySelector('h3')?.textContent.toLowerCase() || '';
            const info = label.querySelector('p')?.textContent.toLowerCase() || '';
            
            const matches = !query || name.includes(query) || info.includes(query);
            card.style.display = matches ? '' : 'none';
        }
    });
}

function initSelection() {
    const radioButtons = document.querySelectorAll('.candidate-radio');
    const nextBtn = document.getElementById('btn-next-step');
    
    if (radioButtons.length) {
        radioButtons.forEach(radio => {
            radio.addEventListener('change', function() {
                if (this.checked) {
                    selectedCandidate = this.value;
                    if (nextBtn) {
                        nextBtn.disabled = false;
                    }
                    updateSelectionUI(this.value);
                }
            });
        });
    }
    
    // Bouton Suivant
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            if (selectedCandidate) {
                goToStep(VOTE_STEPS.CONFIRMATION);
            }
        });
    }
}

/**
 * Mettre à jour l'interface après sélection
 * @param {number} candidateId - ID de la candidate sélectionnée
 */
function updateSelectionUI(candidateId) {
    // Retirer la sélection précédente
    document.querySelectorAll('.vote-candidate-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Ajouter la sélection à la carte actuelle
    const selectedCard = document.querySelector(`.vote-candidate-card[data-id="${candidateId}"]`);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }
}

/* =============================================================================
   ÉTAPE 2: CONFIRMATION DU VOTE
   ============================================================================= */

function initConfirmation() {
    const backBtn = document.getElementById('btn-back-step');
    const confirmBtn = document.getElementById('btn-confirm-vote');
    
    if (backBtn) {
        backBtn.addEventListener('click', function() {
            goToStep(VOTE_STEPS.SELECTION);
        });
    }
    
    if (confirmBtn) {
        confirmBtn.addEventListener('click', function() {
            submitVote();
        });
    }
}

/**
 * Afficher les détails de confirmation
 */
function showConfirmationDetails() {
    if (!selectedCandidate) return;
    
    const card = document.querySelector(`.vote-candidate-card[data-id="${selectedCandidate}"]`);
    const confirmationDetails = document.getElementById('confirmation-details');
    
    if (card && confirmationDetails) {
        const label = card.querySelector('.candidate-label');
        const image = label.querySelector('img').src;
        const name = label.querySelector('h3')?.textContent || '';
        const info = label.querySelector('p')?.textContent || '';
        
        confirmationDetails.innerHTML = `
            <div class="confirmation-candidate">
                <img src="${image}" alt="${name}" class="confirmation-image">
                <div class="confirmation-info">
                    <h3>${name}</h3>
                    <p>${info}</p>
                </div>
            </div>
            
            <div class="confirmation-message">
                <p>Êtes-vous sûr de vouloir voter pour <strong>${name}</strong> ?</p>
                <p class="confirmation-note">Votre vote est définitif et ne pourra pas être modifié.</p>
            </div>
        `;
    }
}

/**
 * Soumettre le vote
 */
function submitVote() {
    if (!selectedCandidate) {
        showError('Veuillez sélectionner une candidate');
        return;
    }
    
    // Afficher le chargement
    showLoadingModal();
    
    // Simuler l'envoi du vote (dans un vrai projet, ce serait un appel API)
    
    fetch('/api/vote/', {
        method: 'POST',
        headers: getAjaxHeaders(),
        body: JSON.stringify({ candidate_id: selectedCandidate })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            goToStep(VOTE_STEPS.VALIDATION);
            showVoteSummary(data.vote);
        } else {
            showError(data.message || 'Erreur lors de l\'enregistrement du vote');
        }
    })
    .catch(error => {
        showError('Erreur lors de l\'enregistrement du vote');
    })
    .finally(() => {
        hideLoadingModal();
    });
    
    
    // // Simulation pour la démo
    // setTimeout(() => {
    //     hideLoadingModal();
    //     goToStep(VOTE_STEPS.VALIDATION);
    //     showVoteSummary();
    // }, 1500);
}

/* =============================================================================
   ÉTAPE 3: VALIDATION ET RÉSUMÉ
   ============================================================================= */

function initValidation() {
    // Les boutons sont déjà configurés dans le template
}

/**
 * Afficher le résumé du vote
 */
function showVoteSummary() {
    if (!selectedCandidate) return;
    
    const card = document.querySelector(`.vote-candidate-card[data-id="${selectedCandidate}"]`);
    const voteSummary = document.getElementById('vote-summary');
    
    if (card && voteSummary) {
        const label = card.querySelector('.candidate-label');
        const image = label.querySelector('img').src;
        const name = label.querySelector('h3')?.textContent || '';
        const info = label.querySelector('p')?.textContent || '';
        
        voteSummary.innerHTML = `
            <div class="summary-candidate">
                <img src="${image}" alt="${name}" class="summary-image">
                <div class="summary-info">
                    <h4>${name}</h4>
                    <p>${info}</p>
                </div>
            </div>
            
            <div class="summary-details">
                <p><strong>Date du vote :</strong> ${new Date().toLocaleDateString('fr-FR', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                })}</p>
                <p><strong>Référence :</strong> #${Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
            </div>
        `;
    }
}

/* =============================================================================
   GESTION DES ÉTAPES
   ============================================================================= */

/**
 * Passer à une étape spécifique
 * @param {number} step - Numéro de l'étape
 */
function goToStep(step) {
    // Masquer toutes les étapes
    document.querySelectorAll('.vote-step').forEach(el => {
        el.style.display = 'none';
    });
    
    // Afficher l'étape demandée
    const targetStep = document.getElementById(`step-${step}`);
    if (targetStep) {
        targetStep.style.display = 'block';
    }
    
    // Mettre à jour la barre de progression
    updateProgressBar(step);
    
    // Actions spécifiques par étape
    if (step === VOTE_STEPS.CONFIRMATION) {
        showConfirmationDetails();
    }
    
    // Animation de transition
    animateStepTransition(step);
}

/**
 * Mettre à jour la barre de progression
 * @param {number} currentStep - Étape actuelle
 */
function updateProgressBar(currentStep) {
    document.querySelectorAll('.progress-step').forEach((step, index) => {
        const stepNum = index + 1;
        step.classList.remove('active', 'completed');
        
        if (stepNum < currentStep) {
            step.classList.add('completed');
        } else if (stepNum === currentStep) {
            step.classList.add('active');
        }
    });
}

/**
 * Animer la transition entre les étapes
 * @param {number} step - Étape cible
 */
function animateStepTransition(step) {
    const targetStep = document.getElementById(`step-${step}`);
    if (targetStep) {
        targetStep.style.opacity = '0';
        targetStep.style.transform = 'translateX(20px)';
        
        setTimeout(() => {
            targetStep.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            targetStep.style.opacity = '1';
            targetStep.style.transform = 'translateX(0)';
        }, 50);
    }
}

/* =============================================================================
   GESTION DES ERREURS
   ============================================================================= */

/**
 * Afficher un message d'erreur
 * @param {string} message - Message d'erreur
 */
function showError(message) {
    const errorDiv = document.getElementById('vote-error');
    const errorText = errorDiv?.querySelector('.error-text');
    
    if (errorDiv && errorText) {
        errorText.textContent = message;
        errorDiv.style.display = 'block';
        
        // Masquer après 5 secondes
        setTimeout(() => {
            errorDiv.style.display = 'none';
        }, 5000);
        
        // Animation d'entrée
        errorDiv.style.opacity = '0';
        errorDiv.style.transform = 'translateY(-10px)';
        
        setTimeout(() => {
            errorDiv.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            errorDiv.style.opacity = '1';
            errorDiv.style.transform = 'translateY(0)';
        }, 10);
    }
}

/* =============================================================================
   MODAL DE CHARGEMENT
   ============================================================================= */

/**
 * Afficher le modal de chargement
 */
function showLoadingModal() {
    const modal = document.getElementById('loading-modal');
    if (modal) {
        modal.style.display = 'flex';
    }
}

/**
 * Masquer le modal de chargement
 */
function hideLoadingModal() {
    const modal = document.getElementById('loading-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

/* =============================================================================
   PROCESSUS DE VOTE INITIAL
   ============================================================================= */

function initVoteProcess() {
    // Vérifier si une candidate est pré-sélectionnée dans l'URL
    const urlParams = new URLSearchParams(window.location.search);
    const preselectedCandidate = urlParams.get('candidate');
    
    if (preselectedCandidate) {
        const radio = document.getElementById(`candidate-${preselectedCandidate}`);
        if (radio) {
            radio.checked = true;
            selectedCandidate = preselectedCandidate;
            
            const nextBtn = document.getElementById('btn-next-step');
            if (nextBtn) {
                nextBtn.disabled = false;
            }
            
            updateSelectionUI(preselectedCandidate);
        }
    }
    
    // Initialiser les effets de survol
    initVoteCardHover();
    
    // Animation d'entrée
    animateVotePageEntry();
}

/**
 * Effets de survol sur les cartes de vote
 */
function initVoteCardHover() {
    const cards = document.querySelectorAll('.vote-candidate-card');
    
    cards.forEach(card => {
        card.addEventListener('click', function() {
            const radio = this.querySelector('.candidate-radio');
            if (radio) {
                radio.checked = true;
                radio.dispatchEvent(new Event('change'));
            }
        });
    });
}

/**
 * Animation d'entrée de la page de vote
 */
function animateVotePageEntry() {
    const elements = document.querySelectorAll('.vote-progress, .vote-step, .candidates-vote-grid');
    
    elements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, index * 200);
    });
}

/* =============================================================================
   VÉRIFICATION ET VALIDATION
   ============================================================================= */

/**
 * Vérifier si le vote est valide
 * @returns {boolean}
 */
function isVoteValid() {
    return selectedCandidate !== null;
}

/**
 * Obtenir la candidate sélectionnée
 * @returns {number|null}
 */
function getSelectedCandidate() {
    return selectedCandidate;
}

/**
 * Réinitialiser le processus de vote
 */
function resetVoteProcess() {
    selectedCandidate = null;
    
    // Désélectionner les radios
    document.querySelectorAll('.candidate-radio').forEach(radio => {
        radio.checked = false;
    });
    
    // Réinitialiser les cartes
    document.querySelectorAll('.vote-candidate-card').forEach(card => {
        card.classList.remove('selected');
    });
    
    // Désactiver le bouton Suivant
    const nextBtn = document.getElementById('btn-next-step');
    if (nextBtn) {
        nextBtn.disabled = true;
    }
    
    // Retour à l'étape 1
    goToStep(VOTE_STEPS.SELECTION);
}

/* =============================================================================
   FONCTIONS EXPORTÉES
   ============================================================================= */

// Rendre les fonctions disponibles globalement
window.goToStep = goToStep;
window.submitVote = submitVote;
window.showError = showError;
window.showLoadingModal = showLoadingModal;
window.hideLoadingModal = hideLoadingModal;
window.resetVoteProcess = resetVoteProcess;
window.isVoteValid = isVoteValid;
window.getSelectedCandidate = getSelectedCandidate;
window.filterVoteCandidates = filterVoteCandidates;

