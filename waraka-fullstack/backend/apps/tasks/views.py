from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import OrderingFilter
from .models import Task, Category, Subtask
from .serializers import TaskSerializer, CategorySerializer, SubtaskSerializer
from datetime import date


class TaskListCreateView(generics.ListCreateAPIView):
    serializer_class = TaskSerializer

    def get_queryset(self):
        qs = Task.objects.filter(user=self.request.user)
        status_filter = self.request.query_params.get('status')
        priority_filter = self.request.query_params.get('priority')
        category_filter = self.request.query_params.get('category')
        today_filter = self.request.query_params.get('today')
        if status_filter:
            qs = qs.filter(status=status_filter)
        if priority_filter:
            qs = qs.filter(priority=priority_filter)
        if category_filter:
            qs = qs.filter(category_id=category_filter)
        if today_filter:
            qs = qs.filter(due_date=date.today())
        return qs.select_related('category').prefetch_related('subtasks')


class TaskDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = TaskSerializer

    def get_queryset(self):
        return Task.objects.filter(user=self.request.user)


class CompleteTaskView(APIView):
    def post(self, request, pk):
        try:
            task = Task.objects.get(pk=pk, user=request.user)
            if task.status == 'completed':
                return Response({'error': 'Task already completed'}, status=status.HTTP_400_BAD_REQUEST)
            task.complete()
            return Response({
                'message': 'Task completed!',
                'xp_earned': task.xp_reward,
                'task': TaskSerializer(task).data,
            })
        except Task.DoesNotExist:
            return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)


class CategoryListCreateView(generics.ListCreateAPIView):
    serializer_class = CategorySerializer

    def get_queryset(self):
        return Category.objects.filter(user=self.request.user)


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = CategorySerializer

    def get_queryset(self):
        return Category.objects.filter(user=self.request.user)


class SubtaskView(APIView):
    def post(self, request, task_pk):
        try:
            task = Task.objects.get(pk=task_pk, user=request.user)
            serializer = SubtaskSerializer(data=request.data)
            if serializer.is_valid():
                serializer.save(task=task)
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        except Task.DoesNotExist:
            return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)

    def patch(self, request, task_pk, subtask_pk):
        try:
            subtask = Subtask.objects.get(pk=subtask_pk, task__user=request.user)
            subtask.completed = not subtask.completed
            subtask.save()
            return Response(SubtaskSerializer(subtask).data)
        except Subtask.DoesNotExist:
            return Response({'error': 'Subtask not found'}, status=status.HTTP_404_NOT_FOUND)


class TaskStatsView(APIView):
    def get(self, request):
        tasks = Task.objects.filter(user=request.user)
        total = tasks.count()
        completed = tasks.filter(status='completed').count()
        pending = tasks.filter(status='pending').count()
        overdue = sum(1 for t in tasks.filter(status__in=['pending', 'in_progress']) if t.is_overdue)
        return Response({
            'total': total,
            'completed': completed,
            'pending': pending,
            'overdue': overdue,
            'completion_rate': round(completed / total * 100, 1) if total else 0,
        })
