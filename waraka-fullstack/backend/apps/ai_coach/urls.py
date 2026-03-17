from django.urls import path
from .views import AskAIView, ConversationHistoryView

urlpatterns = [
    path('ask/', AskAIView.as_view(), name='ai-ask'),
    path('history/', ConversationHistoryView.as_view(), name='ai-history'),
]
