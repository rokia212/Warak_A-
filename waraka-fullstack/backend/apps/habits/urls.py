from django.urls import path
from . import views

urlpatterns = [
    path('', views.HabitListCreateView.as_view(), name='habit-list'),
    path('<int:pk>/', views.HabitDetailView.as_view(), name='habit-detail'),
    path('<int:pk>/complete/', views.HabitCompleteView.as_view(), name='habit-complete'),
    path('<int:pk>/unmark/', views.HabitUnmarkView.as_view(), name='habit-unmark'),
    path('<int:pk>/logs/', views.HabitLogView.as_view(), name='habit-logs'),
    path('stats/', views.HabitStatsView.as_view(), name='habit-stats'),
]
