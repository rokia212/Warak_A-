from rest_framework import serializers
from .models import Task, Subtask, Category


class CategorySerializer(serializers.ModelSerializer):
    task_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'color', 'icon', 'task_count']

    def get_task_count(self, obj):
        return obj.tasks.filter(status__in=['pending', 'in_progress']).count()

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class SubtaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Subtask
        fields = ['id', 'title', 'completed', 'order']


class TaskSerializer(serializers.ModelSerializer):
    subtasks = SubtaskSerializer(many=True, read_only=True)
    category_detail = CategorySerializer(source='category', read_only=True)
    is_overdue = serializers.ReadOnlyField()

    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'priority', 'status', 'category',
            'category_detail', 'due_date', 'due_time', 'completed_at',
            'xp_reward', 'is_recurring', 'recurrence_pattern', 'tags',
            'subtasks', 'is_overdue', 'order', 'created_at', 'updated_at',
        ]
        read_only_fields = ['completed_at', 'created_at', 'updated_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        priority = validated_data.get('priority', 'medium')
        xp_map = {'low': 25, 'medium': 50, 'high': 100, 'urgent': 150}
        validated_data['xp_reward'] = xp_map.get(priority, 50)
        return super().create(validated_data)
