from django import forms
from django.contrib.auth.forms import UserCreationForm
from .models import CustomUser

# Classe CSS pour Tailwind
TAILWIND_INPUT_CLASS = (
    "w-full px-4 py-3 border border-gray-300 rounded-lg "
    "focus:outline-none focus:ring-2 focus:ring-indigo-500 "
    "focus:border-indigo-500"
)

class UserRegisterForm(UserCreationForm):
    email = forms.CharField(
        widget=forms.EmailInput(attrs={
            'class': TAILWIND_INPUT_CLASS,
            'placeholder': 'Nom d’utilisateur'
        })
    )

    password1 = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'class': TAILWIND_INPUT_CLASS,
            'placeholder': 'Mot de passe'
        })
    )

    password2 = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'class': TAILWIND_INPUT_CLASS,
            'placeholder': 'Confirmer le mot de passe'
        })
    )

    class Meta:
        model = CustomUser
        fields = [
            'email',
            'password1',
            'password2',
        ]
