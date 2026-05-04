import os
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
PORT = int(os.getenv("PORT", 8000))

# Interview Constraints
MAX_QUESTIONS = 10
LLM_MODEL = "llama-3.3-70b-versatile"
STT_MODEL = "whisper-large-v3"

# WebSocket path
WS_PATH = "/ws/interview"
