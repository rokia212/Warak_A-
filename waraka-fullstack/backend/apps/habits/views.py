from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Habit, HabitLog
from .serializers import HabitSerializer, HabitLogSerializer
from datetime import date, timedelta


class HabitListCreateView(generics.ListCreateAPIView):
    serializer_class = HabitSerializer

    def get_queryset(self):
        qs = Habit.objects.filter(user=self.request.user, is_active=True)
        return qs.prefetch_related('logs')


class HabitDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = HabitSerializer

    def get_queryset(self):
        return Habit.objects.filter(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        habit = self.get_object()
        habit.is_active = False
        habit.save()
        return Response(status=status.HTTP_204_NO_CONTENT)


class HabitCompleteView(APIView):
    def post(self, request, pk):
        try:
            habit = Habit.objects.get(pk=pk, user=request.user)
            completed = habit.complete_today()
            if completed:
                return Response({
                    'message': f'Great job! {habit.name} completed.',
                    'xp_earned': habit.xp_reward,
                    'streak': habit.current_streak,
                    'habit': HabitSerializer(habit).data,
                })
            return Response({'message': 'Already completed today'}, status=status.HTTP_200_OK)
        except Habit.DoesNotExist:
            return Response({'error': 'Habit not found'}, status=status.HTTP_404_NOT_FOUND)


class HabitUnmarkView(APIView):
    def post(self, request, pk):
        try:
            habit = Habit.objects.get(pk=pk, user=request.user)
            habit.unmark_today()
            return Response({'message': 'Unmarked', 'habit': HabitSerializer(habit).data})
        except Habit.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class HabitStatsView(APIView):
    def get(self, request):
        habits = Habit.objects.filter(user=request.user, is_active=True)
        today_done = sum(1 for h in habits if h.is_completed_today)
        best_streak = max((h.current_streak for h in habits), default=0)
        total_streak = sum(h.current_streak for h in habits)
        rate = round(today_done / habits.count() * 100) if habits.count() else 0
        return Response({
            'total': habits.count(),
            'today_done': today_done,
            'best_streak': best_streak,
            'total_streak_days': total_streak,
            'today_rate': rate,
        })


class HabitLogView(generics.ListAPIView):
    serializer_class = HabitLogSerializer

    def get_queryset(self):
        habit_id = self.kwargs['pk']
        days = int(self.request.query_params.get('days', 30))
        cutoff = date.today() - timedelta(days=days)
        return HabitLog.objects.filter(
            habit_id=habit_id, habit__user=self.request.user,
            completed_date__gte=cutoff
        )
