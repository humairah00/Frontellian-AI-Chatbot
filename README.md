# Project Title
Frontellian AI Chatbot — Intelligent Personal Companion using Django & GROQ API

# Overview
Frontellian is an intelligent, warm, and elegant AI assistant built using Django + GROQ API.
It can help with:
* Studies & coding
* Content creation
* Planning & productivity
* Emotional & faith-based support
Each signup/login creates a new chat.
Previous chats are saved in Chat History.

# Project Setup (For Group Members)
Please follow these steps before running the project:

1. Download Project Folder
Unzip the FrontellianAIbot.zip file into your VS Code/projects folder.

2.  Create Virtual Environment
Open terminal inside FrontellianAIbot folder:
python -m venv venv

--Activate it:
venv\Scripts\activate

3. Install Dependencies
pip install -r requirements.txt

4. Create .env File
Your .env file must be inside FrontellianAIbot folder.
You must create your own key from:
👉 https://console.groq.com/keys

#  .env file content:

SECRET_KEY=django-secret-key-here
GROQ_API_KEY=your_groq_key_here
DEBUG=True
*  Do NOT share your API keys.
Each member must use their own key.

5. Run Database & Server
python manage.py migrate
python manage.py runserver
Open:
👉 http://127.0.0.1:8000/

# Folder Structure (Important)

FrontellianAIbot/
│── chat/
│   │── templates/chat/      → HTML files
│   │── static/chat/         → CSS, JS files
│   │── models.py            → DB models
│   │── views.py             → Logic + API call
│   │── urls.py              → Routing
│   │── forms.py             → Register form
│
│── frontellian_project/
│   │── settings.py          → Django config
│   │── urls.py
│
│── db.sqlite3               → Database file
│── manage.py                → Django runner
│── requirements.txt         → Install packages
│── .env (create yourself)
│── README.md  ← THIS FILE

 # Group Member Notes
Each member must do:
 Create your own .env
 Create your own Groq API key
 Activate venv every time before running
 Install dependencies using requirements.txt


# Project Title
Frontellian AI Chatbot — Intelligent Personal Companion using Django & GROQ API

# Overview
Frontellian is an intelligent, warm, and elegant AI assistant built using Django + GROQ API.
It can help with:
* Studies & coding
* Content creation
* Planning & productivity
* Emotional & faith-based support
Each signup/login creates a new chat.
Previous chats are saved in Chat History.

# Project Setup (For Group Members)
Please follow these steps before running the project:

1. Download Project Folder
Unzip the FrontellianAIbot.zip file into your VS Code/projects folder.

2.  Create Virtual Environment
Open terminal inside FrontellianAIbot folder:
python -m venv venv

--Activate it:
venv\Scripts\activate

3. Install Dependencies
pip install -r requirements.txt

4. Create .env File
Your .env file must be inside FrontellianAIbot folder.
You must create your own key from:
👉 https://console.groq.com/keys

#  .env file content:

SECRET_KEY=django-secret-key-here
GROQ_API_KEY=your_groq_key_here
DEBUG=True
*  Do NOT share your API keys.
Each member must use their own key.

5. Run Database & Server
python manage.py migrate
python manage.py runserver
Open:
👉 http://127.0.0.1:8000/

# Folder Structure (Important)

FrontellianAIbot/
│── chat/
│   │── templates/chat/      → HTML files
│   │── static/chat/         → CSS, JS files
│   │── models.py            → DB models
│   │── views.py             → Logic + API call
│   │── urls.py              → Routing
│   │── forms.py             → Register form
│
│── frontellian_project/
│   │── settings.py          → Django config
│   │── urls.py
│
│── db.sqlite3               → Database file
│── manage.py                → Django runner
│── requirements.txt         → Install packages
│── .env (create yourself)
│── README.md  ← THIS FILE

 # Group Member Notes
Each member must do:
 Create your own .env
 Create your own Groq API key
 Activate venv every time before running
 Install dependencies using requirements.txt

