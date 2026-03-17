from django.urls import path
from .serializers_views import ChallengeListView, JoinChallengeView, MyChallengesView

urlpatterns = [
    path('challenges/', ChallengeListView.as_view(), name='challenge-list'),
    path('challenges/<int:pk>/join/', JoinChallengeView.as_view(), name='challenge-join'),
    path('my-challenges/', MyChallengesView.as_view(), name='my-challenges'),
]
