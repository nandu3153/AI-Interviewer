# HireMinds AI — Backend Server

Real-time conversational interview engine powered by FastAPI, Groq (STT/LLM), and gTTS.

## Prerequisites
- Python 3.10+
- A valid Groq API Key (already in `.env`)
- (Optional) Redis (falls back to in-memory if not found)

## How to Run

### 1. Initialize Virtual Environment (One-time)
```powershell
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Start the Server
From the **project root** (`team20` folder):
```powershell
# Set path so backend module is discoverable
$env:PYTHONPATH="."
.\backend\venv\Scripts\python.exe -m backend.main
```

The server will be live at `http://localhost:8000`.

## API & WebSocket
- **Health Check**: `GET /health`
- **WebSocket**: `ws://localhost:8000/ws/interview`

## Features
- **Multi-Agent Pipeline**: Evaluator, Adaptive, Question Generator, Report Generator.
- **Real-Time Streaming**: Low-latency AI voice and text streaming.
- **Fail-Safe**: Automatic fallback to text mode on STT error.