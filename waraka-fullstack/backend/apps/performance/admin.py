from django.contrib import admin
from .models import StudySession, SubjectScore

@admin.register(StudySession)
class StudySessionAdmin(admin.ModelAdmin):
    list_display = ['user', 'subject', 'duration_minutes', 'session_type', 'started_at']
    list_filter = ['session_type']

@admin.register(SubjectScore)
class SubjectScoreAdmin(admin.ModelAdmin):
    list_display = ['user', 'subject', 'score', 'assessment_type', 'assessment_date']
