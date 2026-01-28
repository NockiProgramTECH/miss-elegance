/* =============================================================================
   JAVASCRIPT POUR LA PAGE CANDIDATES
   Gestion de la recherche, tri, filtrage et affichage des candidates
   ============================================================================= */

document.addEventListener('DOMContentLoaded', function() {
    // Initialiser les fonctionnalités
    initSearch();
    initSort();
    initViewToggle();
    initCandidateDetails();
    initVoteButtons();
});

/* =============================================================================
   RECHERCHE DE CANDIDATES
   ============================================================================= */

function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.querySelector('.search-btn');
    
    if (searchInput) {
        // Recherche en temps réel avec debounce
        searchInput.addEventListener('input', debounce(function() {
            filterCandidates(this.value);
        }, 300));
        
        // Recherche sur pression Entrée
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                filterCandidates(this.value);
            }
        });
    }
    
    if (searchBtn) {
        searchBtn.addEventListener('click', function() {
            if (searchInput) {
                filterCandidates(searchInput.value);
            }
        });
    }
}

/**
 * Filtrer les candidates
 * @param {string} query - Terme de recherche
 */
function filterCandidates(query) {
    const cards = document.querySelectorAll('.candidate-card');
    const noResults = document.getElementById('no-results');
    
    if (!cards.length) return;
    
    const searchTerm = query.toLowerCase().trim();
    let visibleCount = 0;
    
    cards.forEach(card => {
        const name = card.getAttribute('data-name').toLowerCase();
        const number = card.getAttribute('data-number');
        const city = card.querySelector('.candidate-city')?.textContent.toLowerCase() || '';
        const profession = card.querySelector('.candidate-profession')?.textContent.toLowerCase() || '';
        
        const matches = !searchTerm || 
                       name.includes(searchTerm) || 
                       number.includes(searchTerm) ||
                       city.includes(searchTerm) ||
                       profession.includes(searchTerm);
        
        card.style.display = matches ? '' : 'none';
        if (matches) visibleCount++;
    });
    
    // Afficher/masquer le message "Aucun résultat"
    if (noResults) {
        noResults.style.display = visibleCount === 0 ? '' : 'none';
    }
    
    // Mettre à jour le compteur
    updateResultsCount(visibleCount);
}

/**
 * Mettre à jour le compteur de résultats
 * @param {number} count - Nombre de résultats visibles
 */
function updateResultsCount(count) {
    const header = document.querySelector('.page-header p');
    if (header) {
        header.textContent = count === 1 
            ? '1 candidate trouvée' 
            : `${count} candidates trouvées`;
    }
}

/* =============================================================================
   TRI DES CANDIDATES
   ============================================================================= */

function initSort() {
    const sortSelect = document.getElementById('sort-select');
    
    if (sortSelect) {
        sortSelect.addEventListener('change', function() {
            sortCandidates(this.value);
        });
    }
}

/**
 * Trier les candidates
 * @param {string} sortBy - Critère de tri
 */
function sortCandidates(sortBy) {
    const container = document.getElementById('candidates-container');
    if (!container) return;
    
    const cards = Array.from(container.querySelectorAll('.candidate-card'));
    
    cards.sort((a, b) => {
        switch(sortBy) {
            case 'number':
                return parseInt(a.getAttribute('data-number')) - parseInt(b.getAttribute('data-number'));
            
            case 'name':
                const nameA = a.getAttribute('data-name').toLowerCase();
                const nameB = b.getAttribute('data-name').toLowerCase();
                return nameA.localeCompare(nameB);
            
            case 'age':
                return parseInt(a.getAttribute('data-age')) - parseInt(b.getAttribute('data-age'));
            
            case 'votes':
                return parseInt(b.getAttribute('data-votes')) - parseInt(a.getAttribute('data-votes'));
            
            default:
                return 0;
        }
    });
    
    // Réorganiser les cartes
    cards.forEach(card => {
        container.appendChild(card);
    });
    
    // Animation de réorganisation
    animateCards();
}

/**
 * Animer les cartes après tri
 */
function animateCards() {
    const cards = document.querySelectorAll('.candidate-card');
    
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 50);
    });
}

/* =============================================================================
   CHANGEMENT DE VUE (GRID/LIST)
   ============================================================================= */

function initViewToggle() {
    const viewBtns = document.querySelectorAll('.view-btn');
    
    viewBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const view = this.getAttribute('data-view');
            setView(view);
            
            // Mettre à jour les boutons actifs
            viewBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // Sauvegarder la préférence
            localStorage.setItem('candidatesView', view);
        });
    });
    
    // Restaurer la préférence
    const savedView = localStorage.getItem('candidatesView');
    if (savedView) {
        setView(savedView);
        viewBtns.forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-view') === savedView);
        });
    }
}

/**
 * Changer le mode d'affichage
 * @param {string} view - 'grid' ou 'list'
 */
function setView(view) {
    const container = document.getElementById('candidates-container');
    if (!container) return;
    
    // Supprimer les classes de vue précédentes
    container.classList.remove('grid-view', 'list-view');
    
    // Ajouter la nouvelle classe
    container.classList.add(view + '-view');
    
    // Adapter les cartes
    const cards = container.querySelectorAll('.candidate-card');
    cards.forEach(card => {
        card.classList.remove('grid-card', 'list-card');
        card.classList.add(view + '-card');
    });
}

/* =============================================================================
   DÉTAILS DES CANDIDATES (MODAL)
   ============================================================================= */

function initCandidateDetails() {
    // Les boutons "Voir le profil" sont déjà configurés dans le template
    // avec l'appel à showCandidateDetails()
}

/**
 * Afficher les détails d'une candidate
 * @param {number} candidateId - ID de la candidate
 */
function showCandidateDetails(candidateId) {
    const modal = document.getElementById('candidate-modal');
    const modalBody = document.getElementById('modal-candidate-details');
    
    if (!modal || !modalBody) return;
    
    // Récupérer les données de la candidate
    const card = document.querySelector(`.candidate-card[data-id="${candidateId}"]`);
    
    if (card) {
        const name = card.getAttribute('data-name');
        const number = card.getAttribute('data-number');
        const age = card.getAttribute('data-age');
        const votes = card.getAttribute('data-votes');
        const image = card.querySelector('img').src;
        const city = card.querySelector('.candidate-city')?.textContent || '';
        const profession = card.querySelector('.candidate-profession')?.textContent || '';
        const bio = card.querySelector('.candidate-bio p')?.textContent || '';
        
        // Construire le contenu du modal
        modalBody.innerHTML = `
            <div class="modal-candidate-header">
                <img src="${image}" alt="${name}" class="modal-candidate-image">
                <div class="modal-candidate-badge">N° ${number}</div>
            </div>
            
            <div class="modal-candidate-info">
                <h2 class="modal-candidate-name">${name}</h2>
                
                <div class="modal-candidate-stats">
                    <div class="stat-item">
                        <span class="stat-label">Âge</span>
                        <span class="stat-value">${age} ans</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Ville</span>
                        <span class="stat-value">${city}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Profession</span>
                        <span class="stat-value">${profession}</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-label">Votes</span>
                        <span class="stat-value">${formatNumber(votes)}</span>
                    </div>
                </div>
                
                ${bio ? `<div class="modal-candidate-bio">
                    <h3>Biographie</h3>
                    <p>${bio}</p>
                </div>` : ''}
                
                <div class="modal-candidate-actions">
                    <a href="/vote/?candidate=${candidateId}" class="btn btn-primary">Voter pour elle</a>
                </div>
            </div>
        `;
        
        // Afficher le modal
        modal.classList.add('active');
    }
}

/**
 * Fermer le modal des détails
 */
function closeCandidateModal() {
    const modal = document.getElementById('candidate-modal');
    if (modal) {
        modal.classList.remove('active');
    }
}

/* =============================================================================
   BOUTONS DE VOTE
   ============================================================================= */

function initVoteButtons() {
    const voteButtons = document.querySelectorAll('.vote-btn');
    
    voteButtons.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const candidateId = this.getAttribute('data-candidate-id');
            redirectToVote(candidateId);
        });
    });
}

/**
 * Rediriger vers la page de vote
 * @param {number} candidateId - ID de la candidate
 */
function redirectToVote(candidateId) {
    window.location.href = `/vote/?candidate=${candidateId}`;
}

/* =============================================================================
   ANIMATIONS ET EFFETS
   ============================================================================= */

/**
 * Animer l'apparition des cartes au chargement
 */
function animateCardsOnLoad() {
    const cards = document.querySelectorAll('.candidate-card');
    
    cards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        
        setTimeout(() => {
            card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

/**
 * Effet de survol sur les cartes
 */
function initCardHoverEffects() {
    const cards = document.querySelectorAll('.candidate-card');
    
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
            this.style.boxShadow = '0 10px 30px rgba(0,0,0,0.15)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    });
}

/* =============================================================================
   CHARGEMENT DYNAMIQUE
   ============================================================================= */

/**
 * Charger plus de candidates (pagination infinie simulée)
 */
function loadMoreCandidates() {
    const loadMoreBtn = document.getElementById('load-more-btn');
    
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', function() {
            // Dans un vrai projet, ce serait un appel API
            /*
            fetch('/api/candidates/?offset=' + offset)
                .then(response => response.json())
                .then(data => {
                    appendCandidates(data.candidates);
                    if (!data.hasMore) {
                        loadMoreBtn.style.display = 'none';
                    }
                });
            */
            
            // Simulation
            showNotification('Plus de candidates bientôt disponibles', 'info');
        });
    }
}

/**
 * Ajouter des candidates au DOM
 * @param {Array} candidates - Liste des candidates
 */
function appendCandidates(candidates) {
    const container = document.getElementById('candidates-container');
    if (!container) return;
    
    candidates.forEach((candidate, index) => {
        const card = createCandidateCard(candidate);
        card.style.opacity = '0';
        container.appendChild(card);
        
        setTimeout(() => {
            card.style.opacity = '1';
        }, index * 100);
    });
}

/**
 * Créer une carte de candidate
 * @param {Object} candidate - Données de la candidate
 * @returns {HTMLElement} - Carte de candidate
 */
function createCandidateCard(candidate) {
    const card = document.createElement('article');
    card.className = 'candidate-card';
    card.setAttribute('data-id', candidate.id);
    card.setAttribute('data-number', candidate.number);
    card.setAttribute('data-name', candidate.name);
    card.setAttribute('data-age', candidate.age);
    card.setAttribute('data-votes', candidate.votes);
    
    card.innerHTML = `
        <div class="candidate-image">
            <img src="${candidate.photo_url}" alt="${candidate.name}">
            <div class="candidate-badge">N° ${candidate.number}</div>
        </div>
        
        <div class="candidate-info">
            <h3 class="candidate-name">${candidate.name}</h3>
            
            <div class="candidate-details">
                <p class="candidate-city"><strong>Ville :</strong> ${candidate.city}</p>
                <p class="candidate-profession"><strong>Profession :</strong> ${candidate.profession || 'Non précisée'}</p>
            </div>
            
            ${candidate.bio ? `<div class="candidate-bio">
                <p>${candidate.bio}</p>
            </div>` : ''}
            
            <div class="candidate-actions">
                <a href="/vote/?candidate=${candidate.id}" class="btn btn-primary">Voter pour elle</a>
                <button type="button" class="btn btn-secondary" onclick="showCandidateDetails(${candidate.id})">Voir le profil</button>
            </div>
        </div>
    `;
    
    return card;
}

// Rendre les fonctions disponibles globalement
window.showCandidateDetails = showCandidateDetails;
window.closeCandidateModal = closeCandidateModal;
window.filterCandidates = filterCandidates;
window.sortCandidates = sortCandidates;
window.redirectToVote = redirectToVote;

// Animation initiale
setTimeout(animateCardsOnLoad, 100);

