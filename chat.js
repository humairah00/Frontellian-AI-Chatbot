// Nova Chat Frontend — Interactive Chat + Greeting Transition
const apiUrl = "/api/message/";

document.addEventListener("DOMContentLoaded", () => {

    const sendBtn = document.getElementById("sendBtn");
    const input = document.getElementById("messageInput");
    const messages = document.getElementById("messages");
    const chatSection = document.getElementById("chatSection");
    const greeting = document.getElementById("greeting");

    // ✅ IMPORTANT: Conversation ID
    const convoId = document.getElementById("conversationId")?.value;

    // ✅ Quick Action Buttons (if any exist)
    document.querySelectorAll(".qa").forEach((btn) => {
        btn.addEventListener("click", () => {
            input.value = btn.dataset.text;
            sendMessage();
        });
    });

    // ✅ Auto-grow input box
    function autoSize() {
        input.style.height = "auto";
        input.style.height = Math.min(200, input.scrollHeight) + "px";
    }
    input?.addEventListener("input", autoSize);


    // ✅ SEND MESSAGE FUNCTION
    async function sendMessage() {
        const text = (input.value || "").trim();
        if (!text) return;

        // Hide greeting on first message
        if (greeting && !chatSection.classList.contains("shown")) {
            greeting.classList.add("hidden");
            chatSection.classList.remove("hidden");
            chatSection.classList.add("shown");
        }

        // User bubble
        appendBubble("user", text);
        input.value = "";
        autoSize();

        // Typing indicator
        const typing = appendTyping();

        // ✅ SEND MESSAGE TO BACKEND
        try {
            const response = await fetch(apiUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCookie("csrftoken"),
                },
                body: JSON.stringify({
                    message: text,
                    conversation_id: document.getElementById("conversationId").value  // ✅ FIXED
                }),
            });

            const data = await response.json();
            typing.remove();

            appendBubble("assistant", data.reply || "Something went wrong.");
        } catch (error) {
            typing.remove();
            appendBubble("assistant", "⚠️ I couldn't reach the server, My Person.");
        }
    }


    // ✅ Render bubbles
    function appendBubble(role, text) {
        const wrap = document.createElement("div");
        wrap.className = "flex " + (role === "user" ? "justify-end" : "justify-start");

        const bubble = document.createElement("div");
        bubble.className =
            role === "user"
                ? "max-w-[85%] rounded-2xl px-4 py-3 bg-gradient-to-br from-brand to-brand2 text-white shadow-glow"
                : "max-w-[85%] rounded-2xl px-4 py-3 bg-bubble text-gray-100 border border-white/5";

        const label = document.createElement("div");
        label.className = "text-xs mb-1 opacity-70";
        label.textContent = role === "user" ? "You" : "Frontellian";

        const content = document.createElement("div");
        content.innerHTML = escapeHtml(text).replace(/\n/g, "<br>");

        if (role === "assistant") bubble.appendChild(label);
        bubble.appendChild(content);
        wrap.appendChild(bubble);

        messages.appendChild(wrap);
        messages.scrollTop = messages.scrollHeight;
    }


    // ✅ Typing animation
    function appendTyping() {
        const wrap = document.createElement("div");
        wrap.className = "flex justify-start";

        const bubble = document.createElement("div");
        bubble.className =
            "max-w-[85%] rounded-2xl px-4 py-3 bg-bubble text-gray-100 border border-white/5";

        const label = document.createElement("div");
        label.className = "text-xs mb-1 opacity-70";
        label.textContent = "Frontellian";

        const dots = document.createElement("div");
        dots.className = "flex gap-1 items-center";
        dots.innerHTML =
            '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';

        // Dot animation CSS
        const style = document.createElement("style");
        style.textContent = `
            .dot { width: 6px; height: 6px; border-radius: 9999px; background: #cbd5e1;
                   display: inline-block; opacity: .3; animation: blink 1.2s infinite; }
            .dot:nth-child(2){ animation-delay:.2s; }
            .dot:nth-child(3){ animation-delay:.4s; }
            @keyframes blink{ 0%,80%,100%{opacity:.2;} 40%{opacity:1;} }
        `;
        document.head.appendChild(style);

        bubble.append(label, dots);
        wrap.appendChild(bubble);
        messages.appendChild(wrap);

        messages.scrollTop = messages.scrollHeight;

        return wrap;
    }


    // ✅ Send on Enter
    input?.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    sendBtn?.addEventListener("click", sendMessage);


    // ✅ CSRF Helper
    function getCookie(name) {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop().split(";").shift();
    }

    // ✅ Escape HTML
    function escapeHtml(unsafe) {
        return unsafe.replace(/&/g, "&amp;")
                     .replace(/</g, "&lt;")
                     .replace(/>/g, "&gt;")
                     .replace(/"/g, "&quot;")
                     .replace(/'/g, "&#039;");
    }
});

function deleteChat(convoId) {
    if (!confirm("Delete this chat?")) return;

    fetch(`/delete/${convoId}/`, {
        method: "GET",
        headers: {
            "X-Requested-With": "XMLHttpRequest"
        }
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            // After deleting → redirect back to main chat list
            window.location.href = "/chat/";
        }
    })
    .catch(err => console.error("Delete error:", err));
}

