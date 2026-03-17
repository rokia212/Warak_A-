from rest_framework import serializers
from apps.users.serializers import LeaderboardUserSerializer
from .models import StudyGroup, GroupMembership, Post, Comment


class CommentSerializer(serializers.ModelSerializer):
    author = LeaderboardUserSerializer(read_only=True)

    class Meta:
        model = Comment
        fields = ['id', 'author', 'content', 'created_at']
        read_only_fields = ['author', 'created_at']

    def create(self, validated_data):
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class PostSerializer(serializers.ModelSerializer):
    author = LeaderboardUserSerializer(read_only=True)
    like_count = serializers.ReadOnlyField()
    comment_count = serializers.ReadOnlyField()
    is_liked = serializers.SerializerMethodField()
    comments = CommentSerializer(many=True, read_only=True)
    group_name = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = ['id', 'group', 'group_name', 'author', 'content', 'image',
                  'like_count', 'comment_count', 'is_liked', 'is_pinned',
                  'comments', 'created_at', 'updated_at']
        read_only_fields = ['author', 'created_at', 'updated_at']

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(pk=request.user.pk).exists()
        return False

    def get_group_name(self, obj):
        return obj.group.name

    def create(self, validated_data):
        validated_data['author'] = self.context['request'].user
        return super().create(validated_data)


class StudyGroupSerializer(serializers.ModelSerializer):
    member_count = serializers.ReadOnlyField()
    active_count = serializers.ReadOnlyField()
    is_member = serializers.SerializerMethodField()
    created_by = LeaderboardUserSerializer(read_only=True)

    class Meta:
        model = StudyGroup
        fields = ['id', 'name', 'description', 'icon', 'category', 'banner_color',
                  'created_by', 'member_count', 'active_count', 'is_public',
                  'is_member', 'created_at']
        read_only_fields = ['created_by', 'created_at']

    def get_is_member(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.memberships.filter(user=request.user).exists()
        return False

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        group = super().create(validated_data)
        GroupMembership.objects.create(user=self.context['request'].user, group=group, role='admin')
        return group
