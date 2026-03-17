from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import StudyGroup, GroupMembership, Post, Comment
from .serializers import StudyGroupSerializer, PostSerializer, CommentSerializer


class StudyGroupListCreateView(generics.ListCreateAPIView):
    serializer_class = StudyGroupSerializer

    def get_queryset(self):
        show = self.request.query_params.get('show', 'all')
        if show == 'mine':
            return StudyGroup.objects.filter(members=self.request.user)
        return StudyGroup.objects.filter(is_public=True)


class StudyGroupDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = StudyGroup.objects.all()
    serializer_class = StudyGroupSerializer


class JoinLeaveGroupView(APIView):
    def post(self, request, pk):
        try:
            group = StudyGroup.objects.get(pk=pk)
            membership, created = GroupMembership.objects.get_or_create(user=request.user, group=group)
            if not created:
                membership.delete()
                return Response({'joined': False, 'member_count': group.member_count})
            return Response({'joined': True, 'member_count': group.member_count})
        except StudyGroup.DoesNotExist:
            return Response({'error': 'Group not found'}, status=status.HTTP_404_NOT_FOUND)


class PostListCreateView(generics.ListCreateAPIView):
    serializer_class = PostSerializer

    def get_queryset(self):
        group_id = self.request.query_params.get('group')
        qs = Post.objects.select_related('author', 'group').prefetch_related('likes', 'comments__author')
        if group_id:
            return qs.filter(group_id=group_id)
        # Feed: posts from joined groups
        user_groups = self.request.user.study_groups.all()
        return qs.filter(group__in=user_groups)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = PostSerializer

    def get_queryset(self):
        return Post.objects.filter(author=self.request.user)


class LikePostView(APIView):
    def post(self, request, pk):
        try:
            post = Post.objects.get(pk=pk)
            if post.likes.filter(pk=request.user.pk).exists():
                post.likes.remove(request.user)
                liked = False
            else:
                post.likes.add(request.user)
                liked = True
            return Response({'liked': liked, 'like_count': post.like_count})
        except Post.DoesNotExist:
            return Response({'error': 'Post not found'}, status=status.HTTP_404_NOT_FOUND)


class CommentListCreateView(generics.ListCreateAPIView):
    serializer_class = CommentSerializer

    def get_queryset(self):
        return Comment.objects.filter(post_id=self.kwargs['post_pk'])

    def perform_create(self, serializer):
        serializer.save(author=self.request.user, post_id=self.kwargs['post_pk'])
