from django.db import models
from django.conf import settings
from django.utils import timezone


class Challenge(models.Model):
    TYPES = [('tasks', 'Complete Tasks'), ('habits', 'Habit Streak'), ('study', 'Study Hours'), ('xp', 'Earn XP')]
    name = models.CharField(max_length=100)
    description = models.TextField()
    icon = models.CharField(max_length=10, default='🏆')
    challenge_type = models.CharField(max_length=20, choices=TYPES)
    target = models.IntegerField()
    xp_reward = models.IntegerField(default=200)
    token_reward = models.IntegerField(default=50)
    start_date = models.DateField()
    end_date = models.DateField()
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['-start_date']

    def __str__(self):
        return self.name

    @property
    def is_ongoing(self):
        today = timezone.now().date()
        return self.start_date <= today <= self.end_date


class UserChallenge(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='user_challenges')
    challenge = models.ForeignKey(Challenge, on_delete=models.CASCADE, related_name='participants')
    progress = models.IntegerField(default=0)
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'challenge')

    @property
    def progress_pct(self):
        return round(self.progress / self.challenge.target * 100) if self.challenge.target else 0
