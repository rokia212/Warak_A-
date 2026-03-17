from rest_framework import serializers, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Sum, Count, Avg
from datetime import date, timedelta
from .models import StudySession, SubjectScore


class StudySessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudySession
        fields = '__all__'
        read_only_fields = ['user', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        duration = validated_data.get('duration_minutes', 0)
        validated_data['xp_earned'] = duration * 2
        session = super().create(validated_data)
        session.user.total_study_minutes += duration
        session.user.add_xp(duration * 2)
        return session


class SubjectScoreSerializer(serializers.ModelSerializer):
    percentage = serializers.ReadOnlyField()

    class Meta:
        model = SubjectScore
        fields = '__all__'
        read_only_fields = ['user', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class StudySessionListCreateView(generics.ListCreateAPIView):
    serializer_class = StudySessionSerializer

    def get_queryset(self):
        qs = StudySession.objects.filter(user=self.request.user)
        days = self.request.query_params.get('days', 30)
        cutoff = date.today() - timedelta(days=int(days))
        return qs.filter(started_at__date__gte=cutoff)


class SubjectScoreListCreateView(generics.ListCreateAPIView):
    serializer_class = SubjectScoreSerializer

    def get_queryset(self):
        return SubjectScore.objects.filter(user=self.request.user)


class AnalyticsSummaryView(APIView):
    def get(self, request):
        user = request.user
        today = date.today()
        week_ago = today - timedelta(days=7)
        month_ago = today - timedelta(days=30)

        # Study time this week
        week_sessions = StudySession.objects.filter(user=user, started_at__date__gte=week_ago)
        week_minutes = week_sessions.aggregate(total=Sum('duration_minutes'))['total'] or 0

        # Daily breakdown for last 7 days
        daily_data = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            mins = StudySession.objects.filter(
                user=user, started_at__date=day
            ).aggregate(total=Sum('duration_minutes'))['total'] or 0
            daily_data.append({
                'date': str(day),
                'day': day.strftime('%a'),
                'minutes': mins,
                'hours': round(mins / 60, 1),
            })

        # Subject scores
        subjects = SubjectScore.objects.filter(user=user)
        subject_avg = {}
        for s in subjects:
            if s.subject not in subject_avg:
                subject_avg[s.subject] = []
            subject_avg[s.subject].append(s.percentage)
        subject_data = [
            {'subject': k, 'average': round(sum(v) / len(v), 1)}
            for k, v in subject_avg.items()
        ]

        # XP trend (last 7 days tasks completed)
        from apps.tasks.models import Task
        xp_daily = []
        for i in range(6, -1, -1):
            day = today - timedelta(days=i)
            xp = Task.objects.filter(
                user=user, status='completed', completed_at__date=day
            ).aggregate(total=Sum('xp_reward'))['total'] or 0
            xp_daily.append({'date': str(day), 'day': day.strftime('%a'), 'xp': xp})

        return Response({
            'week_study_hours': round(week_minutes / 60, 1),
            'total_study_hours': round(user.total_study_minutes / 60, 1),
            'daily_study': daily_data,
            'subject_scores': subject_data,
            'xp_trend': xp_daily,
            'tasks_completed_week': Task.objects.filter(
                user=user, status='completed', completed_at__date__gte=week_ago
            ).count(),
        })
