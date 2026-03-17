from django.urls import path
from . import views

urlpatterns = [
    path('sessions/', views.StudySessionListCreateView.as_view(), name='session-list'),
    path('scores/', views.SubjectScoreListCreateView.as_view(), name='score-list'),
    path('summary/', views.AnalyticsSummaryView.as_view(), name='analytics-summary'),
]
