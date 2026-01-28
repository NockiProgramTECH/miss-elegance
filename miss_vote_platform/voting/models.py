
from django.db import models
from django.db.models import Sum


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
    

