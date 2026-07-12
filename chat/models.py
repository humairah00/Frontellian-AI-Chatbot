from django.db import models
from django.contrib.auth.models import User


class Conversation(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='conversations')
    title = models.CharField(max_length=255, default="Frontellian Chat")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)   # <--- NEW: keeps last activity time
    def __str__(self):
        return f"{self.user.username} - {self.title}"


class Message(models.Model):
    SYSTEM = "system"
    USER = "user"
    ASSISTANT = "assistant"

    ROLE_CHOICES = [
        (SYSTEM, "System"),
        (USER, "User"),
        (ASSISTANT, "Assistant"),
    ]

    conversation = models.ForeignKey(
        Conversation, on_delete=models.CASCADE, related_name='messages'
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.role}: {self.content[:40]}"


class ThemeSettings(models.Model):

    site_name = models.CharField(
        max_length=100,
        default="Frontellian"
    )

    logo = models.ImageField(
        upload_to='logos/',
        blank=True,
        null=True
    )

    primary_color = models.CharField(
        max_length=20,
        default="#8b5cf6"
    )

    secondary_color = models.CharField(
        max_length=20,
        default="#1e1b4b"
    )

    font_family = models.CharField(
        max_length=100,
        default="Inter"
    )

    welcome_message = models.TextField(
        default="Hello, My Person!"
    )

    def __str__(self):
        return "Theme Settings"