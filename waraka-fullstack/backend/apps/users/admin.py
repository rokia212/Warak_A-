from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Badge, UserBadge


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'username', 'level', 'xp', 'streak', 'is_staff']
    list_filter = ['is_staff', 'is_active', 'level']
    search_fields = ['email', 'username']
    ordering = ['-xp']
    fieldsets = (
        (None, {'fields': ('email', 'username', 'password')}),
        ('Personal', {'fields': ('first_name', 'last_name', 'avatar', 'bio', 'university', 'major', 'timezone')}),
        ('Gamification', {'fields': ('xp', 'level', 'tokens', 'streak', 'longest_streak', 'total_study_minutes', 'tasks_completed', 'badges_earned')}),
        ('Notifications', {'fields': ('notif_daily_reminder', 'notif_task_reminder', 'notif_habit_reminder', 'notif_streak_alert', 'notif_weekly_report', 'notif_community')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
    )
    add_fieldsets = (
        (None, {'classes': ('wide',), 'fields': ('email', 'username', 'password1', 'password2')}),
    )


@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'xp_reward', 'requirement']


@admin.register(UserBadge)
class UserBadgeAdmin(admin.ModelAdmin):
    list_display = ['user', 'badge', 'earned_at']
