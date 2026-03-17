from rest_framework import serializers, generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model
from apps.users.serializers import LeaderboardUserSerializer
from .models import Challenge, UserChallenge

User = get_user_model()


class ChallengeSerializer(serializers.ModelSerializer):
    is_ongoing = serializers.ReadOnlyField()
    user_progress = serializers.SerializerMethodField()

    class Meta:
        model = Challenge
        fields = '__all__'

    def get_user_progress(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            try:
                uc = UserChallenge.objects.get(user=request.user, challenge=obj)
                return {'progress': uc.progress, 'pct': uc.progress_pct, 'completed': uc.completed}
            except UserChallenge.DoesNotExist:
                pass
        return None


class UserChallengeSerializer(serializers.ModelSerializer):
    challenge = ChallengeSerializer(read_only=True)
    progress_pct = serializers.ReadOnlyField()

    class Meta:
        model = UserChallenge
        fields = ['id', 'challenge', 'progress', 'progress_pct', 'completed', 'completed_at', 'joined_at']


class ChallengeListView(generics.ListAPIView):
    queryset = Challenge.objects.filter(is_active=True)
    serializer_class = ChallengeSerializer


class JoinChallengeView(APIView):
    def post(self, request, pk):
        try:
            challenge = Challenge.objects.get(pk=pk)
            uc, created = UserChallenge.objects.get_or_create(user=request.user, challenge=challenge)
            return Response({'joined': True, 'created': created, 'challenge': ChallengeSerializer(challenge, context={'request': request}).data})
        except Challenge.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class MyChallengesView(generics.ListAPIView):
    serializer_class = UserChallengeSerializer

    def get_queryset(self):
        return UserChallenge.objects.filter(user=self.request.user).select_related('challenge')
