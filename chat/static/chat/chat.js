// Frontellian Chat Frontend — Interactive Chat + Greeting Transition

const apiUrl = "/api/message/";

document.addEventListener("DOMContentLoaded", () => {

    const sendBtn = document.getElementById("sendBtn");
    const input = document.getElementById("messageInput");
    const messages = document.getElementById("messages");
    const chatSection = document.getElementById("chatSection");
    const greeting = document.getElementById("greeting");

    const micBtn = document.getElementById("micBtn");

    // ================= AUTO RESIZE INPUT =================
    function autoSize(){
        input.style.height = "auto";
        input.style.height = Math.min(120, input.scrollHeight) + "px";
    }
    input.addEventListener("input", autoSize);

// ===== AI VOICE =====

let aiVoiceEnabled = true;

function speakReply(text){

    if(!aiVoiceEnabled) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang = "en-US";

    speech.rate = 1;
    speech.pitch = 1;
    speech.volume = 1;

    // better voice selection
    const voices = window.speechSynthesis.getVoices();

    const preferredVoice =
        voices.find(v => v.name.includes("Google UK English Female")) ||
        voices.find(v => v.name.includes("Samantha")) ||
        voices.find(v => v.name.includes("Female")) ||
        voices[0];

    if(preferredVoice){
        speech.voice = preferredVoice;
    }

    window.speechSynthesis.speak(speech);
}

// ===== MIC SPEECH INPUT =====

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = new SpeechRecognition();

recognition.continuous = false;
recognition.interimResults = true;
recognition.lang = "en-US";

// MIC CLICK
micBtn.addEventListener("click", () => {

    recognition.start();
});

// LISTEN START
recognition.onstart = () => {

    micBtn.classList.add("active");
};

// LISTEN END
recognition.onend = () => {

    micBtn.classList.remove("active");
};

// SPEECH RESULT
recognition.onresult = (event) => {

    let transcript = "";

    for(let i = event.resultIndex; i < event.results.length; i++){
        transcript += event.results[i][0].transcript;
    }

    input.value = transcript;

    autoSize();

    // OPTIONAL AUTO SEND
    if(event.results[0].isFinal){
        sendMessage();
    }
};

    // ================= SCROLL =================
    function scrollToBottom(){
        messages.scrollTop = messages.scrollHeight;
    }

    // ================= ADD USER / AI MESSAGE =================
    function appendBubble(role, text){
        const wrap = document.createElement("div");
        wrap.className = "flex " + (role === "user" ? "justify-end" : "justify-start");

        const bubble = document.createElement("div");

        bubble.className =
            role === "user"
            ? "max-w-[75%] rounded-2xl px-4 py-3 bg-gradient-to-br from-[#7c5cff] to-[#6e4aff] text-white shadow-lg"
            : "max-w-[75%] rounded-2xl px-4 py-3 bg-[rgba(255,255,255,0.05)] backdrop-blur-md text-white border border-white/10";

        const label = document.createElement("div");
        label.className = "text-xs mb-1 opacity-60";
        label.textContent = role === "user" ? "You" : "Frontellian";

        const content = document.createElement("div");
        content.innerHTML = formatMessage(text);

        if(role === "assistant") bubble.appendChild(label);
        bubble.appendChild(content);

        wrap.appendChild(bubble);
        messages.appendChild(wrap);

        scrollToBottom();
    }

    // ================= TYPING =================
    function showTyping(){
        const wrap = document.createElement("div");
        wrap.className = "flex justify-start";
        wrap.id = "typing";

        const bubble = document.createElement("div");
        bubble.className = "px-4 py-3 rounded-2xl bg-[rgba(255,255,255,0.05)] backdrop-blur-md border border-white/10";

        bubble.innerHTML = `
            <div style="display:flex;gap:6px">
                <span class="dot"></span>
                <span class="dot"></span>
                <span class="dot"></span>
            </div>
        `;

        wrap.appendChild(bubble);
        messages.appendChild(wrap);

        scrollToBottom();
    }

    function removeTyping(){
        const t = document.getElementById("typing");
        if(t) t.remove();
    }

    // ================= STREAM RESPONSE =================
    function streamMessage(text){

        const wrap = document.createElement("div");
        wrap.className = "flex justify-start";

        const bubble = document.createElement("div");
        bubble.className = "max-w-[75%] rounded-2xl px-4 py-3 bg-[rgba(255,255,255,0.05)] backdrop-blur-md border border-white/10 text-white";

        const label = document.createElement("div");
        label.className = "text-xs mb-1 opacity-60";
        label.textContent = "Frontellian";

        const content = document.createElement("div");

        bubble.appendChild(label);
        bubble.appendChild(content);
        wrap.appendChild(bubble);
        messages.appendChild(wrap);

        const formatted = formatMessage(text);

let i = 0;

function type(){

    if(i < formatted.length){

        content.innerHTML = formatted.substring(0, i);

        i++;

        scrollToBottom();

        setTimeout(type, 2);
    }
}

type();
    }

    // ================= SEND MESSAGE =================
    async function sendMessage(){
        
        window.speechSynthesis.cancel();

        const text = input.value.trim();
        if(!text) return;

        // hide greeting
        if(greeting && !chatSection.classList.contains("shown")){
            greeting.classList.add("hidden");
            chatSection.classList.remove("hidden");
            chatSection.classList.add("shown");
        }

        appendBubble("user", text);

        input.value = "";
        autoSize();

        showTyping();

        try{
            const res = await fetch(apiUrl,{
                method:"POST",
                headers:{
                    "Content-Type":"application/json",
                    "X-CSRFToken": getCookie("csrftoken"),
                },
                body: JSON.stringify({
                    message:text,
                    conversation_id: document.getElementById("conversationId").value
                })
            });

            const data = await res.json();

            removeTyping();

            const aiReply = data.reply || "Something went wrong.";

            streamMessage(aiReply);

// 🔊 SPEAK AI RESPONSE
            const cleanText = aiReply
            .replace(/\*\*/g, "")
            .replace(/#/g, "")
            .replace(/```/g, "");

            speakReply(cleanText);

        }catch(err){
            removeTyping();
            appendBubble("assistant","⚠️ Server error, My Person.");
        }
    }

    // ================= EVENTS =================
    input.addEventListener("keydown", (e)=>{
        if(e.key === "Enter" && !e.shiftKey){
            e.preventDefault();
            sendMessage();
        }
    });

    sendBtn.addEventListener("click", sendMessage);

    // ================= HELPERS =================
    function getCookie(name){
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if(parts.length === 2) return parts.pop().split(";").shift();
    }

    function escapeHtml(text){
        return text.replace(/&/g,"&amp;")
                   .replace(/</g,"&lt;")
                   .replace(/>/g,"&gt;");
    }

function formatMessage(text){

    // Escape HTML
    text = escapeHtml(text);

    // Split into paragraphs
    const paragraphs = text.split("\n\n");

    let formatted = "";

    paragraphs.forEach(paragraph => {

        // Detect numbered list
        if(/^\d+\./m.test(paragraph)){

            const lines = paragraph.split("\n");

            formatted += `<div class="ai-list">`;

            lines.forEach(line => {

                if(line.trim() !== ""){

                    formatted += `
                        <div class="ai-point">
                            ${line}
                        </div>
                    `;
                }
            });

            formatted += `</div>`;

        }else{

            formatted += `
                <p class="ai-paragraph">
                    ${paragraph}
                </p>
            `;
        }
    });

    // Line breaks
    formatted = formatted.replace(/\n/g, "<br>");

    // Bold markdown
    formatted = formatted.replace(
        /\*\*(.*?)\*\*/g,
        "<strong>$1</strong>"
    );

    return formatted;
}

function beautifySavedMessages() {

    const aiMessages = document.querySelectorAll(".formatted-ai");

    aiMessages.forEach(msg => {

        let text = msg.innerHTML;

        // bold
        text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

        // numbered points
        text = text.replace(
            /(\d+\.\s.*?)(?=(\d+\.\s)|$)/gs,
            '<div class="ai-point">$1</div>'
        );

        // paragraphs
        text = text.replace(/\n\n/g, "<br><br>");

        msg.innerHTML = text;
    });
}
beautifySavedMessages();

});
