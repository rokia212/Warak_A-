"""
Run with: python seed.py
Creates sample data for development/demo purposes.
"""
import os
import sys
import django
from datetime import date, timedelta, datetime
import random

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.tasks.models import Task, Category
from apps.habits.models import Habit, HabitLog
from apps.communities.models import StudyGroup, GroupMembership, Post
from apps.competitions.models import Challenge, UserChallenge
from apps.performance.models import StudySession, SubjectScore

User = get_user_model()


def seed():
    print("🌱 Seeding database...")

    # Create superuser
    if not User.objects.filter(email='admin@waraka.io').exists():
        User.objects.create_superuser('admin@waraka.io', 'admin', 'admin123')
        print("✅ Superuser: admin@waraka.io / admin123")

    # Create demo user
    demo, created = User.objects.get_or_create(
        email='demo@waraka.io',
        defaults={
            'username': 'demo_student',
            'first_name': 'Alex',
            'last_name': 'Chen',
            'xp': 4820,
            'level': 7,
            'tokens': 380,
            'streak': 14,
            'longest_streak': 21,
            'total_study_minutes': 3240,
            'tasks_completed': 48,
        }
    )
    if created:
        demo.set_password('demo123')
        demo.save()
        print("✅ Demo user: demo@waraka.io / demo123")

    # Create extra leaderboard users
    leaderboard_users = [
        ('layla@waraka.io', 'layla_hassan', 'Layla', 'Hassan', 12840, 15, 28),
        ('omar@waraka.io', 'omar_farouk', 'Omar', 'Farouk', 11200, 13, 21),
        ('nour@waraka.io', 'nour_eldin', 'Nour', 'Eldin', 10560, 13, 19),
        ('sara@waraka.io', 'sara_mostafa', 'Sara', 'Mostafa', 9840, 12, 16),
        ('ahmed@waraka.io', 'ahmed_khalil', 'Ahmed', 'Khalil', 8920, 11, 14),
    ]
    for email, uname, fname, lname, xp, lvl, streak in leaderboard_users:
        u, c = User.objects.get_or_create(email=email, defaults={
            'username': uname, 'first_name': fname, 'last_name': lname,
            'xp': xp, 'level': lvl, 'streak': streak,
        })
        if c:
            u.set_password('pass123')
            u.save()

    # Task categories
    cats = [
        ('Study', '#6c63ff', '📚'), ('Code', '#00d4aa', '💻'),
        ('Writing', '#f59e0b', '✍️'), ('Health', '#ef4444', '🏃'),
    ]
    for name, color, icon in cats:
        Category.objects.get_or_create(user=demo, name=name, defaults={'color': color, 'icon': icon})

    cat = Category.objects.filter(user=demo).first()

    # Tasks
    task_data = [
        ('Complete Math Assignment', 'high', 'pending', 0),
        ('Read Physics Chapter 5', 'medium', 'completed', -1),
        ('Submit Essay Draft', 'high', 'pending', 1),
        ('Practice Algorithms', 'low', 'pending', 3),
        ('Revise Chemistry Notes', 'medium', 'pending', 2),
        ('Weekly Review Session', 'medium', 'completed', -2),
        ('Group Project Meeting', 'urgent', 'pending', 1),
        ('Finish Linear Algebra HW', 'high', 'completed', -3),
    ]
    for title, priority, status, day_offset in task_data:
        due = date.today() + timedelta(days=day_offset) if day_offset >= 0 else date.today() + timedelta(days=day_offset)
        t, _ = Task.objects.get_or_create(user=demo, title=title, defaults={
            'priority': priority, 'status': status,
            'category': cat, 'due_date': due,
            'xp_reward': {'low':25,'medium':50,'high':100,'urgent':150}[priority],
        })

    # Habits
    habits_data = [
        ('Morning Review', '☀️', '#6c63ff', 'Study', 14, 30),
        ('Flashcards 20min', '🃏', '#00d4aa', 'Memory', 7, 20),
        ('Exercise', '🏃', '#ef4444', 'Health', 5, 30),
        ('Read 30 Pages', '📚', '#f59e0b', 'Reading', 3, 30),
        ('Meditation', '🧘', '#3b82f6', 'Wellness', 10, 10),
        ('Weekly Review', '📋', '#ec4899', 'Planning', 4, 60),
    ]
    for name, icon, color, category, streak, goal in habits_data:
        h, created = Habit.objects.get_or_create(user=demo, name=name, defaults={
            'icon': icon, 'color': color, 'category': category,
            'current_streak': streak, 'longest_streak': streak + 3,
            'goal_minutes': goal, 'total_completions': streak * 2,
        })
        if created:
            # Populate historical logs
            for i in range(min(streak, 14)):
                day = date.today() - timedelta(days=i)
                HabitLog.objects.get_or_create(habit=h, completed_date=day, defaults={'completed': True})

    # Study sessions (last 7 days)
    for i in range(7):
        day = date.today() - timedelta(days=i)
        mins = random.choice([60, 90, 120, 150, 45, 180, 30])
        dt = datetime.combine(day, datetime.min.time().replace(hour=14))
        from django.utils import timezone
        dt = timezone.make_aware(dt)
        StudySession.objects.get_or_create(
            user=demo, started_at=dt,
            defaults={'duration_minutes': mins, 'ended_at': dt + timedelta(minutes=mins),
                      'subject': random.choice(['Math', 'Physics', 'CS', 'Chemistry']),
                      'xp_earned': mins * 2}
        )

    # Subject scores
    subjects = [
        ('Mathematics', 88), ('Physics', 74), ('Chemistry', 82),
        ('Literature', 91), ('Programming', 95), ('History', 67),
    ]
    for subj, score in subjects:
        SubjectScore.objects.get_or_create(
            user=demo, subject=subj,
            defaults={'score': score, 'assessment_date': date.today() - timedelta(days=7),
                      'assessment_type': 'exam'}
        )

    # Study groups
    groups_data = [
        ('Med Students Hub', '🏥', 'Medicine'),
        ('CS & Algorithms', '💻', 'Computer Science'),
        ('Math Masters', '📐', 'Mathematics'),
        ('Language Learners', '🌍', 'Languages'),
        ('Physics Forum', '⚛️', 'Physics'),
    ]
    admin_user = User.objects.get(email='admin@waraka.io')
    for gname, gicon, gcat in groups_data:
        g, gcreated = StudyGroup.objects.get_or_create(name=gname, defaults={
            'icon': gicon, 'category': gcat, 'created_by': admin_user,
            'description': f'A community for {gcat} students to collaborate and grow together.'
        })
        if gcreated:
            GroupMembership.objects.get_or_create(user=admin_user, group=g, defaults={'role': 'admin'})
            # Add demo user to first 2 groups
            if gname in ('Med Students Hub', 'CS & Algorithms'):
                GroupMembership.objects.get_or_create(user=demo, group=g, defaults={'role': 'member'})
            # Sample posts
            Post.objects.create(
                group=g, author=admin_user,
                content=f"Welcome to {gname}! Share your resources, ask questions, and support each other. We're all in this together! 🚀"
            )

    # Challenges
    today = date.today()
    challenges_data = [
        ('Week Warrior', '⚔️', 'tasks', 30, 500, 'Complete 30 tasks this week'),
        ('Habit Champion', '🏆', 'habits', 7, 300, '7-day perfect habit streak'),
        ('Study Marathon', '🏃', 'study', 20, 400, 'Study 20 hours this week'),
        ('Early Bird', '🌅', 'xp', 500, 200, 'Earn 500 XP this week'),
    ]
    for cname, cicon, ctype, target, reward, desc in challenges_data:
        ch, _ = Challenge.objects.get_or_create(name=cname, defaults={
            'icon': cicon, 'challenge_type': ctype, 'target': target,
            'xp_reward': reward, 'description': desc,
            'start_date': today - timedelta(days=today.weekday()),
            'end_date': today - timedelta(days=today.weekday()) + timedelta(days=6),
        })
        UserChallenge.objects.get_or_create(user=demo, challenge=ch, defaults={
            'progress': random.randint(target // 3, target - 2)
        })

    print("✅ Database seeded successfully!")
    print("\n📋 Login credentials:")
    print("   Admin:  admin@waraka.io  /  admin123")
    print("   Demo:   demo@waraka.io   /  demo123")
    print("\n🚀 Run: python manage.py runserver")


if __name__ == '__main__':
    seed()
