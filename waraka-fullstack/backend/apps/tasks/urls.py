from django.urls import path
from . import views

urlpatterns = [
    path('', views.TaskListCreateView.as_view(), name='task-list'),
    path('<int:pk>/', views.TaskDetailView.as_view(), name='task-detail'),
    path('<int:pk>/complete/', views.CompleteTaskView.as_view(), name='task-complete'),
    path('<int:task_pk>/subtasks/', views.SubtaskView.as_view(), name='subtask-create'),
    path('<int:task_pk>/subtasks/<int:subtask_pk>/', views.SubtaskView.as_view(), name='subtask-toggle'),
    path('categories/', views.CategoryListCreateView.as_view(), name='category-list'),
    path('categories/<int:pk>/', views.CategoryDetailView.as_view(), name='category-detail'),
    path('stats/', views.TaskStatsView.as_view(), name='task-stats'),
]
