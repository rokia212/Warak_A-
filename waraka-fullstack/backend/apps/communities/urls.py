from django.urls import path
from . import views

urlpatterns = [
    path('groups/', views.StudyGroupListCreateView.as_view(), name='group-list'),
    path('groups/<int:pk>/', views.StudyGroupDetailView.as_view(), name='group-detail'),
    path('groups/<int:pk>/join/', views.JoinLeaveGroupView.as_view(), name='group-join'),
    path('posts/', views.PostListCreateView.as_view(), name='post-list'),
    path('posts/<int:pk>/', views.PostDetailView.as_view(), name='post-detail'),
    path('posts/<int:pk>/like/', views.LikePostView.as_view(), name='post-like'),
    path('posts/<int:post_pk>/comments/', views.CommentListCreateView.as_view(), name='comment-list'),
]
