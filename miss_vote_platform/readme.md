# 🎭 Plateforme Miss Vote - Documentation Frontend

## 📋 Table des matières

1. [Introduction](#introduction)
2. [Structure du projet](#structure-du-projet)
3. [Technologies utilisées](#technologies-utilisées)
4. [Pages et fonctionnalités](#pages-et-fonctionnalités)
5. [Installation et intégration Django](#installation-et-intégration-django)
6. [Guide d'utilisation](#guide-dutilisation)
7. [Personnalisation](#personnalisation)

---

## 🎯 Introduction

Cette plateforme frontend complète est conçue pour un système de vote en ligne pour des candidates Miss. Elle est développée en **HTML5, CSS3 et JavaScript vanilla pur**, sans aucun framework, et est **100% compatible avec Django**.

### ✨ Caractéristiques principales

- ✅ Code propre, structuré et commenté
- ✅ Compatible Django templates (`{% extends %}`, `{% block %}`, `{{ }}`)
- ✅ Responsive (mobile, tablette, desktop)
- ✅ Aucune dépendance externe (pas de CDN)
- ✅ Animations et transitions fluides
- ✅ Interface moderne et intuitive
- ✅ Accessibilité web respectée

---

## 📁 Structure du projet

```
miss-vote-platform/
├── templates/
│   ├── base.html                 # Template de base Django
│   ├── index.html                # Page d'accueil
│   ├── candidates.html           # Liste des candidates
│   ├── vote.html                 # Page de vote
│   ├── results.html              # Résultats du vote
│   └── admin.html                # Panel d'administration
│
└── static/
    ├── css/
    │   ├── base.css              # Styles globaux et variables CSS
    │   ├── index.css             # Styles page d'accueil
    │   ├── candidates.css        # Styles page candidates
    │   ├── vote.css              # Styles page de vote
    │   ├── results.css           # Styles page résultats
    │   └── admin.css             # Styles panel admin
    │
    └── js/
        ├── main.js               # JavaScript principal (fonctions globales)
        ├── candidates.js         # JavaScript page candidates
        ├── vote.js               # JavaScript page de vote
        ├── results.js            # JavaScript page résultats
        └── admin.js              # JavaScript panel admin
```

---

## 🛠️ Technologies utilisées

### HTML5
- Sémantique moderne
- Attributs ARIA pour l'accessibilité
- Formulaires natifs

### CSS3
- Variables CSS (`:root`)
- Flexbox et Grid
- Animations et transitions
- Media queries (responsive)

### JavaScript Vanilla
- ES6+
- DOM manipulation
- Event handling
- Fetch API ready (pour Django)

---

## 📄 Pages et fonctionnalités

### 1. 🏠 Page d'accueil (`index.html`)

**Fonctionnalités :**
- Section hero avec appel à l'action
- Statistiques animées (nombre de candidates, votes, jours restants)
- Guide "Comment voter ?"
- Aperçu des candidates en vedette
- Section CTA finale

**Fichiers associés :**
- `templates/index.html`
- `static/css/index.css`
- `static/js/main.js`

---

### 2. 👸 Page Candidates (`candidates.html`)

**Fonctionnalités :**
- Barre de recherche en temps réel
- Filtres et tri (par numéro, nom, âge, votes)
- Vue grille / vue liste
- Modal avec détails de chaque candidate
- Lien direct vers le vote

**Fichiers associés :**
- `templates/candidates.html`
- `static/css/candidates.css`
- `static/js/candidates.js`

**Fonctions JavaScript principales :**
```javascript
performSearch()          // Recherche de candidates
sortCandidates(sortBy)   // Tri des candidates
showCandidateDetails(id) // Afficher modal détails
```

---

### 3. 🗳️ Page Vote (`vote.html`)

**Fonctionnalités :**
- Processus en 3 étapes :
  1. Sélection de la candidate
  2. Confirmation du choix
  3. Validation du vote
- Barre de progression visuelle
- Recherche de candidate
- Message de succès animé

**Fichiers associés :**
- `templates/vote.html`
- `static/css/vote.css`
- `static/js/vote.js`

**Fonctions JavaScript principales :**
```javascript
goToStep(stepNumber)     // Navigation entre étapes
submitVote()             // Soumission du vote
showConfirmation()       // Afficher confirmation
```

---

### 4. 📊 Page Résultats (`results.html`)

**Fonctionnalités :**
- Statistiques globales
- Podium Top 3 avec effets visuels
- Tableau de classement complet
- Tri dynamique des résultats
- Graphique des votes (Canvas)
- Bouton d'actualisation

**Fichiers associés :**
- `templates/results.html`
- `static/css/results.css`
- `static/js/results.js`

**Fonctions JavaScript principales :**
```javascript
sortResults(sortBy)      // Tri des résultats
refreshResults()         // Actualisation
initChart()              // Créer le graphique
```

---

### 5. ⚙️ Panel Admin (`admin.html`)

**Fonctionnalités :**
- Tableau de bord avec statistiques
- Gestion CRUD des candidates
- Recherche admin
- Modal d'ajout/modification
- Prévisualisation de photo
- Export des résultats
- Réinitialisation des votes

**Fichiers associés :**
- `templates/admin.html`
- `static/css/admin.css`
- `static/js/admin.js`

**Fonctions JavaScript principales :**
```javascript
openAddCandidateModal()  // Ouvrir modal ajout
editCandidate(id)        // Modifier candidate
deleteCandidate(id)      // Supprimer candidate
exportResults()          // Exporter résultats
```

---

## 🚀 Installation et intégration Django

### Étape 1 : Copier les fichiers

```bash
# Copier le dossier templates
cp -r miss-vote-platform/templates/ /votre_projet_django/

# Copier le dossier static
cp -r miss-vote-platform/static/ /votre_projet_django/
```

### Étape 2 : Configuration Django

Dans `settings.py` :

```python
import os

# Configuration des templates
TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [os.path.join(BASE_DIR, 'templates')],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

# Configuration des fichiers statiques
STATIC_URL = '/static/'
STATICFILES_DIRS = [
    os.path.join(BASE_DIR, 'static'),
]
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')
```

### Étape 3 : Créer les vues Django

Exemple dans `views.py` :

```python
from django.shortcuts import render
from .models import Candidate

def index(request):
    context = {
        'total_candidates': Candidate.objects.count(),
        'total_votes': Candidate.objects.aggregate(Sum('votes'))['votes__sum'],
        'days_remaining': 30,
        'featured_candidates': Candidate.objects.all()[:6]
    }
    return render(request, 'index.html', context)

def candidates(request):
    context = {
        'candidates': Candidate.objects.all()
    }
    return render(request, 'candidates.html', context)

def vote(request):
    context = {
        'candidates': Candidate.objects.filter(status='active')
    }
    return render(request, 'vote.html', context)

def results(request):
    candidates = Candidate.objects.order_by('-votes')
    total_votes = sum(c.votes for c in candidates)
    
    context = {
        'total_votes': total_votes,
        'total_candidates': candidates.count(),
        'participation_rate': 85,  # Calculer selon votre logique
        'top_3': candidates[:3],
        'all_candidates': candidates
    }
    return render(request, 'results.html', context)

def admin_panel(request):
    context = {
        'total_votes': Candidate.objects.aggregate(Sum('votes'))['votes__sum'],
        'total_candidates': Candidate.objects.count(),
        'votes_today': 0,  # Calculer selon votre logique
        'candidates': Candidate.objects.all()
    }
    return render(request, 'admin.html', context)
```

### Étape 4 : Configuration des URLs

Dans `urls.py` :

```python
from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('candidates/', views.candidates, name='candidates'),
    path('vote/', views.vote, name='vote'),
    path('results/', views.results, name='results'),
    path('admin/', views.admin_panel, name='admin'),
]
```

### Étape 5 : Modèle Django exemple

```python
from django.db import models

class Candidate(models.Model):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
    ]
    
    number = models.IntegerField(unique=True)
    name = models.CharField(max_length=200)
    age = models.IntegerField()
    city = models.CharField(max_length=100)
    profession = models.CharField(max_length=200, blank=True)
    bio = models.TextField(blank=True)
    photo = models.ImageField(upload_to='candidates/')
    votes = models.IntegerField(default=0)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    
    @property
    def photo_url(self):
        return self.photo.url if self.photo else '/static/images/default.jpg'
    
    @property
    def percentage(self):
        total_votes = Candidate.objects.aggregate(Sum('votes'))['votes__sum'] or 1
        return round((self.votes / total_votes) * 100, 2)
    
    class Meta:
        ordering = ['-votes']
    
    def __str__(self):
        return f"N°{self.number} - {self.name}"
```

---

## 📖 Guide d'utilisation

### Pour les utilisateurs

1. **Accueil** : Découvrir la plateforme et les statistiques
2. **Candidates** : Parcourir toutes les candidates, utiliser la recherche et les filtres
3. **Voter** : Suivre le processus en 3 étapes pour voter
4. **Résultats** : Consulter le classement en temps réel

### Pour les administrateurs

1. Se connecter avec un compte staff
2. Accéder au panel admin via le menu
3. Gérer les candidates (CRUD complet)
4. Exporter les résultats
5. Réinitialiser les votes si nécessaire

---

## 🎨 Personnalisation

### Modifier les couleurs

Dans `static/css/base.css`, modifier les variables CSS :

```css
:root {
    --primary-color: #d4006e;      /* Couleur principale */
    --primary-dark: #a8005a;       /* Variante foncée */
    --primary-light: #ff4d9f;      /* Variante claire */
    --secondary-color: #ffd700;    /* Couleur secondaire */
    /* ... */
}
```

### Modifier les espacements

```css
:root {
    --spacing-xs: 0.25rem;
    --spacing-sm: 0.5rem;
    --spacing-md: 1rem;
    --spacing-lg: 1.5rem;
    --spacing-xl: 2rem;
    --spacing-xxl: 3rem;
}
```

### Modifier les animations

Dans les fichiers CSS respectifs, ajuster :

```css
--transition: all 0.3s ease;
--transition-fast: all 0.15s ease;
```

---

## 🔧 Fonctions JavaScript utiles

### Dans `main.js` (disponibles globalement)

```javascript
formatNumber(num)                    // Formatter les nombres
scrollToElement(selector, offset)    // Scroll vers élément
showNotification(msg, type, duration) // Afficher notification
validateEmail(email)                 // Valider un email
debounce(func, wait)                 // Debounce une fonction
getCookie(name)                      // Obtenir un cookie
getAjaxHeaders()                     // Headers AJAX pour Django
```

### Intégration AJAX avec Django

Exemple de soumission de vote :

```javascript
function submitVote() {
    fetch('/api/vote/', {
        method: 'POST',
        headers: getAjaxHeaders(),
        body: JSON.stringify({
            candidate_id: selectedCandidateId
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            showVoteSuccess();
        } else {
            showVoteError(data.message);
        }
    })
    .catch(error => {
        showVoteError('Une erreur est survenue');
    });
}
```

---

## 📱 Responsive Design

Le site est entièrement responsive avec 3 breakpoints :

- **Desktop** : > 768px
- **Tablette** : 480px - 768px
- **Mobile** : < 480px

Tous les composants s'adaptent automatiquement à la taille de l'écran.

---

## ♿ Accessibilité

- Attributs ARIA sur les boutons et formulaires
- Labels appropriés pour les champs de formulaire
- Navigation au clavier supportée
- Contrastes de couleurs respectés

---

## 🔒 Sécurité

- Protection CSRF intégrée pour Django
- Validation côté client ET serveur nécessaire
- Aucune injection de code possible
- Sanitization des entrées utilisateur

---

## 📝 Notes importantes

1. **Images** : Ajouter des images de candidates dans le dossier `static/images/candidates/`
2. **Logo** : Remplacer le texte "Miss Vote" par un vrai logo si souhaité
3. **AJAX** : Les fonctions AJAX sont préparées mais commentées - à décommenter et adapter
4. **Base de données** : Créer les modèles Django et migrer la base de données
5. **Médias** : Configurer `MEDIA_URL` et `MEDIA_ROOT` dans Django pour les uploads

---

## 🎯 Prochaines étapes

1. Créer les modèles Django
2. Configurer les API endpoints
3. Implémenter la logique de vote backend
4. Ajouter l'authentification utilisateur
5. Tester sur différents navigateurs
6. Déployer en production

---

## 📞 Support

Pour toute question ou problème :
- Consulter la documentation Django officielle
- Vérifier les commentaires dans le code
- Tester dans la console du navigateur pour déboguer

---

## ✅ Checklist de déploiement

- [ ] Variables CSS personnalisées configurées
- [ ] Images de candidates ajoutées
- [ ] Modèles Django créés et migrés
- [ ] Vues Django implémentées
- [ ] URLs configurées
- [ ] Fichiers statiques collectés (`python manage.py collectstatic`)
- [ ] Tests effectués sur mobile et desktop
- [ ] HTTPS configuré en production
- [ ] Sauvegardes automatiques configurées

---

**Développé avec ❤️ pour les concours Miss**

Version : 1.0.0  
Dernière mise à jour : Janvier 2026