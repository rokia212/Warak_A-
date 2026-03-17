from django.contrib import admin
from .models import Habit, HabitLog

@admin.register(Habit)
class HabitAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'frequency', 'current_streak', 'total_completions']
    list_filter = ['frequency', 'is_active']
    search_fields = ['name', 'user__email']

@admin.register(HabitLog)
class HabitLogAdmin(admin.ModelAdmin):
    list_display = ['habit', 'completed_date', 'completed']
    list_filter = ['completed']
