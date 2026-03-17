from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.utils import timezone


class UserManager(BaseUserManager):
    def create_user(self, email, username, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, username=username, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, username, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, username, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    LEVEL_TITLES = [
        (1, 'Seedling'), (2, 'Explorer'), (3, 'Scholar'), (4, 'Achiever'),
        (5, 'Champion'), (6, 'Warrior'), (7, 'Legend'), (8, 'Titan'), (9, 'Grandmaster'), (10, 'Immortal'),
    ]

    email = models.EmailField(unique=True)
    username = models.CharField(max_length=50, unique=True)
    first_name = models.CharField(max_length=50, blank=True)
    last_name = models.CharField(max_length=50, blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    bio = models.TextField(blank=True)
    timezone = models.CharField(max_length=50, default='UTC')
    university = models.CharField(max_length=100, blank=True)
    major = models.CharField(max_length=100, blank=True)

    # Gamification
    xp = models.IntegerField(default=0)
    level = models.IntegerField(default=1)
    tokens = models.IntegerField(default=0)
    streak = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    last_active = models.DateField(null=True, blank=True)
    total_study_minutes = models.IntegerField(default=0)
    tasks_completed = models.IntegerField(default=0)
    badges_earned = models.IntegerField(default=0)

    # Notification prefs
    notif_daily_reminder = models.BooleanField(default=True)
    notif_task_reminder = models.BooleanField(default=True)
    notif_habit_reminder = models.BooleanField(default=True)
    notif_streak_alert = models.BooleanField(default=True)
    notif_weekly_report = models.BooleanField(default=False)
    notif_community = models.BooleanField(default=True)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    date_joined = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        return f'{self.first_name} {self.last_name}'.strip() or self.username

    @property
    def level_title(self):
        for lvl, title in sorted(self.LEVEL_TITLES, reverse=True):
            if self.level >= lvl:
                return title
        return 'Seedling'

    @property
    def xp_for_next_level(self):
        return self.level * 1000

    @property
    def xp_progress(self):
        base = (self.level - 1) * 1000
        needed = self.level * 1000
        return round((self.xp - base) / (needed - base) * 100, 1) if needed > base else 100

    def add_xp(self, amount):
        self.xp += amount
        self.tokens += amount // 10
        new_level = (self.xp // 1000) + 1
        if new_level > self.level:
            self.level = new_level
        self.save()

    def update_streak(self):
        from datetime import date
        today = date.today()
        if self.last_active:
            delta = (today - self.last_active).days
            if delta == 1:
                self.streak += 1
            elif delta > 1:
                self.streak = 1
        else:
            self.streak = 1
        if self.streak > self.longest_streak:
            self.longest_streak = self.streak
        self.last_active = today
        self.save()


class Badge(models.Model):
    CATEGORIES = [('study', 'Study'), ('habit', 'Habit'), ('social', 'Social'), ('streak', 'Streak'), ('special', 'Special')]
    name = models.CharField(max_length=100)
    description = models.TextField()
    icon = models.CharField(max_length=10)
    category = models.CharField(max_length=20, choices=CATEGORIES)
    xp_reward = models.IntegerField(default=50)
    requirement = models.IntegerField(default=1)

    def __str__(self):
        return self.name


class UserBadge(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='user_badges')
    badge = models.ForeignKey(Badge, on_delete=models.CASCADE)
    earned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'badge')
