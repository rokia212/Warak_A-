from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Badge, UserBadge

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'username', 'first_name', 'last_name', 'password', 'password2']

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password': 'Passwords do not match.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        return User.objects.create_user(**validated_data)


class UserProfileSerializer(serializers.ModelSerializer):
    level_title = serializers.ReadOnlyField()
    xp_for_next_level = serializers.ReadOnlyField()
    xp_progress = serializers.ReadOnlyField()
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            'id', 'email', 'username', 'first_name', 'last_name', 'full_name',
            'avatar', 'bio', 'timezone', 'university', 'major',
            'xp', 'level', 'level_title', 'xp_for_next_level', 'xp_progress',
            'tokens', 'streak', 'longest_streak', 'total_study_minutes',
            'tasks_completed', 'badges_earned',
            'notif_daily_reminder', 'notif_task_reminder', 'notif_habit_reminder',
            'notif_streak_alert', 'notif_weekly_report', 'notif_community',
            'date_joined',
        ]
        read_only_fields = ['id', 'xp', 'level', 'tokens', 'streak', 'date_joined']


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = '__all__'


class UserBadgeSerializer(serializers.ModelSerializer):
    badge = BadgeSerializer(read_only=True)

    class Meta:
        model = UserBadge
        fields = ['id', 'badge', 'earned_at']


class LeaderboardUserSerializer(serializers.ModelSerializer):
    level_title = serializers.ReadOnlyField()
    full_name = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = ['id', 'username', 'full_name', 'avatar', 'xp', 'level',
                  'level_title', 'streak', 'tasks_completed']
