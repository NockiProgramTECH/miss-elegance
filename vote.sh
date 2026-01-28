#!/bin/bash

# Nom du projet et de l'application
PROJECT_NAME="miss_vote_platform"
APP_NAME="voting"

echo "🚀 Démarrage de la création du projet : $PROJECT_NAME"

# 1. Création du dossier racine
mkdir $PROJECT_NAME
cd $PROJECT_NAME

# 2. Création de l'environnement virtuel et installation de Django
echo "📦 Configuration de l'environnement Python..."
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install django requests django-environ  # 'django-environ' est utile pour les clés API de paiement

# 3. Création du projet Django
echo "🛠️ Création du projet et de l'application Django..."
django-admin startproject core .
python manage.py startapp $APP_NAME

# 4. Création de l'arborescence des dossiers (Templates et Static)
echo "📁 Création des dossiers statiques et templates..."
mkdir -p templates
mkdir -p static/css
mkdir -p static/js
mkdir -p media  # Pour les photos des candidates

# 5. Création des fichiers HTML (Templates)
touch templates/base.html templates/index.html templates/candidates.html \
      templates/vote.html templates/results.html templates/admin_panel.html

# 6. Création des fichiers CSS
touch static/css/base.css static/css/index.css static/css/candidates.css \
      static/css/vote.css static/css/results.css static/css/admin.css

# 7. Création des fichiers JS
touch static/js/main.js static/js/candidates.js static/js/vote.js \
      static/js/results.js static/js/admin.js

# 8. Un petit message de base dans base.html pour tester
cat <<EOF > templates/base.html
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>{% block title %}Miss Université{% endblock %}</title>
    <link rel="stylesheet" href="{% static 'css/base.css' %}">
    {% block extra_css %}{% endblock %}
</head>
<body>
    <nav>
        <a href="/">Accueil</a>
        <a href="/candidates/">Candidates</a>
    </nav>
    
    <main>
        {% block content %}{% endblock %}
    </main>

    <script src="{% static 'js/main.js' %}"></script>
    {% block extra_js %}{% endblock %}
</body>
</html>
EOF

echo "✅ Structure créée avec succès !"
echo "--------------------------------------------------"
echo "Prochaine étape :"
echo "1. cd $PROJECT_NAME"
echo "2. source venv/bin/activate"
echo "3. Ajoute '$APP_NAME' dans INSTALLED_APPS de core/settings.py"
echo "4. Configure TEMPLATES['DIRS'] avec [BASE_DIR / 'templates']"
echo "--------------------------------------------------"
