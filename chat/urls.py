from django.urls import path
from . import views


urlpatterns = [
    path("", views.chat_view, name="chat"),

    # ✅ Auth pages
    path("register/", views.register_view, name="register"),
    path("login/", views.login_view, name="login"),
    path("logout/", views.logout_view, name="logout"),

    # ✅ Conversation management
    path("new/", views.new_chat, name="new_chat"),
    path("open/<int:conversation_id>/", views.open_chat, name="open_chat"),
    path("delete/<int:conversation_id>/", views.delete_chat, name="delete_chat"), #delete conversation

    # ✅ API
    path("api/message/", views.api_message, name="api_message"),
    path("api/delete-message/<int:message_id>/", views.delete_message, name="delete_message"),
]
