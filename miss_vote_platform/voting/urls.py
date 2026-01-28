
from django.urls import path
from . import views

app_name ="voting"

urlpatterns = [
    path('', views.index, name='index'),
    path('candidates/', views.candidates, name='candidates'),
    path('vote/', views.vote, name='vote'),
    path('results/', views.results, name='results'),
    path('admin/', views.admin_panel, name='admin'),
    
    # API Endpoints
    path("api/vote/", views.vote_api, name="api-vote"),
    path("add-candidate/", views.add_Candidat, name="add"),
    
    # Admin API
    path("api/candidates/", views.api_candidates_list, name="api-candidates-list"),
    path("api/candidates/<int:candidate_id>/", views.api_candidate_detail, name="api-candidate-detail"),
    path("api/candidates/create/", views.api_candidate_create, name="api-candidate-create"),
    path("api/candidates/<int:candidate_id>/update/", views.api_candidate_update, name="api-candidate-update"),
    path("api/candidates/<int:candidate_id>/delete/", views.api_candidate_delete, name="api-candidate-delete"),
    path("api/stats/", views.api_stats, name="api-stats"),
]