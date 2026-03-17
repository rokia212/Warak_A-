from rest_framework import serializers
from .models import Habit, HabitLog


class HabitLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = HabitLog
        fields = ['id', 'completed_date', 'completed', 'completed_at', 'notes', 'duration_minutes']


class HabitSerializer(serializers.ModelSerializer):
    is_completed_today = serializers.ReadOnlyField()
    completion_rate_7d = serializers.ReadOnlyField()
    week_data = serializers.SerializerMethodField()

    class Meta:
        model = Habit
        fields = [
            'id', 'name', 'description', 'icon', 'color', 'category',
            'frequency', 'custom_days', 'goal_minutes', 'xp_reward',
            'current_streak', 'longest_streak', 'total_completions',
            'last_completed', 'is_active', 'order', 'is_completed_today',
            'completion_rate_7d', 'week_data', 'created_at',
        ]
        read_only_fields = ['current_streak', 'longest_streak', 'total_completions', 'last_completed', 'created_at']

    def get_week_data(self, obj):
        return obj.get_week_data()

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
