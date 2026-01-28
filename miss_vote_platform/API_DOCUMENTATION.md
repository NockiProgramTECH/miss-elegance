# Documentation des API Django - Miss Vote Platform

## Configuration Base
- **Base URL**: `/voting/api/`
- **Format**: JSON
- **Authentication**: CSRF Token requis pour POST/PUT/DELETE

## Endpoints

### 1. Récupérer toutes les candidates
**GET** `/voting/api/candidates/`

Response:
```json
{
  "success": true,
  "candidates": [
    {
      "id": 1,
      "number": 1,
      "name": "Sophie Martin",
      "age": 24,
      "city": "Paris",
      "profession": "Étudiante en droit",
      "bio": "...",
      "photo": "url_photo",
      "votes": 1245,
      "percentage": 25.5,
      "status": "active",
      "created_at": "2024-01-15T10:30:00Z"
    }
  ],
  "total_votes": 4876,
  "total_candidates": 12
}
```

### 2. Récupérer les détails d'une candidate
**GET** `/voting/api/candidates/<id>/`

Response:
```json
{
  "success": true,
  "candidate": {
    "id": 1,
    "number": 1,
    "name": "Sophie Martin",
    "age": 24,
    "city": "Paris",
    "profession": "Étudiante en droit",
    "bio": "...",
    "photo": "url_photo",
    "votes": 1245,
    "status": "active",
    "created_at": "2024-01-15T10:30:00Z"
  }
}
```

### 3. Créer une nouvelle candidate
**POST** `/voting/api/candidates/create/`

Request (FormData):
```
number: 13
name: "Nouvelle Candidate"
age: 25
city: "Lyon"
profession: "Avocate"
bio: "Description..."
photo: <file>
status: "active"
```

Response:
```json
{
  "success": true,
  "message": "Candidate créée avec succès",
  "candidate": {
    "id": 13,
    "number": 13,
    "name": "Nouvelle Candidate",
    "photo": "url_photo"
  }
}
```

### 4. Mettre à jour une candidate
**POST/PUT** `/voting/api/candidates/<id>/update/`

Request (FormData ou JSON):
```
name: "Nom modifié"
age: 26
city: "Marseille"
profession: "Docteur"
bio: "Nouvelle bio"
photo: <file> (optionnel)
status: "active"
```

Response:
```json
{
  "success": true,
  "message": "Candidate mise à jour avec succès",
  "candidate": {
    "id": 1,
    "number": 1,
    "name": "Nom modifié",
    "votes": 1245,
    "status": "active"
  }
}
```

### 5. Supprimer une candidate
**DELETE/POST** `/voting/api/candidates/<id>/delete/`

Response:
```json
{
  "success": true,
  "message": "Candidate Sophie Martin supprimée avec succès"
}
```

### 6. Récupérer les statistiques globales
**GET** `/voting/api/stats/`

Response:
```json
{
  "success": true,
  "stats": {
    "total_candidates": 12,
    "total_votes": 4876,
    "active_candidates": 10,
    "inactive_candidates": 2,
    "participation_rate": 100
  }
}
```

## JavaScript Integration

### Configuration
```javascript
const API_BASE_URL = '/voting/api/';
```

### Charger les candidates
```javascript
fetch(API_BASE_URL + 'candidates/')
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            const candidates = data.candidates;
            // Traiter les données
        }
    });
```

### Créer une candidate
```javascript
const form = document.getElementById('candidate-form');
const formData = new FormData(form);

fetch(API_BASE_URL + 'candidates/create/', {
    method: 'POST',
    body: formData
})
.then(response => response.json())
.then(data => console.log(data));
```

### Supprimer une candidate
```javascript
fetch(API_BASE_URL + `candidates/${candidateId}/delete/`, {
    method: 'DELETE'
})
.then(response => response.json())
.then(data => console.log(data));
```

## Codes d'erreur

- **200**: Succès
- **400**: Erreur de requête (données invalides)
- **404**: Ressource non trouvée
- **405**: Méthode non autorisée

## Exemples cURL

### Récupérer les candidates
```bash
curl -X GET http://localhost:8000/voting/api/candidates/
```

### Créer une candidate
```bash
curl -X POST http://localhost:8000/voting/api/candidates/create/ \
  -F "number=13" \
  -F "name=Nouvelle Candidate" \
  -F "age=25" \
  -F "city=Lyon" \
  -F "profession=Avocate" \
  -F "bio=Description..." \
  -F "photo=@photo.jpg"
```

### Supprimer une candidate
```bash
curl -X DELETE http://localhost:8000/voting/api/candidates/1/delete/
```
