from django.contrib import admin

# Register your models here.

from .models import Candidate


class CandidateAdmin(admin.ModelAdmin):
    list_display = ('name','number','city','age','profession','votes','status')
    list_editable =('number','city','age','profession','status')
    search_fields =('name',)
    list_per_page =7

admin.site.register(Candidate, CandidateAdmin)
