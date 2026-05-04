# HireMinds AI 🧠

> **AI-Powered Automated Interview Platform**
> Built for the **Agentica 2.0 Hackathon** — Team 20
> Stack: **Python 3 + FastAPI** (backend) · **React 19 + Vite** (frontend)

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [System Overview](#2-system-overview)
3. [Repository Structure](#3-repository-structure)
4. [Architecture](#4-architecture)
5. [Prerequisites](#5-prerequisites)
6. [Quick Start](#6-quick-start)
   - [Backend Setup](#backend-setup)
   - [Frontend Setup](#frontend-setup)
7. [Environment Variables](#7-environment-variables)
8. [WebSocket Protocol](#8-websocket-protocol)
9. [Design System](#9-design-system)
10. [Dependencies](#10-dependencies)
11. [Known Limitations & Roadmap](#11-known-limitations--roadmap)

---

## 1. Problem Statement

Recruitment processes require multiple interview rounds and significant time from hiring managers and HR teams. Conducting interviews manually for large candidate pools is time-consuming and can delay hiring.

**HireMinds AI** solves this by providing a fully automated AI-powered interviewer that:

- 🎯 Generates **job-role-specific technical questions** from a job description
- 💬 Conducts interviews in **text or voice mode** in real time via WebSocket
- 📊 **Evaluates** each candidate answer with a score (1–10), feedback, and flags
- 🧩 **Adapts question difficulty** based on candidate performance
- 📋 Generates a **final evaluation report** at the end of every session

---

## 2. System Overview

```
┌───────────────────────────────────────────────────────────┐
│                        BROWSER (React)                     │
│  InterviewSession  ←  useInterview hook  ←  Zustand Stores │
│                   ↕ WebSocket (JSON events)                │
├───────────────────────────────────────────────────────────┤
│                  FastAPI WebSocket Server                   │
│   WebSocket Handler → InterviewEngine (Orchestrator)       │
│   ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│   │ JD Parser│  │QuestionGen│  │Evaluator │  │Adaptive  │ │
│   └──────────┘  └──────────┘  └──────────┘  └──────────┘ │
│        ↓              ↓             ↓              ↓       │
│   ┌──────────────────────────────────────────────────────┐ │
│   │        Groq API  (LLaMA 3.3 70B + Whisper)           │ │
│   └──────────────────────────────────────────────────────┘ │
│        ↓ Session persistence                               │
│   ┌─────────────┐  ┌──────────────┐                       │
│   │  Redis      │  │ In-memory    │  (fallback)            │
│   └─────────────┘  └──────────────┘                       │
└───────────────────────────────────────────────────────────┘
```

All interview data flows over a **single WebSocket connection** (`/ws/interview`). There are no REST endpoints beyond the health-check.

---

## 3. Repository Structure

```
team20-main/
├── rules.md                     # Dev rules and architecture mandates
├── style.md                     # Frontend design system guide
├── ProblemStatement.md          # Hackathon problem statement
├── Deliverables.md              # Required deliverable checklist
├── PROJECT_DOCUMENTATION.md    # Full technical documentation
├── test_ws.py                   # Manual WebSocket test script
│
├── backend/
│   ├── main.py                  # FastAPI app + server entry point
│   ├── config.py                # All env config + constants
│   ├── logger.py                # Structured JSON logger
│   ├── requirements.txt         # Python dependencies
│   ├── .env                     # Local env vars (not committed)
│   │
│   ├── agents/                  # AI agents (LLM-backed)
│   │   ├── jd_parser.py         # Parses job description to structured data
│   │   ├── question_gen.py      # Generates question bank from JD
│   │   ├── evaluator.py         # Scores and gives feedback on answers
│   │   ├── adaptive.py          # Pure rule-based difficulty adaptation
│   │   └── report_gen.py        # Consolidates scores into final report
│   │
│   ├── orchestrator/
│   │   └── engine.py            # Interview state machine / controller
│   │
│   ├── services/
│   │   ├── llm.py               # Groq streaming text generation
│   │   ├── stt.py               # Speech-to-text via Groq Whisper
│   │   └── tts.py               # Text-to-speech via gTTS (base64 output)
│   │
│   ├── models/
│   │   ├── context.py           # InterviewContext dataclass
│   │   └── schemas.py           # Pydantic WS message schemas
│   │
│   ├── utils/
│   │   └── session_store.py     # Redis/in-memory session persistence
│   │
│   └── websocket/
│       └── handler.py           # WS connection handler & event router
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── .env                     # Local env vars
    │
    └── src/
        ├── main.jsx             # React app entry point
        ├── App.jsx              # Root component
        │
        ├── constants/
        │   ├── events.js        # Frozen WS event enums, audio constraints
        │   └── theme.js         # All design tokens (colors, fonts, spacing)
        │
        ├── stores/              # Zustand global state (domain-split)
        │   ├── interviewStore.js
        │   ├── uiStore.js
        │   └── sessionStore.js
        │
        ├── services/
        │   ├── websocketService.js  # Singleton WS client (connect/send/reconnect)
        │   └── audioService.js      # AudioRecorder + AudioPlayer classes
        │
        ├── hooks/
        │   ├── useInterview.js      # Main orchestration hook
        │   ├── useAudioPlayer.js    # Plays AI TTS audio
        │   └── useAudioRecorder.js  # Records mic, sends chunks over WS
        │
        ├── components/
        │   ├── Converter.jsx        # Top-level router
        │   ├── ui/                  # Atomic components (Button, Card, Typography…)
        │   └── modules/             # Feature-composed components
        │
        ├── features/
        │   └── interview/
        │       └── InterviewSession.jsx  # Root feature orchestrator page
        │
        └── utils/
            ├── logger.js
            └── audioUtils.js
```

---

## 4. Architecture

```mermaid
flowchart TD
    USER["👤 Candidate (Browser)"]

    subgraph Frontend["Frontend — React + Vite"]
        IS["InterviewSession.jsx\n(Feature Layer)"]
        UI["useInterview() hook"]
        WS_SVC["websocketService.js\n(Singleton)"]
        STR["Zustand Stores\ninterviewStore · uiStore · sessionStore"]
        AUDIO["audioService.js\nAudioRecorder + AudioPlayer"]
        HOOKS["useAudioRecorder\nuseAudioPlayer"]
    end

    subgraph Backend["Backend — FastAPI + Uvicorn"]
        WS_H["websocket/handler.py\n(Event Router)"]
        ENG["orchestrator/engine.py\n(InterviewEngine)"]
        JDP["agents/jd_parser.py"]
        QG["agents/question_gen.py"]
        EV["agents/evaluator.py"]
        AD["agents/adaptive.py"]
        RG["agents/report_gen.py"]
        LLM["services/llm.py\nGroq Stream"]
        STT["services/stt.py\nGroq Whisper"]
        TTS["services/tts.py\ngTTS"]
        SS["utils/session_store.py\nRedis / In-Memory"]
    end

    GROQ["☁️ Groq API\nLLaMA 3.3 70B + Whisper"]
    REDIS["🗄️ Redis"]

    USER -->|"text / mic input"| IS
    IS --> UI
    UI --> WS_SVC
    WS_SVC <-->|"JSON WebSocket"| WS_H
    WS_H --> ENG
    ENG --> JDP --> GROQ
    ENG --> QG --> GROQ
    ENG --> LLM --> GROQ
    ENG --> STT --> GROQ
    ENG --> EV --> GROQ
    ENG --> AD
    ENG --> RG
    ENG --> TTS
    ENG --> SS --> REDIS
    WS_H -->|"server events"| WS_SVC
    WS_SVC --> STR
    STR --> IS
    AUDIO --> HOOKS --> IS
```

---

## 5. Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Python | 3.10+ | Backend runtime |
| Node.js + npm | 18+ | Frontend build |
| Redis | Any | Optional — falls back to in-memory |
| Groq API Key | — | Get one at [console.groq.com](https://console.groq.com) |

---

## 6. Quick Start

### Backend Setup

```powershell
# From project root
cd backend

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate      # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# Create your .env file (see Environment Variables section below)
# Then start the server:
python -m backend.main
# or
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

- Server: `http://localhost:8000`
- WebSocket: `ws://localhost:8000/ws/interview`
- Health check: `GET http://localhost:8000/health` → `{"status":"healthy","engine":"active"}`

---

### Frontend Setup

```powershell
# From project root
cd frontend

# Install dependencies
npm install

# Create your .env file (see Environment Variables section below)
# Then start the dev server:
npm run dev
```

Frontend starts at `http://localhost:5173` (default Vite port).

---

## 7. Environment Variables

### Backend — `backend/.env`

```env
GROQ_API_KEY=gsk_...                   # Required — Groq API key
REDIS_URL=redis://localhost:6379       # Optional — defaults to localhost Redis
LOG_LEVEL=INFO                         # Optional
PORT=8000                              # Optional
```

### Frontend — `frontend/.env`

```env
VITE_WS_URL=ws://localhost:8000/ws/interview  # WebSocket server URL
VITE_CANDIDATE_ID=demo_candidate              # Candidate identifier
VITE_JOB_ID=demo_job                          # Job role identifier
VITE_LOG_ENDPOINT=                            # Optional: remote error logging URL
```

---

## 8. WebSocket Protocol

All messages follow the envelope: `{"type": "...", "payload": {...}}`

### Client → Server

| Type | Payload | When |
|---|---|---|
| `START_INTERVIEW` | `candidate_id`, `job_id`, `mode` | User clicks Start |
| `USER_ANSWER` | `text` | User submits text answer |
| `USER_AUDIO` | `audio_chunk` (base64), `sequence_id` | Each 250ms mic chunk in voice mode |
| `PING` | `{}` | Every 15 seconds (keepalive) |
| `END_INTERVIEW` | `{}` | User ends interview early |

### Server → Client

| Type | Payload | When |
|---|---|---|
| `AI_THINKING` | `message` | Before LLM call or transcription |
| `AI_TEXT_STREAM` | `chunk` | Each token streamed from LLM |
| `AI_QUESTION` | `text`, `question_id` | Final question text after streaming |
| `AI_AUDIO` | `audio_url` | Base64 data URI MP3 of TTS |
| `PROGRESS_UPDATE` | `current`, `total` | After each question is triggered |
| `INTERVIEW_COMPLETE` | `report_id` | After all questions answered |
| `PONG` | `{}` | Response to client PING |
| `ERROR` | `code`, `message` | On server-side failure |

---

## 9. Design System

HireMinds AI uses a **dark-mode premium design** based on the Agentica 2.0 style guide.

### Color Palette

| Role | Color | Hex |
|---|---|---|
| Primary | Purple | `#7353F6` |
| Secondary | Lavender | `#A88BFF` |
| Accent | Sky Blue | `#5CC9F5` |
| Background | Graphite | `#0E0F14` |
| Surface | Dark | `#1f2028` / `#2a2c37` |
| Success | Teal | `#22D3A0` |
| Error | Rose | `#F43F5E` |
| Warning | Amber | `#F59E0B` |

### Typography

| Usage | Font | Weight |
|---|---|---|
| Headings (h1–h3) | Bebas Neue | 400 |
| Body, labels, captions | Montserrat | 400–600 |
| Code | ui-monospace / Consolas | 400 |

### Primary Gradient

`linear-gradient(135deg, #7353F6, #00CCFF)` — used on primary buttons, progress bar fill, logo, and focus indicators.

### Animation

All animations are powered by **Framer Motion** — button hover/tap, progress bar spring, streaming cursor blink, thinking dots bounce, modal slide-in, waveform bars, and status badge pulse ring.

---

## 10. Dependencies

### Backend (`requirements.txt`)

| Package | Version | Purpose |
|---|---|---|
| `fastapi` | 0.111.0 | Web framework + WebSocket support |
| `uvicorn[standard]` | 0.30.1 | ASGI server |
| `python-dotenv` | 1.0.1 | `.env` file loading |
| `pydantic` | 2.7.4 | Request/response validation schemas |
| `groq` | 0.9.0 | Groq API client (LLM + Whisper) |
| `gTTS` | 2.5.1 | Google TTS for AI voice output |
| `httpx` | 0.27.0 | Async HTTP client |
| `redis` | 5.0.4 | Session persistence |
| `python-multipart` | 0.0.9 | Multipart form handling |

### Frontend (`package.json`)

| Package | Version | Purpose |
|---|---|---|
| `react` + `react-dom` | ^19.2.4 | UI framework |
| `zustand` | ^5.0.12 | Lightweight state management |
| `framer-motion` | ^12.38.0 | Animations and transitions |
| `vite` | ^8.0.1 | Build tool + dev server |

---

## 11. Known Limitations & Roadmap

| Area | Current State | Planned Improvement |
|---|---|---|
| JD Parsing | Mock — always returns Full Stack Developer JD | Integrate real job database with dynamic `job_id` lookup |
| Report Generation | Mock — no database persistence | Write to MongoDB, generate PDF reports |
| Session ID | Uses WS client address — not globally unique | Use `crypto.randomUUID()` or JWT tokens |
| CORS | `allow_origins=["*"]` | Lock to specific frontend origin in production |
| Question Difficulty | Computed but not used to filter questions | Filter question bank by difficulty level |
| Authentication | None | Add recruiter auth + candidate token-based access |
| Resume Upload | Not implemented | Parse resume to personalize questions |
| Multi-tenant | Single global session store | Namespace sessions per organization |
| Voice STT | Full audio chunk sent at end | Real-time streaming transcription |
| TTS Quality | gTTS — robotic quality | Upgrade to ElevenLabs or OpenAI TTS |
| Error Recovery | Basic disconnect on most errors | Retry logic for LLM failures, partial session recovery |

---

*HireMinds AI — Agentica 2.0 Hackathon, Team 20 · March 2026*
