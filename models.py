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
