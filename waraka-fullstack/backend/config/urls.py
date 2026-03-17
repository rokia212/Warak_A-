from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('apps.users.urls')),
    path('api/tasks/', include('apps.tasks.urls')),
    path('api/habits/', include('apps.habits.urls')),
    path('api/performance/', include('apps.performance.urls')),
    path('api/competitions/', include('apps.competitions.urls')),
    path('api/communities/', include('apps.communities.urls')),
    path('api/ai/', include('apps.ai_coach.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
