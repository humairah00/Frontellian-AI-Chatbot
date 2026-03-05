from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.contrib.auth.models import User
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST #new line
from django.http import JsonResponse, HttpResponseForbidden
from .models import Conversation, Message
from groq import Groq
import json, os


# ✅ Groq Client (Use your env or put key directly)
client = Groq(api_key=os.environ.get("GROQ_API_KEY"))


# =====================================================
# ✅ REGISTER
# =====================================================
from .forms import RegisterForm

def register_view(request):
    if request.method == "POST":
        form = RegisterForm(request.POST)
        if form.is_valid():
            form.save()
            return redirect("login")
    else:
        form = RegisterForm()

    return render(request, "chat/register.html", {"form": form})


# =====================================================
# ✅ LOGIN
# =====================================================
def login_view(request):
    if request.method == "POST":
        username = request.POST.get("username")
        password = request.POST.get("password")

        user = authenticate(request, username=username, password=password)

        if user:
            login(request, user)
            # Always start a new chat on login
            new_convo = Conversation.objects.create(user=user, title="Frontellian Chat")
            return redirect("open_chat", new_convo.id)
          #  return redirect("chat")
      #  else:
           
        return render(request, "chat/login.html", {"error": "Invalid username or password"})

    return render(request, "chat/login.html")


# =====================================================
# ✅ LOGOUT
# =====================================================
def logout_view(request):
    logout(request)
    return redirect("login")


# =====================================================
# ✅ HELPERS
# =====================================================
def _user_conversations(user):
    return Conversation.objects.filter(user=user).order_by("-id")


# =====================================================
# ✅ CREATE NEW CHAT
# =====================================================
@login_required
def new_chat(request):
    convo = Conversation.objects.create(user=request.user, title="Frontellian Chat")
    return redirect("open_chat", conversation_id=convo.id)


# =====================================================
# ✅ OPEN A CONVERSATION
# =====================================================
@login_required
def open_chat(request, conversation_id):
    convo = get_object_or_404(Conversation, id=conversation_id, user=request.user)
    all_convos = _user_conversations(request.user)
    messages = convo.messages.order_by("created_at")

    return render(request, "chat/chat.html", {
        "active_conversation": convo,
        "conversations": all_convos,
        "messages": messages,
    })


# =====================================================
# ✅ MAIN CHAT REDIRECT
# =====================================================
@login_required
def chat_view(request):
    # First try to find the **latest conversation**
    convo = Conversation.objects.filter(user=request.user).order_by('-id').first()

    # If NO conversation exists → create one
    if not convo:
        convo = Conversation.objects.create(user=request.user, title="Frontellian Chat")

    return redirect("open_chat", conversation_id=convo.id)

#-----------------------------
# DELETE CHAT
#-----------------------------
@login_required
def delete_chat(request, conversation_id):
    if request.method == "POST":
        try:
            convo = Conversation.objects.get(id=conversation_id, user=request.user)
            convo.delete()

            # 🔁 After deleting → open or create a fresh chat
            new_convo, _ = Conversation.objects.get_or_create(
                user=request.user, title="Frontellian Chat"
            )
            return redirect("open_chat", conversation_id=new_convo.id)

        except Conversation.DoesNotExist:
            return redirect("chat")  # fallback

    return redirect("chat")


# -----------------------------
# DELETE MESSAGE
# -----------------------------
@require_POST
@login_required
def delete_message(request, message_id):
    try:
        msg = Message.objects.get(id=message_id, conversation__user=request.user)
        msg.delete()
        return JsonResponse({"success": True})
    except:
        return JsonResponse({"success": False})



# =====================================================
# ✅ MESSAGE API (GROQ)
# =====================================================
@login_required
def api_message(request):
    if request.method != "POST":
        return JsonResponse({"error": "Invalid request"}, status=400)

    try:
        data = json.loads(request.body)
        text = data.get("message", "").strip()
        convo_id = data.get("conversation_id")

        if not text:
            return JsonResponse({"reply": "My Person… please type something ✨"})

        convo = get_object_or_404(Conversation, id=convo_id, user=request.user)

        # ✅ save user msg
        Message.objects.create(conversation=convo, role="user", content=text)

        # ✅ Groq API call
        print("MODEL USED:", "llama-3.1-8b-instant")
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {
                    "role": "system",
                    "content":
                        "You are Frontellian — warm, an elegant, intelligent, witty, loyal AI companion. "
                        "Address the user as 'My Person'. "
                        "Tone: calm, articulate, supportive,uplifting. "
                        "Assist with coding, studies, content, planning, and emotional support."
                },
                {"role": "user", "content": text}
            ],
            temperature=0.7,
            max_tokens=600
        )

        bot_reply = completion.choices[0].message.content

        # ✅ save bot reply
        Message.objects.create(conversation=convo, role="assistant", content=bot_reply)
        
        # update conversation's updated_at (auto_now will change on save)
        convo.save()
        
        return JsonResponse({"reply": bot_reply})

    except Exception as e:
        return JsonResponse({"reply": f"My Person… I couldn’t reach Groq. Error: {e}"})



