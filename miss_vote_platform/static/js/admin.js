// Configuration API
const API_BASE_URL = '/api/';
let candidates = [];
let allCandidatesData = [];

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

// Initialisation de l'admin
document.addEventListener('DOMContentLoaded', function() {
    loadCandidatesFromAPI();
    initAdminSearch();
    initCandidateForm();
    
    // Bouton de déconnexion
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            openConfirmModal(
                'Déconnexion',
                'Êtes-vous sûr de vouloir vous déconnecter ?',
                function() {
                    showNotification('Vous avez été déconnecté avec succès', 'info');
                    fetch('/accounts/logout/', {
                        method: 'POST',
                        headers: {
                            'X-CSRFToken': getCookie('csrftoken')
                        }
                    }); 
                    setTimeout(() => {
                        window.location.href = '/';
                    }, 1000);
                }
            );
        });
    }
});

// Charger les candidates depuis l'API Django
function loadCandidatesFromAPI() {
    fetch(API_BASE_URL + 'candidates/')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                candidates = data.candidates;
                allCandidatesData = [...candidates];
                renderCandidatesTable();
                updateStats();
                showNotification('Candidates chargées avec succès', 'success');
            } else {
                showNotification('Erreur lors du chargement des candidates', 'error');
            }
        })
        .catch(error => {
            console.error('Erreur API:', error);
            showNotification('Erreur de connexion à l\'API', 'error');
        });
}

        // Rendu du tableau des candidates
        function renderCandidatesTable() {
            const tbody = document.getElementById('candidates-tbody');
            if (!tbody) return;
            
            tbody.innerHTML = '';
            
            candidates.forEach(candidate => {
                const row = document.createElement('tr');
                row.setAttribute('data-id', candidate.id);
                
                row.innerHTML = `
                    <td>${candidate.number}</td>
                    <td>
                        <img src="${candidate.photo}" alt="${candidate.name}" class="candidate-photo">
                    </td>
                    <td>${candidate.name}</td>
                    <td>${candidate.age}</td>
                    <td>${candidate.city}</td>
                    <td>${candidate.profession}</td>
                    <td><strong>${candidate.votes.toLocaleString()}</strong></td>
                    <td>
                        <span class="status-badge ${candidate.status === 'active' ? 'status-active' : 'status-inactive'}">
                            ${candidate.status === 'active' ? 'Actif' : 'Inactif'}
                        </span>
                    </td>
                    <td>
                        <div class="action-buttons">
                            <button class="action-btn edit-btn" onclick="editCandidate(${candidate.id})" title="Modifier">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="action-btn delete-btn" onclick="deleteCandidate(${candidate.id})" title="Supprimer">
                                <i class="fas fa-trash"></i>
                            </button>
                            <button class="action-btn status-btn" onclick="toggleCandidateStatus(${candidate.id}, '${candidate.status}')" title="Changer le statut">
                                <i class="fas fa-exchange-alt"></i>
                            </button>
                        </div>
                    </td>
                `;
                
                tbody.appendChild(row);
            });
            
            // Mettre à jour les statistiques
            updateStats();
        }

        // Mettre à jour les statistiques
        function updateStats() {
            const totalVotes = candidates.reduce((sum, candidate) => sum + candidate.votes, 0);
            const votesToday = Math.floor(totalVotes * 0.08); // Simulation
            const participationRate = Math.floor((totalVotes / 5000) * 100); // Simulation
            
            document.getElementById('admin-total-votes').textContent = totalVotes.toLocaleString();
            document.getElementById('admin-total-candidates').textContent = candidates.length;
            document.getElementById('admin-votes-today').textContent = votesToday.toLocaleString();
            document.getElementById('admin-participation-rate').textContent = `${participationRate}%`;
        }

        /* =============================================================================
           RECHERCHE ADMIN
           ============================================================================= */
        function initAdminSearch() {
            const searchInput = document.getElementById('admin-search');
            
            if (!searchInput) return;
            
            // Debounce function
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
            
            searchInput.addEventListener('input', debounce(function() {
                const query = this.value.toLowerCase().trim();
                filterAdminTable(query);
            }, 300));
        }

        function filterAdminTable(query) {
            const rows = document.querySelectorAll('#candidates-tbody tr');
            
            rows.forEach(row => {
                const number = row.querySelector('td:nth-child(1)')?.textContent.toLowerCase() || '';
                const name = row.querySelector('td:nth-child(3)')?.textContent.toLowerCase() || '';
                const city = row.querySelector('td:nth-child(5)')?.textContent.toLowerCase() || '';
                
                const matches = !query || 
                               number.includes(query) || 
                               name.includes(query) ||
                               city.includes(query);
                
                row.style.display = matches ? '' : 'none';
            });
        }

        /* =============================================================================
           GESTION DES MODALES
           ============================================================================= */
        function openAddCandidateModal() {
            const modal = document.getElementById('candidate-modal');
            const form = document.getElementById('candidate-form');
            const title = document.getElementById('modal-title');
            const adminheader =document.getElementById("admin-header");
            
            if (!modal || !form || !title) return;
            
            // Réinitialiser le formulaire
            form.reset();
            document.getElementById('candidate-id').value = '';
            document.getElementById('photo-preview').innerHTML = '';
            
            // Mettre à jour le titre
            title.textContent = 'Ajouter une candidate';
            
            // Afficher la modale avec Tailwind
            modal.classList.remove('hidden');
            modal.classList.add('flex');
            adminheader.classList.add('hidden');

        }

        function closeCandidateModal() {
                const adminheader =document.getElementById("admin-header");
            const modal = document.getElementById('candidate-modal');
            // const adminheader =document.getAnimations("admin-header")
            if (modal) {
                adminheader.classList.remove('hidden')
                modal.classList.add('hidden');
                modal.classList.remove('flex');
               
        

            }
        }

        function openConfirmModal(title, message, onConfirm) {
            const modal = document.getElementById('confirm-modal');
            const titleEl = document.getElementById('confirm-title');
            const messageEl = document.getElementById('confirm-message');
            const confirmBtn = document.getElementById('confirm-btn');
            
            if (!modal || !titleEl || !messageEl || !confirmBtn) return;
            
            // Définir le contenu
            titleEl.textContent = title;
            messageEl.textContent = message;
            
            // Définir l'action de confirmation
            confirmBtn.onclick = function() {
                if (typeof onConfirm === 'function') {
                    onConfirm();
                }
                closeConfirmModal();
            };
            
            // Afficher la modale avec Tailwind
            modal.classList.remove('hidden');
            modal.classList.add('flex');
        }

        function closeConfirmModal() {
            const modal = document.getElementById('confirm-modal');
            if (modal) {
                modal.classList.add('hidden');
                modal.classList.remove('flex');
            }
        }

        /* =============================================================================
           GESTION DU FORMULAIRE
           ============================================================================= */
        function initCandidateForm() {
            const form = document.getElementById('candidate-form');
            const photoInput = document.getElementById('candidate-photo');
            
            if (!form) return;
            
            // Prévisualisation de la photo
            if (photoInput) {
                photoInput.addEventListener('change', function(e) {
                    const file = e.target.files[0];
                    const preview = document.getElementById('photo-preview');
                    
                    if (file && preview) {
                        const reader = new FileReader();
                        
                        reader.onload = function(e) {
                            preview.innerHTML = `<img src="${e.target.result}" alt="Prévisualisation">`;
                        };
                        
                        reader.readAsDataURL(file);
                    }
                });
            }
            
            // Soumission du formulaire
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                saveCandidateToAPI();
            });
        }

        function saveCandidateToAPI() {
            const candidateId = document.getElementById('candidate-id').value;
            const isEdit = candidateId !== '';
            
            const form = document.getElementById('candidate-form');
            const formData = new FormData(form);
            
            // URL d'endpoint différente selon si c'est une création ou une modification
            let endpoint = API_BASE_URL + 'candidates/create/';
            let method = 'POST';
            
            if (isEdit) {
                endpoint = API_BASE_URL + `candidates/${candidateId}/update/`;
            }
            
            fetch(endpoint, {
                method: method,
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showNotification(data.message, 'success');
                    closeCandidateModal();
                    
                    // Recharger les données depuis l'API
                    loadCandidatesFromAPI();
                } else {
                    showNotification(data.error || 'Erreur lors de l\'enregistrement', 'error');
                }
            })
            .catch(error => {
                console.error('Erreur API:', error);
                showNotification('Erreur de connexion à l\'API', 'error');
            });
        }
       

        /* =============================================================================
           ÉDITION D'UNE CANDIDATE
           ============================================================================= */
        function editCandidate(candidateId) {
            const candidate = candidates.find(c => c.id === candidateId);
            if (!candidate) return;
            
            // Remplir le formulaire
            document.getElementById('candidate-id').value = candidate.id;
            document.getElementById('candidate-number').value = candidate.number;
            document.getElementById('candidate-name').value = candidate.name;
            document.getElementById('candidate-age').value = candidate.age;
            document.getElementById('candidate-city').value = candidate.city;
            document.getElementById('candidate-profession').value = candidate.profession;
            document.getElementById('candidate-bio').value = candidate.bio;
            
            // Prévisualisation de la photo
            const preview = document.getElementById('photo-preview');
            if (preview) {
                preview.innerHTML = `<img src="${candidate.photo}" alt="Prévisualisation">`;
            }
            
            // Mise à jour du titre
            const title = document.getElementById('modal-title');
            if (title) {
                title.textContent = 'Modifier une candidate';
            }
            
            // Ouvrir la modale avec Tailwind
            const modal = document.getElementById('candidate-modal');
            if (modal) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            }
        }

        /* =============================================================================
           SUPPRESSION D'UNE CANDIDATE
           ============================================================================= */
        function deleteCandidate(candidateId) {
            const candidate = candidates.find(c => c.id === candidateId);
            if (!candidate) return;
            
            openConfirmModal(
                'Confirmer la suppression',
                `Êtes-vous sûr de vouloir supprimer "${candidate.name}" ? Cette action est irréversible.`,
                function() {
                    // Appel à l'API Django pour supprimer
                    fetch(API_BASE_URL + `candidates/${candidateId}/delete/`, {
                        method: 'DELETE'
                    })
                    .then(response => response.json())
                    .then(data => {
                        if (data.success) {
                            showNotification(data.message, 'success');
                            loadCandidatesFromAPI(); // Recharger les données
                        } else {
                            showNotification(data.error || 'Erreur lors de la suppression', 'error');
                        }
                    })
                    .catch(error => {
                        console.error('Erreur API:', error);
                        showNotification('Erreur de connexion à l\'API', 'error');
                    });
                }
            );
        }


        /* =============================================================================
           FONCTIONNALITÉS ADMIN
           ============================================================================= */
        function refreshStats() {
            showNotification('Actualis ation des statistiques...', 'info');
            loadCandidatesFromAPI();
            updateStats();
        }

        function exportResults() {
            showNotification('Export des résultats en cours...', 'info');
            
            // Créer un CSV à partir des données
            let csv = 'Numéro,Nom,Âge,Ville,Profession,Votes,Pourcentage,Statut\n';
            candidates.forEach(c => {
                csv += `${c.number},"${c.name}",${c.age},"${c.city}","${c.profession}",${c.votes},${c.percentage}%,${c.status}\n`;
            });
            
            // Créer un blob et télécharger
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `resultats_vote_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
            
            showNotification('Résultats exportés avec succès', 'success');
        }

        function resetVotes() {
            openConfirmModal(
                'Réinitialiser les votes',
                'Êtes-vous sûr de vouloir réinitialiser tous les votes ? Cette action est irréversible et mettra tous les compteurs à zéro.',
                function() {
                    // Appel API pour réinitialiser (à implémenter dans Django si nécessaire)
                    candidates.forEach(candidate => {
                        fetch(API_BASE_URL + `candidates/${candidate.id}/update/`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({ votes: 0 })
                        });
                    });
                    
                    setTimeout(() => {
                        loadCandidatesFromAPI();
                        showNotification('Votes réinitialisés avec succès', 'success');
                    }, 500);
                }
            );
        }

        function toggleCandidateStatus(candidateId, currentStatus) {
            const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
            
            const formData = new FormData();
            formData.append('status', newStatus);
            
            fetch(API_BASE_URL + `candidates/${candidateId}/update/`, {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showNotification(`Statut de ${data.candidate.name} mis à jour: ${newStatus === 'active' ? 'Actif' : 'Inactif'}`, 'success');
                    loadCandidatesFromAPI();
                } else {
                    showNotification(data.error || 'Erreur lors de la mise à jour du statut', 'error');
                }
            })
            .catch(error => {
                console.error('Erreur API:', error);
                showNotification('Erreur de connexion à l\'API', 'error');
            });
        }

        function sortTable(column, direction) {
            // Trier les candidates
            if (column === 'number') {
                candidates.sort((a, b) => {
                    const numA = parseInt(a.number);
                    const numB = parseInt(b.number);
                    return direction === 'asc' ? numA - numB : numB - numA;
                });
            } else if (column === 'name') {
                candidates.sort((a, b) => {
                    return direction === 'asc' 
                        ? a.name.localeCompare(b.name)
                        : b.name.localeCompare(a.name);
                });
            } else if (column === 'votes') {
                candidates.sort((a, b) => {
                    return direction === 'asc' 
                        ? a.votes - b.votes
                        : b.votes - a.votes;
                });
            }
            
            // Re-rendre le tableau
            renderCandidatesTable();
        }

        /* =============================================================================
           NOTIFICATIONS
           ============================================================================= */
        function showNotification(message, type = 'success') {
            const notification = document.getElementById('notification');
            const textEl = document.getElementById('notification-text');
            const iconEl = document.getElementById('notification-icon');
            
            if (!notification || !textEl || !iconEl) return;
            
            // Définir le message
            textEl.textContent = message;
            
            // Définir l'icône et la couleur
            notification.className = 'notification';
            
            switch(type) {
                case 'success':
                    notification.classList.add('success');
                    iconEl.className = 'notification-icon fas fa-check-circle';
                    break;
                case 'error':
                    notification.classList.add('error');
                    iconEl.className = 'notification-icon fas fa-exclamation-circle';
                    break;
                case 'warning':
                    notification.classList.add('warning');
                    iconEl.className = 'notification-icon fas fa-exclamation-triangle';
                    break;
                case 'info':
                    notification.classList.add('info');
                    iconEl.className = 'notification-icon fas fa-info-circle';
                    break;
                default:
                    notification.classList.add('success');
                    iconEl.className = 'notification-icon fas fa-check-circle';
            }
            
            // Afficher la notification
            notification.classList.add('show');
            
            // Masquer après 3 secondes
            setTimeout(() => {
                notification.classList.remove('show');
            }, 3000);
        }
  