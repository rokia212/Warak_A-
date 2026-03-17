from django.db import models
from django.conf import settings


class StudySession(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='study_sessions')
    subject = models.CharField(max_length=100, blank=True)
    duration_minutes = models.IntegerField()
    session_type = models.CharField(max_length=20, default='pomodoro',
        choices=[('pomodoro', 'Pomodoro'), ('free', 'Free Study'), ('group', 'Group Study')])
    xp_earned = models.IntegerField(default=0)
    notes = models.TextField(blank=True)
    started_at = models.DateTimeField()
    ended_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-started_at']

    def __str__(self):
        return f'{self.user.username} - {self.duration_minutes}min - {self.started_at.date()}'


class SubjectScore(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='subject_scores')
    subject = models.CharField(max_length=100)
    score = models.FloatField()
    max_score = models.FloatField(default=100)
    assessment_date = models.DateField()
    assessment_type = models.CharField(max_length=50, default='quiz',
        choices=[('quiz', 'Quiz'), ('exam', 'Exam'), ('assignment', 'Assignment'), ('project', 'Project')])
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-assessment_date']

    @property
    def percentage(self):
        return round(self.score / self.max_score * 100, 1) if self.max_score else 0
