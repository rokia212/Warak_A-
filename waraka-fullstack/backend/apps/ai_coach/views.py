from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import serializers
from .models import AIConversation, AIMessage
import random
from datetime import date, timedelta


class AIMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = AIMessage
        fields = ['id', 'role', 'content', 'created_at']


class AIConversationSerializer(serializers.ModelSerializer):
    messages = AIMessageSerializer(many=True, read_only=True)

    class Meta:
        model = AIConversation
        fields = ['id', 'messages', 'created_at', 'updated_at']


STUDY_RESPONSES = {
    'procrastinat': [
        "Procrastination often comes from fear of failure or perfectionism. Try the '2-minute rule' — if a task takes less than 2 minutes, do it now. For bigger tasks, commit to just starting for 5 minutes. Action creates motivation, not the other way around. 🎯",
        "Here's a reframe: procrastination isn't laziness — it's emotion regulation. Your brain is avoiding discomfort. Break the task into the smallest possible first step and celebrate completing it. Momentum builds from there. ⚡",
    ],
    'motivat': [
        "Motivation follows action, not the other way around. Start with your easiest task to build momentum, then tackle harder ones. Also: connect each task to your bigger 'why' — what are you ultimately working toward? 🌟",
        "Try 'temptation bundling' — pair something you enjoy with studying (your favorite playlist, a good drink, a cozy spot). Your brain will start associating studying with positive feelings. 🎵",
    ],
    'focus': [
        "For deep focus: silence notifications, use the Pomodoro technique (25 min work / 5 min break), and keep water nearby. Your brain needs glucose and hydration to focus well. The Waraka timer is perfect for this! ⏱",
        "Try 'implementation intentions' — instead of 'I'll study today', say 'I'll study Physics at 4pm in my room for 45 minutes'. Specificity dramatically increases follow-through. 📍",
    ],
    'memoriz': [
        "The most effective memory technique is spaced repetition — review material at increasing intervals: 1 day, 3 days, 7 days, 21 days. Flashcards with Anki work perfectly for this. Combine it with active recall (testing yourself) rather than re-reading. 🧠",
        "Use the Feynman Technique: explain the concept out loud in simple terms as if teaching someone. Gaps in your explanation reveal gaps in understanding. It's uncomfortable but extremely effective. 📖",
    ],
    'exam': [
        "For exam prep, work backwards from the date: identify all topics, estimate time per topic, and block it in your calendar. Prioritize weak areas (where mistakes are most costly) over already-strong ones. Past papers are your best friend. 📅",
        "The night before an exam: do a light review, sleep 8 hours, eat protein in the morning. Sleep is when your brain consolidates memories — cramming all night actually hurts retention. 💤",
    ],
    'habit': [
        "Habits stick when you attach them to existing routines (habit stacking). 'After I make coffee, I open my flashcards.' Keep the trigger, routine, and reward visible. Your streak in Waraka is making the reward tangible! 🔗",
        "The key to building habits is reducing friction. Put your study materials out the night before. Make the desired behavior the path of least resistance. Even 2 minutes counts — consistency beats intensity for habit formation. ✅",
    ],
    'plan': [
        "Effective weekly planning: every Sunday, review your tasks and goals, estimate time for each, and schedule them like appointments. Guard your deep work hours fiercely — those are your most valuable blocks. 📆",
        "Use the 'Big 3' method: identify the 3 most important things you must accomplish today. Everything else is secondary. This prevents the illusion of productivity through busywork. 🎯",
    ],
    'stress': [
        "Academic stress often comes from uncertainty and lack of control. Regain control by writing everything down (your brain stops looping when it trusts the external system), then pick one thing to do right now. 📝",
        "Short-term: box breathing (4 counts in, 4 hold, 4 out, 4 hold) activates your parasympathetic nervous system and reduces cortisol fast. Long-term: consistent sleep, exercise, and realistic planning are the real stress-busters. 🌬",
    ],
    'sleep': [
        "Sleep is your secret weapon. During sleep, your brain replays and consolidates everything you studied. 7-9 hours isn't a luxury — it's when learning actually gets locked in. Protect it like your most important study session. 💤",
    ],
    'default': [
        "Great question! As your Waraka study coach, I'd recommend breaking this down into manageable steps and tracking your progress. What specific aspect would you like to tackle first? 🎯",
        "I'm here to help you build better study habits and overcome procrastination. Could you tell me more about what you're working on? The more context you give me, the more targeted my advice can be. 📚",
        "Every expert was once a beginner who kept showing up. Whatever challenge you're facing right now, consistency beats perfection every time. What would make today's study session feel like a win for you? ⚡",
    ]
}


def get_ai_response(user, message):
    """Context-aware rule-based AI coach"""
    msg_lower = message.lower()

    # Build user context
    try:
        from apps.tasks.models import Task
        pending_tasks = Task.objects.filter(user=user, status='pending').count()
        overdue_tasks = sum(1 for t in Task.objects.filter(user=user, status__in=['pending','in_progress']) if t.is_overdue)
    except Exception:
        pending_tasks, overdue_tasks = 0, 0

    try:
        from apps.habits.models import Habit
        habits = Habit.objects.filter(user=user, is_active=True)
        done_today = sum(1 for h in habits if h.is_completed_today)
        total_habits = habits.count()
    except Exception:
        done_today, total_habits = 0, 0

    streak = user.streak
    level = user.level
    xp = user.xp

    # Match keywords to response categories
    for keyword, responses in STUDY_RESPONSES.items():
        if keyword in msg_lower:
            response = random.choice(responses)
            # Personalize with user context
            if streak > 0 and 'habit' in msg_lower:
                response += f"\n\nBy the way — your {streak}-day streak is incredible! Don't break it. 🔥"
            if overdue_tasks > 0 and ('task' in msg_lower or 'plan' in msg_lower):
                response += f"\n\nI noticed you have {overdue_tasks} overdue task{'s' if overdue_tasks > 1 else ''} — tackling those first will reduce anxiety and free your mental energy. 💪"
            return response

    # Personalized greeting/check-in
    if any(w in msg_lower for w in ['hello', 'hi', 'hey', 'start', 'help']):
        greet = f"Hey {user.first_name or user.username}! 👋 "
        greet += f"You're Level {level} with a {streak}-day streak — "
        if done_today == total_habits and total_habits > 0:
            greet += f"and you've already completed all {total_habits} habits today! Amazing consistency. "
        elif total_habits > 0:
            greet += f"you've done {done_today}/{total_habits} habits today. Keep going! "
        greet += "\n\nWhat are you working on? I can help with study techniques, planning, motivation, or beating procrastination. 🎯"
        return greet

    # XP / progress related
    if any(w in msg_lower for w in ['xp', 'level', 'progress', 'points']):
        return f"You're at Level {level} with {xp:,} XP — crushing it! 🏆 You need {max(0, level * 1000 - xp):,} more XP to reach Level {level + 1}. Complete high-priority tasks (+100-150 XP each) and maintain your habit streak to level up fastest. ⚡"

    # Today's plan
    if any(w in msg_lower for w in ['today', 'plan today', "today's plan"]):
        response = f"Here's how to make today count, {user.first_name or user.username}:\n\n"
        response += "**1. Morning (30 min):** Review your tasks, pick your Top 3 priorities\n"
        response += "**2. Deep work block (90-120 min):** Tackle your hardest task first while energy is highest\n"
        response += "**3. Pomodoro sessions:** Use 25/5 intervals for sustained focus\n"
        response += "**4. Habits:** Check off your daily habits before evening\n"
        response += "**5. Evening review (10 min):** Log what you completed and prep for tomorrow\n\n"
        if pending_tasks > 0:
            response += f"You have {pending_tasks} pending tasks waiting. Start with the highest priority one. You've got this! 💪"
        return response

    return random.choice(STUDY_RESPONSES['default'])


class AskAIView(APIView):
    def post(self, request):
        message = request.data.get('message', '').strip()
        if not message:
            return Response({'error': 'Message is required'}, status=status.HTTP_400_BAD_REQUEST)

        # Get or create today's conversation
        today = date.today()
        conv, _ = AIConversation.objects.get_or_create(
            user=request.user,
            created_at__date=today,
            defaults={}
        )

        # Save user message
        AIMessage.objects.create(conversation=conv, role='user', content=message)

        # Generate response
        response_text = get_ai_response(request.user, message)

        # Save assistant response
        ai_msg = AIMessage.objects.create(conversation=conv, role='assistant', content=response_text)

        return Response({
            'message': response_text,
            'conversation_id': conv.id,
            'message_id': ai_msg.id,
        })


class ConversationHistoryView(generics.ListAPIView):
    serializer_class = AIConversationSerializer

    def get_queryset(self):
        return AIConversation.objects.filter(user=self.request.user).prefetch_related('messages')[:10]
