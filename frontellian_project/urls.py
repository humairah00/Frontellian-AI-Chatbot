from django.contrib import admin
from django.urls import path, include
from chat.views import register_view, login_view, logout_view, chat_view, api_message
from django.contrib.auth.decorators import login_required
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path("admin/", admin.site.urls),

    path('', include('chat.urls')),
    path("", login_view, name="login"),
    path("register/", register_view, name="register"),
    path("logout/", logout_view, name="logout"),

    path("chat/", login_required(chat_view), name="chat"),
    path("api/message/", login_required(api_message), name="api_message"),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)