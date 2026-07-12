from django.contrib import admin
from .models import Conversation, Message
from .models import ThemeSettings

@admin.register(Conversation)
class ConversationAdmin(admin.ModelAdmin):
    list_display = ("user", "title", "created_at")
    search_fields = ("user__username", "title")
    ordering = ("-created_at",)

@admin.register(Message)
class MessageAdmin(admin.ModelAdmin):
    list_display = ("conversation", "role", "created_at")
    list_filter = ("role",)
    search_fields = ("conversation__title", "content")
    ordering = ("-created_at",)


admin.site.register(ThemeSettings)