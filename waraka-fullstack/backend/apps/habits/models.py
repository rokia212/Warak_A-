from django.db import models
from django.conf import settings
from django.utils import timezone
from datetime import date, timedelta


class Habit(models.Model):
    FREQUENCY_CHOICES = [
        ('daily', 'Daily'),
        ('weekdays', 'Weekdays Only'),
        ('weekends', 'Weekends Only'),
        ('custom', 'Custom Days'),
    ]
    COLOR_CHOICES = [
        ('#6c63ff', 'Purple'), ('#00d4aa', 'Teal'), ('#f59e0b', 'Amber'),
        ('#ef4444', 'Red'), ('#3b82f6', 'Blue'), ('#ec4899', 'Pink'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='habits')
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=10, default='✦')
    color = models.CharField(max_length=7, choices=COLOR_CHOICES, default='#6c63ff')
    category = models.CharField(max_length=50, default='Study')
    frequency = models.CharField(max_length=20, choices=FREQUENCY_CHOICES, default='daily')
    custom_days = models.JSONField(default=list, blank=True)  # [0,1,2,3,4] = Mon-Fri
    goal_minutes = models.IntegerField(default=30)
    xp_reward = models.IntegerField(default=30)
    current_streak = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    total_completions = models.IntegerField(default=0)
    last_completed = models.DateField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    order = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['order', 'created_at']

    def __str__(self):
        return f'{self.name} ({self.user.username})'

    @property
    def is_completed_today(self):
        return self.last_completed == date.today()

    @property
    def completion_rate_7d(self):
        week_ago = date.today() - timedelta(days=7)
        completions = self.logs.filter(completed_date__gte=week_ago, completed=True).count()
        return round(completions / 7 * 100)

    def get_week_data(self):
        """Returns last 7 days completion status"""
        today = date.today()
        result = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            completed = self.logs.filter(completed_date=day, completed=True).exists()
            result.append({'date': str(day), 'completed': completed, 'day': day.strftime('%a')})
        return result

    def complete_today(self):
        today = date.today()
        if self.is_completed_today:
            return False
        log, created = HabitLog.objects.get_or_create(habit=self, completed_date=today)
        if not log.completed:
            log.completed = True
            log.completed_at = timezone.now()
            log.save()
            self.total_completions += 1
            yesterday = today - timedelta(days=1)
            if self.last_completed == yesterday:
                self.current_streak += 1
            elif self.last_completed != today:
                self.current_streak = 1
            if self.current_streak > self.longest_streak:
                self.longest_streak = self.current_streak
            self.last_completed = today
            self.save()
            self.user.add_xp(self.xp_reward)
            return True
        return False

    def unmark_today(self):
        today = date.today()
        try:
            log = HabitLog.objects.get(habit=self, completed_date=today, completed=True)
            log.completed = False
            log.save()
            self.total_completions = max(0, self.total_completions - 1)
            self.current_streak = max(0, self.current_streak - 1)
            self.last_completed = None
            self.save()
            return True
        except HabitLog.DoesNotExist:
            return False


class HabitLog(models.Model):
    habit = models.ForeignKey(Habit, on_delete=models.CASCADE, related_name='logs')
    completed_date = models.DateField()
    completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True)
    duration_minutes = models.IntegerField(null=True, blank=True)

    class Meta:
        unique_together = ('habit', 'completed_date')
        ordering = ['-completed_date']

    def __str__(self):
        return f'{self.habit.name} - {self.completed_date}'
