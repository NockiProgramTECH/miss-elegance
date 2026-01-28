/* =============================================================================
   JAVASCRIPT POUR LA PAGE RÉSULTATS
   Gestion du tri, actualisation et graphique
   ============================================================================= */

document.addEventListener('DOMContentLoaded', function() {
    // Initialiser les fonctionnalités
    initResultsSort();
    initRefreshButton();
    initChart();
});

/* =============================================================================
   TRI DES RÉSULTATS
   ============================================================================= */
function initResultsSort() {
    const sortSelect = document.getElementById('results-sort');
    
    if (!sortSelect) return;
    
    sortSelect.addEventListener('change', function() {
        sortResults(this.value);
    });
}

/**
 * Trier les résultats
 * @param {string} sortBy - Critère de tri
 */
function sortResults(sortBy) {
    const tbody = document.getElementById('ranking-tbody');
    if (!tbody) return;
    
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    rows.sort((a, b) => {
        switch(sortBy) {
            case 'votes-desc':
                return parseInt(b.getAttribute('data-votes')) - parseInt(a.getAttribute('data-votes'));
            
            case 'votes-asc':
                return parseInt(a.getAttribute('data-votes')) - parseInt(b.getAttribute('data-votes'));
            
            case 'name':
                const nameA = a.querySelector('.name-cell').textContent;
                const nameB = b.querySelector('.name-cell').textContent;
                return nameA.localeCompare(nameB);
            
            case 'number':
                const numA = parseInt(a.querySelector('.number-cell').textContent);
                const numB = parseInt(b.querySelector('.number-cell').textContent);
                return numA - numB;
            
            default:
                return 0;
        }
    });
    
    // Réorganiser les lignes et mettre à jour les rangs
    rows.forEach((row, index) => {
        tbody.appendChild(row);
        row.querySelector('.rank-cell').textContent = index + 1;
    });
}

/* =============================================================================
   ACTUALISATION DES RÉSULTATS
   ============================================================================= */
function initRefreshButton() {
    const refreshBtn = document.getElementById('refresh-results');
    
    if (!refreshBtn) return;
    
    refreshBtn.addEventListener('click', function() {
        refreshResults();
    });
}

/**
 * Actualiser les résultats
 */
function refreshResults() {
    const refreshBtn = document.getElementById('refresh-results');
    
    if (refreshBtn) {
        // Désactiver le bouton temporairement
        refreshBtn.disabled = true;
        refreshBtn.innerHTML = '⏳ Actualisation...';
    }
    
    // Dans un vrai projet, ce serait une requête AJAX
    /*
    fetch('/api/results/')
        .then(response => response.json())
        .then(data => {
            updateResultsDisplay(data);
            showNotification('Résultats actualisés', 'success');
        })
        .catch(error => {
            showNotification('Erreur lors de l\'actualisation', 'error');
        })
        .finally(() => {
            if (refreshBtn) {
                refreshBtn.disabled = false;
                refreshBtn.innerHTML = '🔄 Actualiser';
            }
        });
    */
    
    // Simulation pour la démo
    setTimeout(() => {
        if (refreshBtn) {
            refreshBtn.disabled = false;
            refreshBtn.innerHTML = '🔄 Actualiser';
        }
        showNotification('Résultats actualisés', 'success');
        
        // Animer les barres de progression
        animateProgressBars();
    }, 1000);
}

/**
 * Animer les barres de progression
 */
function animateProgressBars() {
    const bars = document.querySelectorAll('.vote-bar-fill');
    
    bars.forEach(bar => {
        const width = bar.style.width;
        bar.style.width = '0%';
        
        setTimeout(() => {
            bar.style.width = width;
        }, 100);
    });
}

/* =============================================================================
   GRAPHIQUE DES VOTES
   ============================================================================= */
function initChart() {
    const canvas = document.getElementById('votes-chart');
    
    if (!canvas) return;
    
    // Récupérer les données du tableau
    const rows = document.querySelectorAll('#ranking-tbody tr');
    const labels = [];
    const data = [];
    const backgroundColors = [];
    
    // Prendre seulement les 10 premières candidates pour le graphique
    const maxCandidates = Math.min(rows.length, 10);
    
    for (let i = 0; i < maxCandidates; i++) {
        const row = rows[i];
        const name = row.querySelector('.name-cell').textContent;
        const votes = parseInt(row.getAttribute('data-votes'));
        
        labels.push(name);
        data.push(votes);
        
        // Générer des couleurs
        const hue = (i * 360 / maxCandidates);
        backgroundColors.push(`hsla(${hue}, 70%, 60%, 0.8)`);
    }
    
    // Créer le graphique avec Chart.js (simulation simplifiée)
    drawSimpleBarChart(canvas, labels, data, backgroundColors);
}

/**
 * Dessiner un graphique simple avec Canvas
 * @param {HTMLCanvasElement} canvas - Élément canvas
 * @param {Array} labels - Libellés
 * @param {Array} data - Données
 * @param {Array} colors - Couleurs
 */
function drawSimpleBarChart(canvas, labels, data, colors) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width = canvas.offsetWidth;
    const height = canvas.height = 400;
    
    // Marges
    const margin = { top: 20, right: 20, bottom: 100, left: 60 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;
    
    // Trouver la valeur maximale
    const maxValue = Math.max(...data);
    
    // Largeur des barres
    const barWidth = chartWidth / labels.length - 10;
    
    // Effacer le canvas
    ctx.clearRect(0, 0, width, height);
    
    // Dessiner les axes
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    
    // Axe Y
    ctx.beginPath();
    ctx.moveTo(margin.left, margin.top);
    ctx.lineTo(margin.left, height - margin.bottom);
    ctx.stroke();
    
    // Axe X
    ctx.beginPath();
    ctx.moveTo(margin.left, height - margin.bottom);
    ctx.lineTo(width - margin.right, height - margin.bottom);
    ctx.stroke();
    
    // Dessiner les barres
    data.forEach((value, index) => {
        const barHeight = (value / maxValue) * chartHeight;
        const x = margin.left + (index * (barWidth + 10)) + 5;
        const y = height - margin.bottom - barHeight;
        
        // Barre
        ctx.fillStyle = colors[index];
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Bordure de la barre
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, barWidth, barHeight);
        
        // Valeur au-dessus de la barre
        ctx.fillStyle = '#333';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(value, x + barWidth / 2, y - 5);
        
        // Libellé sous l'axe X
        ctx.save();
        ctx.translate(x + barWidth / 2, height - margin.bottom + 10);
        ctx.rotate(-Math.PI / 4);
        ctx.textAlign = 'right';
        ctx.font = '11px Arial';
        ctx.fillText(labels[index], 0, 0);
        ctx.restore();
    });
    
    // Titre du graphique
    ctx.fillStyle = '#333';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Top ' + labels.length + ' des candidates', width / 2, 15);
    
    // Légende de l'axe Y
    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Nombre de votes', 0, 0);
    ctx.restore();
}

/* =============================================================================
   MISE À JOUR DE L'AFFICHAGE DES RÉSULTATS
   ============================================================================= */

/**
 * Mettre à jour l'affichage avec de nouvelles données
 * @param {Object} data - Données des résultats
 */
function updateResultsDisplay(data) {
    // Mettre à jour les statistiques
    if (data.stats) {
        const totalVotes = document.getElementById('total-votes');
        const totalCandidates = document.getElementById('total-candidates');
        const participationRate = document.getElementById('participation-rate');
        
        if (totalVotes) totalVotes.textContent = data.stats.total_votes;
        if (totalCandidates) totalCandidates.textContent = data.stats.total_candidates;
        if (participationRate) participationRate.textContent = data.stats.participation_rate + '%';
    }
    
    // Mettre à jour le tableau
    if (data.candidates) {
        const tbody = document.getElementById('ranking-tbody');
        if (tbody) {
            tbody.innerHTML = '';
            
            data.candidates.forEach((candidate, index) => {
                const row = createResultRow(candidate, index + 1);
                tbody.appendChild(row);
            });
        }
    }
    
    // Recréer le graphique
    initChart();
}

/**
 * Créer une ligne de résultat
 * @param {Object} candidate - Données de la candidate
 * @param {number} rank - Rang
 * @returns {HTMLTableRowElement} - Ligne du tableau
 */
function createResultRow(candidate, rank) {
    const row = document.createElement('tr');
    row.setAttribute('data-id', candidate.id);
    row.setAttribute('data-votes', candidate.votes);
    
    row.innerHTML = `
        <td class="rank-cell">${rank}</td>
        <td class="photo-cell">
            <img src="${candidate.photo_url}" alt="${candidate.name}" class="candidate-thumbnail">
        </td>
        <td class="number-cell">${candidate.number}</td>
        <td class="name-cell">${candidate.name}</td>
        <td class="city-cell">${candidate.city}</td>
        <td class="votes-cell">${candidate.votes}</td>
        <td class="percentage-cell">${candidate.percentage}%</td>
        <td class="graph-cell">
            <div class="vote-bar">
                <div class="vote-bar-fill" style="width: ${candidate.percentage}%"></div>
            </div>
        </td>
    `;
    
    return row;
}

// Animer les barres au chargement de la page
setTimeout(() => {
    animateProgressBars();
}, 500);