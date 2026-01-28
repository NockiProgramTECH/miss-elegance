import json
from django.shortcuts import redirect, render
from django.http import JsonResponse
from django.contrib import messages
from django.contrib.auth import login, logout, authenticate

from django.views.decorators.csrf import csrf_exempt

from .forms import UserRegisterForm
from .models import CustomUser

# Création de compte
def register_user(request):
    if request.method == 'POST':
        form = UserRegisterForm(request.POST)
        if form.is_valid():
            form.save()
            messages.success(request, 'Compte créé avec succès')
            return redirect('login')  # Rediriger vers la page de login après inscription
    else:
        form = UserRegisterForm()
    
    return render(request, "accounts/register.html", {'form': form})

# Connexion utilisateur

def login_user(request):
    if request.method == "POST":
        data = json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        
        print(email,password)
        user = authenticate(request, email=email, password=password)
        if user is not None:
            login(request, user)
            return JsonResponse({'success':'Connexion réussie','redirect_url':'/admin/'})
        else:
            return JsonResponse({'error': "Nom d'utilisateur ou mot de passe incorrect"})
    
    return render(request, "accounts/login.html")


def logout_user(request):
    logout(request)
    return redirect('/accounts/login/')
