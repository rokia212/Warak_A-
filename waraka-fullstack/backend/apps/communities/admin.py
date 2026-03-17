from django.contrib import admin
from .models import StudyGroup, GroupMembership, Post, Comment

@admin.register(StudyGroup)
class StudyGroupAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'member_count', 'is_public', 'created_at']

@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['author', 'group', 'like_count', 'comment_count', 'created_at']

admin.site.register(GroupMembership)
admin.site.register(Comment)
