from django.http import JsonResponse
from django.shortcuts import render,get_object_or_404,redirect
from .models import Candidate
from django.db.models import Sum
from django.contrib.auth.decorators import login_required
from django.views.decorators.csrf import csrf_exempt

import json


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
        'participation_rate': 100,  # Calculer selon votre logique
        'top_3': candidates[:3],
        'all_candidates': candidates
    }
    return render(request, 'results.html', context)
@login_required
def admin_panel(request):
    context = {
        'total_votes': Candidate.objects.aggregate(Sum('votes'))['votes__sum'] or 0,
        'total_candidates': Candidate.objects.count(),
        'votes_today': 0,  # Calculer selon votre logique
        'candidates': Candidate.objects.all()
    }
    return render(request, 'admin.html', context)


# API Endpoints pour Admin
@csrf_exempt
def api_candidates_list(request):
    """Récupère la liste de toutes les candidates avec leurs stats"""
    if request.method == 'GET':
        # On récupère tous les candidats
        candidates = Candidate.objects.all()
        total_votes = Candidate.objects.aggregate(Sum('votes'))['votes__sum'] or 1

        candidates_list = []
        for candidate in candidates:
            candidates_list.append({
                'id': candidate.id,
                'number': candidate.number,
                'name': candidate.name,
                'age': candidate.age,
                'city': candidate.city,
                'profession': candidate.profession,
                'bio': candidate.bio,
                'votes': candidate.votes,
                'status': candidate.status,
                'created_at': candidate.created_at,
                # Construction correcte de l'URL de l'image
                'photo': request.build_absolute_uri(candidate.photo.url) if candidate.photo else '/static/images/default.jpg',
                # Pourcentage de votes
                'percentage': round((candidate.votes / total_votes) * 100, 2)
            })

        return JsonResponse({
            'success': True,
            'candidates': candidates_list,
            'total_votes': total_votes,
            'total_candidates': len(candidates_list)
        })

    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def api_candidate_detail(request, candidate_id):
    """Récupère les détails d'une candidate"""
    if request.method == 'GET':
        candidate = get_object_or_404(Candidate, id=candidate_id)
        return JsonResponse({
            'success': True,
            'candidate': {
                'id': candidate.id,
                'number': candidate.number,
                'name': candidate.name,
                'age': candidate.age,
                'city': candidate.city,
                'profession': candidate.profession,
                'bio': candidate.bio,
                'photo': request.build_absolute_uri(candidate.photo.url) if candidate.photo else '/static/images/default.jpg',
                'votes': candidate.votes,
                'status': candidate.status,
                'created_at': candidate.created_at.isoformat()
            }
        })
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def api_candidate_create(request):
    """Crée une nouvelle candidate"""
    if request.method == 'POST':
        try:
            data = request.POST
            photo = request.FILES.get('photo')
            
            # Vérifier que le numéro n'existe pas déjà
            if Candidate.objects.filter(number=data['number']).exists():
                return JsonResponse({'error': 'Ce numéro existe déjà'}, status=400)
            
            candidate = Candidate.objects.create(
                number=int(data['number']),
                name=data['name'],
                age=int(data['age']),
                city=data['city'],
                profession=data.get('profession', ''),
                bio=data.get('bio', ''),
                photo=photo,
                status=data.get('status', 'active')
            )
            
            return JsonResponse({
                'success': True,
                'message': 'Candidate créée avec succès',
                'candidate': {
                    'id': candidate.id,
                    'number': candidate.number,
                    'name': candidate.name,
                    'photo': request.build_absolute_uri(candidate.photo.url) if candidate.photo else '/static/images/default.jpg'
                }
            })
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def api_candidate_update(request, candidate_id):
    """Met à jour une candidate"""
    if request.method == 'PUT' or request.method == 'POST':
        try:
            candidate = get_object_or_404(Candidate, id=candidate_id)
            
            # Traiter les données selon le type de contenu
            if request.method == 'PUT':
                data = json.loads(request.body)
            else:
                data = request.POST
            
            # Mettre à jour les champs
            if 'name' in data:
                candidate.name = data['name']
            if 'age' in data:
                candidate.age = int(data['age'])
            if 'city' in data:
                candidate.city = data['city']
            if 'profession' in data:
                candidate.profession = data['profession']
            if 'bio' in data:
                candidate.bio = data['bio']
            if 'status' in data:
                candidate.status = data['status']
            if request.FILES.get('photo'):
                candidate.photo = request.FILES['photo']
            
            candidate.save()
            
            return JsonResponse({
                'success': True,
                'message': 'Candidate mise à jour avec succès',
                'candidate': {
                    'id': candidate.id,
                    'number': candidate.number,
                    'name': candidate.name,
                    'votes': candidate.votes,
                    'status': candidate.status
                }
            })
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def api_candidate_delete(request, candidate_id):
    """Supprime une candidate"""
    if request.method == 'DELETE' or request.method == 'POST':
        try:
            candidate = get_object_or_404(Candidate, id=candidate_id)
            candidate_name = candidate.name
            candidate.delete()
            
            return JsonResponse({
                'success': True,
                'message': f'Candidate {candidate_name} supprimée avec succès'
            })
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=400)
    return JsonResponse({'error': 'Method not allowed'}, status=405)


@csrf_exempt
def api_stats(request):
    """Récupère les statistiques globales"""
    if request.method == 'GET':
        total_candidates = Candidate.objects.count()
        total_votes = Candidate.objects.aggregate(Sum('votes'))['votes__sum'] or 0
        active_candidates = Candidate.objects.filter(status='active').count()
        
        return JsonResponse({
            'success': True,
            'stats': {
                'total_candidates': total_candidates,
                'total_votes': total_votes,
                'active_candidates': active_candidates,
                'inactive_candidates': total_candidates - active_candidates,
                'participation_rate': 100 if total_votes > 0 else 0
            }
        })
    return JsonResponse({'error': 'Method not allowed'}, status=405)


def vote_api(request):
    if request.method =="POST":
        data =json.loads(request.body)
        candidat= get_object_or_404(Candidate,id =data['candidate_id'])

        print(candidat.name)
        print(candidat.votes)
        candidat.votes +=1
    
        print(candidat.votes)
        candidat.save()
    return JsonResponse({'success': 'Vote effectue', 'id': candidat.id})


@csrf_exempt
def add_Candidat(request):
    if request.method =='POST':
        try:
            data =request.POST
            photo =request.FILES.get('photo')
            candidates =Candidate.objects.create(
               number =data['number'],
                name =data['name'],
                age =data['age'],
                city =data['city'],
                profession =data.get('profession',''),
                bio =data.get('bio',''),
                photo =photo    
           )
            candidates.save()

            return JsonResponse({'suucess':'Candidat crée avec succes','id':candidates.id})
        
        
        except Exception as e:
           return JsonResponse({'error':str(e)})
       
    
    return JsonResponse({"success":"Candidat crée avec suuces"})

