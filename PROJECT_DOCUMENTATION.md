# HireMinds AI — Complete Project Documentation

> **Project:** `team20-main`
> **Stack:** Python 3 + FastAPI (backend) · React 19 + Vite (frontend)
> **Built for:** Agentica 2.0 Hackathon

---

## Table of Contents

1. [Problem Statement](#1-problem-statement)
2. [System Overview](#2-system-overview)
3. [Repository Structure](#3-repository-structure)
4. [Architecture Diagram](#4-architecture-diagram)
5. [Backend — Deep Dive](#5-backend--deep-dive)
   - 5.1 [Entry Point — `main.py`](#51-entry-point--mainpy)
   - 5.2 [Configuration — `config.py`](#52-configuration--configpy)
   - 5.3 [Structured Logger — `logger.py`](#53-structured-logger--loggerpy)
   - 5.4 [WebSocket Handler — `websocket/handler.py`](#54-websocket-handler--websockethandlerpy)
   - 5.5 [Orchestrator Engine — `orchestrator/engine.py`](#55-orchestrator-engine--orchestratorenginepy)
   - 5.6 [Agents](#56-agents)
   - 5.7 [Services](#57-services)
   - 5.8 [Models](#58-models)
   - 5.9 [Utils — `utils/session_store.py`](#59-utils--utilssession_storepy)
6. [WebSocket Protocol (Message Contract)](#6-websocket-protocol-message-contract)
7. [Frontend — Deep Dive](#7-frontend--deep-dive)
   - 7.1 [Entry Point — `main.jsx` + `App.jsx`](#71-entry-point--mainjsx--appjsx)
   - 7.2 [Constants](#72-constants)
   - 7.3 [Zustand Stores](#73-zustand-stores)
   - 7.4 [Services](#74-services)
   - 7.5 [Hooks](#75-hooks)
   - 7.6 [UI Components (Atoms)](#76-ui-components-atoms)
   - 7.7 [Module Components (Molecules)](#77-module-components-molecules)
   - 7.8 [Feature Layer — `InterviewSession`](#78-feature-layer--interviewsession)
   - 7.9 [Utils](#79-utils)
8. [Design System](#8-design-system)
9. [Data Flow — Full Interview Lifecycle](#9-data-flow--full-interview-lifecycle)
10. [Environment Variables](#10-environment-variables)
11. [How to Run the Project](#11-how-to-run-the-project)
12. [Dependencies](#12-dependencies)
13. [Known Limitations & Future Work](#13-known-limitations--future-work)

---

## 1. Problem Statement

Recruitment processes require multiple interview rounds and significant time from hiring managers and HR teams. Conducting interviews manually for large candidate pools is time-consuming and can delay hiring.

**HireMinds AI** solves this by providing a fully automated AI-powered interviewer that:
- Generates job-role-specific technical questions
- Conducts interviews in **text or voice mode** in real time
- Evaluates each candidate answer with a score (1–10), feedback, and flags
- Adapts question difficulty based on candidate performance
- Generates a final evaluation report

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

---

## 3. Repository Structure

```
team20-main/
├── rules.md                     # Dev rules and architecture mandates
├── style.md                     # Frontend design system guide
├── ProblemStatement.md          # Hackathon problem statement
├── Deliverables.md              # Required deliverable checklist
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
        ├── App.jsx              # Root component → renders Converter
        ├── App.css / index.css  # Global styles + font imports
        │
        ├── constants/
        │   ├── events.js        # Frozen WS event enums, audio constraints
        │   └── theme.js         # All design tokens (colors, fonts, spacing, etc.)
        │
        ├── stores/              # Zustand global state (domain-split)
        │   ├── interviewStore.js  # Question/answer/progress/transcript state
        │   ├── uiStore.js         # Connection status, AI speaking/thinking flags
        │   └── sessionStore.js    # Session ID, candidate ID, reconnect count
        │
        ├── services/
        │   ├── websocketService.js  # Singleton WS client (connect/send/reconnect)
        │   └── audioService.js      # AudioRecorder + AudioPlayer classes
        │
        ├── hooks/
        │   ├── useInterview.js      # Main orchestration hook
        │   ├── useAudioPlayer.js    # Plays AI TTS audio, manages aiSpeaking
        │   └── useAudioRecorder.js  # Records mic, sends chunks over WS
        │
        ├── components/
        │   ├── Converter.jsx        # Top-level router (renders InterviewSession)
        │   ├── ui/                  # Pure atomic components
        │   │   ├── Button.jsx
        │   │   ├── Card.jsx
        │   │   ├── Typography.jsx
        │   │   ├── ProgressBar.jsx
        │   │   ├── StatusBadge.jsx
        │   │   └── WaveformVisualizer.jsx
        │   └── modules/             # Feature-composed components
        │       ├── AnswerInput.jsx
        │       ├── InterviewControls.jsx
        │       ├── MicControl.jsx
        │       ├── QuestionDisplay.jsx
        │       └── TranscriptFeed.jsx
        │
        ├── features/
        │   └── interview/
        │       └── InterviewSession.jsx  # Feature orchestrator page
        │
        └── utils/
            ├── logger.js              # Structured frontend logger
            └── audioUtils.js          # blobToBase64, splitIntoChunks, etc.
```

---

## 4. Architecture Diagram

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

## 5. Backend — Deep Dive

### 5.1 Entry Point — `main.py`

```
backend/main.py
```

**What it does:**

- Creates the `FastAPI` application titled *"HireMinds AI Interview Engine"*
- Adds `CORSMiddleware` with `allow_origins=["*"]` (open for dev; should be restricted in production)
- Registers the single **WebSocket endpoint** at the path defined in `config.WS_PATH` (`/ws/interview`)
- Registers a health-check HTTP `GET /health` endpoint returning `{"status":"healthy","engine":"active"}`
- Runs `uvicorn` on `0.0.0.0:PORT` (default `8000`) when executed directly

**Key design decisions:**
- The server has **no HTTP REST endpoints** beyond health-check — all interview data flows through WebSocket
- CORS is open in development; in production, `allow_origins` should be locked down

---

### 5.2 Configuration — `config.py`

```
backend/config.py
```

All runtime configuration is read from environment variables (via `python-dotenv`):

| Variable | Default | Description |
|---|---|---|
| `GROQ_API_KEY` | *(required)* | API key for Groq (LLM + STT) |
| `REDIS_URL` | `redis://localhost:6379` | Redis connection URL |
| `LOG_LEVEL` | `INFO` | Log verbosity |
| `PORT` | `8000` | Uvicorn listen port |

**Hardcoded constants:**

| Constant | Value | Purpose |
|---|---|---|
| `MAX_QUESTIONS` | `10` | Max interview questions per session |
| `LLM_MODEL` | `llama-3.3-70b-versatile` | Groq LLM model ID |
| `STT_MODEL` | `whisper-large-v3` | Groq Whisper model ID |
| `WS_PATH` | `/ws/interview` | WebSocket route path |

---

### 5.3 Structured Logger — `logger.py`

```
backend/logger.py
```

**`JSONFormatter`** class (extends `logging.Formatter`):
- Formats every log record as a JSON object with fields: `timestamp`, `level`, `logger`, `message`
- Optionally adds `actor`, `action`, `resource_id`, `status` if set on the record
- Adds `exception` field on errors

**`setup_logger(name)`** function:
- Creates a `logging.Logger` with `INFO` level
- Attaches the `JSONFormatter` to a stdout `StreamHandler`
- Disables propagation to avoid duplicate entries

**Global `logger`** instance is exported from `logger.py` and imported everywhere in the backend.

**Log format example:**
```json
{
  "timestamp": "2026-03-27T10:00:00.000000",
  "level": "INFO",
  "logger": "hireminds_backend",
  "message": "...",
  "actor": "orchestrator",
  "action": "complete",
  "resource_id": "session_123",
  "status": "ok"
}
```

---

### 5.4 WebSocket Handler — `websocket/handler.py`

```
backend/websocket/handler.py
```

**Function:** `interview_websocket_handler(websocket: WebSocket)`

This is the **event router** — it accepts the WebSocket connection and listens in an infinite loop for incoming JSON messages. It parses every message as a `WSMessage` (Pydantic model) and routes to the correct `InterviewEngine` method.

**Event routing table:**

| `type` received | Action |
|---|---|
| `START_INTERVIEW` | Parses `StartInterviewPayload`, creates `InterviewContext`, instantiates `InterviewEngine`, calls `engine.handle_start()` |
| `USER_ANSWER` | Parses `UserAnswerPayload`, calls `engine.handle_text_answer(text)` |
| `USER_AUDIO` | Parses `UserAudioPayload`, calls `engine.handle_audio_answer(audio_chunk)` |
| `PING` | Responds with `{"type":"PONG","payload":{}}` |

**Error handling:**
- `WebSocketDisconnect` → logs disconnect cleanly
- Any other `Exception` → logs error, attempts to send `{"type":"ERROR","payload":{"code":"INTERNAL_ERROR","message":"..."}}` to client

**Send wrapper:**
```python
async def send_wrapper(etype: str, epayload: dict):
    await websocket.send_json({"type": etype, "payload": epayload})
```
This closure is passed to `InterviewEngine` so the engine can push events to the client without needing a reference to the WebSocket directly. This keeps the engine decoupled from transport concerns.

---

### 5.5 Orchestrator Engine — `orchestrator/engine.py`

```
backend/orchestrator/engine.py
```

**Class:** `InterviewEngine`

The **central controller** for one interview session. It holds a reference to the `InterviewContext` and a `send_fn` callback. All interview state transitions happen here.

#### Constructor
```python
def __init__(self, context: InterviewContext, send_fn: Callable[[str, dict], Awaitable[None]])
```

#### Methods

**`handle_start()`** — Phase 1: Setup
1. Sends `AI_THINKING` status to client
2. Calls `parse_jd(job_id)` → gets structured JD (title, skills, seniority)
3. Calls `generate_initial_questions(title, skills, seniority)` → builds question bank (10 questions)
4. Calls `_trigger_next_question()` to deliver Q1

**`handle_text_answer(text)`** — Phase 2: Evaluate & Advance
1. Appends answer to `context.transcript`
2. Sends `AI_THINKING` status
3. Calls `evaluate_answer(question, text)` → gets `{score, feedback, flags}`
4. Stores evaluation in `context.evaluations`
5. Calls `adapt_difficulty(current, score)` to adjust future question difficulty
6. Increments `current_question_index`
7. Calls `_trigger_next_question()`

**`handle_audio_answer(base64_audio)`** — Phase 2b: Voice
1. Sends `AI_THINKING` status (transcribing)
2. Calls `transcribe_audio(base64_audio)` → text
3. Falls back to `ERROR` event if transcription fails
4. Otherwise delegates to `handle_text_answer(text)`

**`_trigger_next_question()`** — Internal
1. If all questions answered → `_complete_interview()`
2. Gets next question from bank
3. Streams the conversational rephrasing via `stream_llm_response()` — sends `AI_TEXT_STREAM` chunks per token
4. Sends `AI_QUESTION` with finalized text + question_id
5. Generates TTS audio via `text_to_speech_base64()` → sends `AI_AUDIO` with base64 data URI
6. Sends `PROGRESS_UPDATE` with `{current, total}`
7. Saves session via `session_store.save(context)`

**`_complete_interview()`** — Phase 3: Wrap-up
1. Sends `AI_THINKING` (generating report)
2. Calls `generate_final_report(evaluations, candidate_id)` → returns `report_id`
3. Sends `INTERVIEW_COMPLETE` with report_id
4. Sets `context.is_active = False`
5. Deletes session from store

---

### 5.6 Agents

All agents are under `backend/agents/`. Each is an independent async function that calls the Groq API or applies pure logic.

#### `jd_parser.py` — Job Description Parser

**Function:** `parse_jd(job_id: str) -> dict`

> Currently a **mock** for the hackathon. Returns a fixed JD for "Full Stack Developer".

In production this would fetch from a database using `job_id`. Returns:
```python
{
    "title": "Full Stack Developer",
    "skills": ["React", "Node.js", "FastAPI", "PostgreSQL", "System Design"],
    "seniority": "Mid-Senior",
    "requirements": "..."
}
```

---

#### `question_gen.py` — Question Generator

**Function:** `generate_initial_questions(title, skills, seniority) -> list`

- Sends a prompt to `llama-3.3-70b-versatile` using `response_format={"type": "json_object"}`
- Asks model to generate **10 technical interview questions** for the given role
- Expects JSON: `[{"question_id": "...", "text": "...", "difficulty": 1-10}]`
- Handles LLM quirks where the list may be wrapped in a dictionary key
- Returns at most 10 questions; falls back to a single generic question on error

---

#### `evaluator.py` — Answer Evaluator

**Function:** `evaluate_answer(question: str, answer: str) -> dict`

- Sends question + answer to LLM, asks for a structured evaluation
- Returns: `{"score": 1-10, "feedback": "sentence", "flags": ["issue1", ...]}`
- Falls back to `{"score": 5, "feedback": "Could not evaluate.", "flags": []}` on error
- Score is used by the adaptive agent and final report

---

#### `adaptive.py` — Difficulty Adapter

**Function:** `adapt_difficulty(current_difficulty: int, last_score: int) -> int`

A **pure, rule-based function** (no LLM needed — deliberate design choice for speed and safety):
- Score ≥ 8 → increment difficulty by 1
- Score ≤ 4 → decrement difficulty by 1
- Otherwise → no change
- Result is clamped to `[1, 10]`

This function modifies `context.difficulty` which could be used in future versions to filter which questions from the bank to serve next.

---

#### `report_gen.py` — Report Generator

**Function:** `generate_final_report(evaluations: dict, candidate_id: str) -> str`

> Currently a **mock** for the hackathon.

- Calculates average score from all evaluations
- Generates a `report_id` string of the form `rep_{candidate_id}_{num_answers}`
- In production, would persist the full report to MongoDB or similar and return the document ID

---

### 5.7 Services

#### `services/llm.py` — LLM Streaming

**Function:** `stream_llm_response(messages: List[Dict]) -> AsyncGenerator[str, None]`

- Calls `Groq().chat.completions.create(stream=True, temperature=0.7, max_tokens=500)`
- Yields text chunks (`delta.content`) as they arrive
- Used by the orchestrator to stream AI question text to the frontend token by token, creating a "typing" effect
- Falls back to yielding an error string on exception

---

#### `services/stt.py` — Speech-to-Text

**Function:** `transcribe_audio(base64_audio: str) -> str`

1. Decodes base64 audio string to bytes
2. Writes to a temporary `.webm` file
3. Calls Groq's Whisper API (`whisper-large-v3`) with `response_format="text"`
4. Deletes the temp file
5. Returns the transcribed string (or `""` on failure)

Audio format expected: `audio/webm;codecs=opus` — this matches what the browser's `MediaRecorder` API produces. Sample rate: 16 kHz, mono channel.

---

#### `services/tts.py` — Text-to-Speech

**Function:** `text_to_speech_base64(text: str) -> str`

- Uses `gTTS` (Google Text-to-Speech) — **no extra API key required**
- Converts text to MP3 audio in memory (using `io.BytesIO`)
- Base64-encodes the audio
- Returns a **data URI**: `data:audio/mpeg;base64,{...}`
- This data URI can be directly set as the `src` of an `Audio` element in the browser
- Returns `""` on failure (audio is optional — interview still works without it)

---

### 5.8 Models

#### `models/context.py` — InterviewContext

A Python `@dataclass` representing the full **in-memory state** of one interview session:

| Field | Type | Description |
|---|---|---|
| `candidate_id` | `str` | Candidate identifier |
| `job_id` | `str` | Job role identifier |
| `session_id` | `str` | Unique session key (WS client address) |
| `mode` | `str` | `"text"` or `"voice"` |
| `start_time` | `datetime` | UTC timestamp of session start |
| `is_active` | `bool` | True until interview is complete |
| `current_question_index` | `int` | Which question is being asked (0-based) |
| `total_questions` | `int` | Always 10 |
| `transcript` | `List[Dict]` | Full conversation: `[{role, content}]` |
| `skills` | `List[str]` | Skills extracted from JD |
| `difficulty` | `int` | Current difficulty 1–10 (adjusted by adaptive agent) |
| `evaluations` | `Dict[str, Dict]` | Per-question evaluations keyed by question index |
| `question_bank` | `List[Dict]` | All generated questions |

**`to_dict()`** method serializes the safe subset for persistence.

---

#### `models/schemas.py` — Pydantic Schemas

All WebSocket messages are typed using Pydantic `BaseModel` for validation:

**Inbound (Client → Server):**
- `WSMessage` — envelope: `{type: str, payload: Dict[str, Any]}`
- `StartInterviewPayload` — `{candidate_id, job_id, mode}`
- `UserAnswerPayload` — `{text}`
- `UserAudioPayload` — `{audio_chunk: str (base64), sequence_id: int}`

**Outbound (Server → Client):**
- `AiThinkingPayload` — `{message}`
- `AiTextStreamPayload` — `{chunk}`
- `AiQuestionPayload` — `{text, question_id}`
- `AiAudioPayload` — `{audio_url (data URI), duration_ms?}`
- `ProgressUpdatePayload` — `{current, total}`
- `InterviewCompletePayload` — `{report_id}`
- `ErrorPayload` — `{code, message}`

---

### 5.9 Utils — `utils/session_store.py`

**Class:** `SessionStore`

A **dual-mode persistence layer** that prefers Redis but gracefully falls back to in-memory:

```python
class SessionStore:
    def save(context: InterviewContext)    # JSON-serializes to Redis or dict
    def get(session_id: str)               # Deserializes back to InterviewContext
    def delete(session_id: str)            # Removes session on interview completion
```

- Redis keys: `session:{session_id}` with 1 hour TTL (`ex=3600`)
- If Redis is unavailable on startup, logs a warning and uses an in-memory `dict`

A **global singleton** `session_store` is created at module import time using `REDIS_URL` from config.

---

## 6. WebSocket Protocol (Message Contract)

All WebSocket messages are JSON objects with the shape `{"type": "...", "payload": {...}}`.

### Client → Server

| Type | Payload Fields | When sent |
|---|---|---|
| `START_INTERVIEW` | `candidate_id`, `job_id`, `mode` | User clicks Start |
| `USER_ANSWER` | `text` | User submits text answer |
| `USER_AUDIO` | `audio_chunk` (base64), `sequence_id` | Each 250ms mic chunk in voice mode |
| `PING` | `{}` | Every 15 seconds for keepalive |
| `END_INTERVIEW` | `{}` | User ends interview early |

### Server → Client

| Type | Payload Fields | When sent |
|---|---|---|
| `AI_THINKING` | `message` | Before LLM call or transcription |
| `AI_TEXT_STREAM` | `chunk` | Each token streamed from LLM |
| `AI_QUESTION` | `text`, `question_id` | After streaming finishes — final question text |
| `AI_AUDIO` | `audio_url` | Base64 data URI MP3 of question TTS |
| `PROGRESS_UPDATE` | `current`, `total` | After each question is triggered |
| `INTERVIEW_COMPLETE` | `report_id` | After all questions answered |
| `PONG` | `{}` | Response to client PING |
| `ERROR` | `code`, `message` | On server-side failure |

---

## 7. Frontend — Deep Dive

### 7.1 Entry Point — `main.jsx` + `App.jsx`

**`main.jsx`** bootstraps the React app in StrictMode and mounts into `#root`.

**`App.jsx`** is a thin root that simply renders `<Converter />`.

**`Converter.jsx`** (in `components/`) is a minimal router that renders `<InterviewSession />`. It acts as the top-level routing component (currently single-page; can be extended for multi-page routing).

---

### 7.2 Constants

#### `constants/events.js`

Frozen constant objects for every string used in the WS protocol:

| Exported | Type | Purpose |
|---|---|---|
| `CLIENT_EVENTS` | Object | `START_INTERVIEW`, `USER_ANSWER`, `USER_AUDIO`, `PING`, `END_INTERVIEW` |
| `SERVER_EVENTS` | Object | `AI_THINKING`, `AI_TEXT_STREAM`, `AI_QUESTION`, `AI_AUDIO`, `PROGRESS_UPDATE`, `INTERVIEW_COMPLETE`, `PONG`, `ERROR` |
| `INTERVIEW_MODE` | Object | `VOICE`, `TEXT` |
| `INTERVIEW_STATUS` | Object | `IDLE`, `CONNECTING`, `ACTIVE`, `COMPLETE`, `ERROR` |
| `CONNECTION_STATUS` | Object | `CONNECTING`, `CONNECTED`, `DISCONNECTED`, `RECONNECTING` |
| `AUDIO_CONSTRAINTS` | Object | `MAX_CHUNK_BYTES` (256 KB), `MIME_TYPE` (webm/opus), `SAMPLE_RATE` (16000) |
| `HEARTBEAT_INTERVAL_MS` | number | `15000` (15 seconds) |
| `MAX_RECONNECT_ATTEMPTS` | number | `5` |
| `LLM_FEEDBACK_TIMEOUT_MS` | number | `2000` |

#### `constants/theme.js`

The single source of truth for all visual design tokens:

| Token Group | Key Exports | Values |
|---|---|---|
| `COLORS` | `purple`, `lavender`, `palePurple`, `skyBlue`, surfaces, semantic | `#7353F6`, `#A88BFF`, etc. |
| `GRADIENT` | `primary`, `glow`, `surface` | `linear-gradient(135deg, #7353F6, #00CCFF)` etc. |
| `FONT_FAMILY` | `heading`, `body` | Bebas Neue / Montserrat |
| `FONT_SIZES` | `xs` to `3xl` | 12px → 48px |
| `FONT_WEIGHT` | `regular` to `bold` | 400–700 |
| `SPACING` | `xs` to `3xl` | 4px → 64px |
| `BORDER_RADIUS` | `sm` to `full` | 6px → 9999px |
| `SHADOWS` | `sm` to `glow` | Shadow definitions |
| `STATUS_COLORS` | Per-status | `connected: #22D3A0`, `disconnected: #F43F5E`, etc. |

---

### 7.3 Zustand Stores

The app uses **3 isolated Zustand stores**, following the domain-split principle:

#### `stores/interviewStore.js` — Interview Domain

| State | Type | Description |
|---|---|---|
| `status` | `INTERVIEW_STATUS` | FSM state: idle → connecting → active → complete |
| `mode` | `INTERVIEW_MODE` | text or voice |
| `currentQuestion` | `object\|null` | `{question_id, text}` |
| `streamingText` | `string` | Accumulates `AI_TEXT_STREAM` chunks |
| `answers` | `array` | `[{question_id, text, submitted_at}]` |
| `transcript` | `array` | `[{role, text, timestamp}]` — both AI and user |
| `progress` | `{current, total}` | For ProgressBar |
| `reportId` | `string\|null` | Set on completion |

**Key mutations:**
- `finalizeQuestion(q)` — sets `currentQuestion`, clears `streamingText`, appends AI entry to `transcript`
- `submitAnswer(qId, text)` — appends to `answers` and `transcript` (user entry)
- `complete(reportId)` — sets status = COMPLETE
- `reset()` — full state reset for new interview

**Fine-grained selectors** (e.g., `selectStatus`, `selectProgress`) prevent unnecessary re-renders when unrelated state changes.

---

#### `stores/uiStore.js` — UI Domain

| State | Type | Description |
|---|---|---|
| `connectionStatus` | `CONNECTION_STATUS` | WS connection state |
| `aiThinking` | `boolean` | True while LLM is generating |
| `aiSpeaking` | `boolean` | True while TTS audio is playing |
| `userSpeaking` | `boolean` | True while mic is recording |
| `error` | `{code, message}\|null` | Current error to display |
| `confirmEndOpen` | `boolean` | Controls end-interview modal visibility |

---

#### `stores/sessionStore.js` — Session Domain

| State | Type | Description |
|---|---|---|
| `sessionId` | `string\|null` | Interview session UUID |
| `candidateId` | `string\|null` | Candidate ID |
| `jobId` | `string\|null` | Job ID |
| `reconnectAttempts` | `number` | Current reconnect count |

**Persistence:** Session fields are saved to `sessionStorage` under the key `hireminds_session`. On page reload, the store is rehydrated from `sessionStorage`, enabling reconnect flows without losing identity.

---

### 7.4 Services

#### `services/websocketService.js` — WebSocket Client

A **singleton module-level service** (not a class — the connection is maintained as module-level variables):

**Public API:**
| Method | Description |
|---|---|
| `connect({ onConnect, onDisconnect, onReconnectAttempt })` | Opens WS to `VITE_WS_URL` (default `ws://localhost:8000/ws/interview`) |
| `disconnect()` | Intentionally closes — disables auto-reconnect |
| `send(type, payload)` | Sends `{type, payload}` as JSON; returns bool indicating success |
| `on(eventType, handler)` | Subscribes to a server event; returns unsubscribe function |
| `off(eventType, handler)` | Removes handler |
| `isConnected()` | Returns true if socket is OPEN |

**Internal behavior:**
- **Heartbeat:** Sends `PING` every 15 seconds (`HEARTBEAT_INTERVAL_MS`); ignores `PONG`
- **Auto-reconnect:** Uses **exponential backoff** (`min(1000 * 2^n, 30000)ms`) up to 5 attempts (`MAX_RECONNECT_ATTEMPTS`)
- **Event dispatch:** Maintains a `Map<eventType, Set<handler>>` — dispatches to all handlers for each incoming event type
- **Error safety:** Handler exceptions are caught and logged without crashing the connection

WS URL from env: `VITE_WS_URL` (falls back to `ws://localhost:8000/ws/interview`)

---

#### `services/audioService.js` — Audio I/O

**`AudioRecorder` class:**
- Requests microphone via `navigator.mediaDevices.getUserMedia()` with noise suppression + echo cancellation
- Uses `MediaRecorder` to emit audio chunks every **250ms**
- Selects best supported MIME type (prefers `audio/webm;codecs=opus`)
- Converts each chunk to base64 via `blobToBase64()`
- Splits oversized chunks (>256 KB) via `splitIntoChunks()`
- Calls `onChunk(base64, sequenceId)` callback for each chunk
- Sets up a `Web Audio API` **analyser node** to calculate live amplitude (0–1 normalized) for the waveform visualizer
- Properly cleans up stream tracks and AudioContext on `stop()`

**`AudioPlayer` class:**
- Plays audio from any URL (including base64 data URIs)
- Calls `onStart()` when playback begins
- Calls `onEnd()` when playback finishes OR on error (ensures UI is never blocked)
- Stops previous audio before starting new
- Handles browser autoplay policy rejection gracefully

---

### 7.5 Hooks

#### `hooks/useInterview.js` — Main Orchestration Hook

The **bridge** between `websocketService` and all Zustand stores. Called once by `InterviewSession`.

**On mount (one-time effect):**
Registers handlers for all `SERVER_EVENTS`:

| Server Event | Store Action |
|---|---|
| `AI_THINKING` | `setAiThinking(true)` |
| `AI_TEXT_STREAM` | `appendStreamChunk(chunk)`, `setAiThinking(false)` |
| `AI_QUESTION` | `finalizeQuestion(payload)`, `setAiThinking(false)` |
| `AI_AUDIO` | Sets `pendingAudioUrl` in `interviewStore` (picked up by `useAudioPlayer`) |
| `PROGRESS_UPDATE` | `setProgress({current, total})` |
| `INTERVIEW_COMPLETE` | `completeInterview(report_id)`, clears AI states |
| `ERROR` | `setError({code, message})` |

Uses a `registeredRef` to prevent double-registration in React StrictMode.

**Exported actions:**

- **`startInterview(mode)`** — Sets status to CONNECTING, calls `websocketService.connect()`, on open sends `START_INTERVIEW` WS message, sets status to ACTIVE. Handles reconnect callbacks.
- **`submitTextAnswer(text)`** — Gets current question from store, records answer, sends `USER_ANSWER` WS message.
- **`endInterview()`** — Disconnects WS, resets all interview state.

---

#### `hooks/useAudioPlayer.js`

- Creates a single `AudioPlayer` instance (lazy, via ref)
- Subscribes to `interviewStore.pendingAudioUrl` using `zustand.subscribe()` (bypasses React render)
- When a new URL arrives: clears `pendingAudioUrl`, calls `player.play(url)`
- `play()` triggers `setAiSpeaking(true)` on start and `setAiSpeaking(false)` on end/error
- `stop()` exported for emergency stop on unmount

---

#### `hooks/useAudioRecorder.js`

- Creates a single `AudioRecorder` instance (lazy, via ref); provides mic recording in voice mode
- **`start()`** — Blocked if `aiSpeaking` is true (prevents speaking over AI); requests mic permission; starts `AudioRecorder`; sets `userSpeaking(true)`
- **`stop()`** — Stops recorder, resets amplitude, sets `userSpeaking(false)`
- **Auto-stops** if `aiSpeaking` becomes true while recording (avoids overlap)
- Returns `{isRecording, amplitude, start, stop}` to the `MicControl` component

---

### 7.6 UI Components (Atoms)

All in `components/ui/`. These are **pure, memoized, variant-driven** components with no business logic. All styled via JS objects using design tokens from `constants/theme.js`.

#### `Button.jsx`

Variants: `primary` (gradient), `secondary` (pale purple), `ghost` (transparent), `danger` (red), `outline` (bordered purple)
Sizes: `sm`, `md`, `lg`
Props: `variant`, `size`, `loading`, `disabled`, `fullWidth`, `onClick`, `type`, `id`, `style`
- Uses `framer-motion` for `whileHover` (scale 1.02) and `whileTap` (scale 0.96) animations
- Shows a spinning SVG when `loading=true`
- Disabled at 42% opacity with `cursor: not-allowed`

#### `Card.jsx`

Variants: `default` (dark surface), `interactive` (pointer + hover lift), `glass` (frosted glass via `backdropFilter`), `elevated` (raised dark surface)
Padding: `none`, `sm`, `md`, `lg`
- Interactive cards get `whileHover: { y: -2, borderColor: purple }` via framer-motion
- Forwards `onClick` and sets appropriate `role="button"` + `tabIndex` for accessibility

#### `Typography.jsx`

Headings using **Bebas Neue** (`weight 400`, wide letter-spacing).
Body/labels using **Montserrat**.
Variants: `h1`, `h2`, `h3`, `body`, `caption`, `label`, `code`
- Tag is auto-selected by variant (`h1→<h1>`, `body→<p>`, `caption/label→<span>`, `code→<code>`)
- `gradient` prop applies the purple→blue gradient via `WebkitBackgroundClip: text`
- All styles come from `STYLE_MAP` using tokens from `constants/theme.js`

#### `ProgressBar.jsx`

- Accepts `{current, total}` props
- Calculates percentage: `Math.round((current / total) * 100)`
- Animated fill via `framer-motion` spring (`stiffness: 80, damping: 18`)
- Fill gradient: purple → sky blue with purple glow
- Shows `Q{current} of {total}` label
- Has ARIA `role="progressbar"` attributes

#### `StatusBadge.jsx`

- Displays connection/AI state with a color-coded pill badge
- Statuses: `connected`, `connecting`, `reconnecting`, `disconnected`, `thinking`, `speaking`, `listening`, `idle`
- Colors from `STATUS_COLORS` in `theme.js`
- Active statuses get a **pulsing ring** animation via framer-motion (`scale: [1, 1.8, 1]`)

#### `WaveformVisualizer.jsx`

- Renders 20 animated bars as an audio waveform visualization
- When `active=false`: bars are flat (8% height)
- When `active=true`: bars animate with sine-wave-based heights driven by the `amplitude` prop (0–1)
- Each bar has a staggered animation delay (`i * 0.025s`) for natural-looking wave effect
- Uses `willChange: transform` for GPU acceleration
- `aria-hidden="true"` — purely decorative

---

### 7.7 Module Components (Molecules)

These combine UI atoms and read from Zustand stores. No API calls.

#### `AnswerInput.jsx`

- A `<textarea>` for typing answers in text mode
- Max 2000 characters with a live char counter
- Disabled when: AI is speaking, AI is thinking, no current question, or interview not active
- Border changes color based on state (purple when typing, red when over limit)
- Resets automatically when a new question arrives (tracks `question_id` via a ref to avoid re-render cascade)
- `Ctrl+Enter` (or `Cmd+Enter`) submits the answer
- Calls `onSubmit(text)` prop function on submit

#### `InterviewControls.jsx`

- Shows the `StatusBadge` for connection status
- In **IDLE state**: renders "Start Interview (Text)" and "Start Interview (Voice)" buttons
- In **ACTIVE state**: renders a red "End Interview" button
- When End is clicked: shows a **confirmation modal** (animated with framer-motion) with Cancel and Confirm buttons
- Shows dismissible animated error banner from `uiStore.error`
- The modal uses a fixed-position semi-transparent backdrop with `backdropFilter: blur(4px)`

#### `MicControl.jsx`

- Push-to-talk button for voice mode
- Shows a `WaveformVisualizer` reflecting live mic amplitude from `useAudioRecorder`
- 64×64 circular button:
  - Idle: purple→cyan gradient, purple glow
  - Recording: red gradient, red glow
  - Disabled: muted gray, no hover
- Button icon toggles between mic and stop square icons via animated `AnimatePresence`
- Blocked when `aiSpeaking` is true

#### `QuestionDisplay.jsx`

- Shows the current AI question with a typing cursor while streaming
- Three states via `AnimatePresence`:
  1. **Thinking** (no text yet): Animated three-dot indicator (`ThinkingDots`)
  2. **Streaming/Final text**: Shows `streamingText` or `question.text` with a blinking cursor during stream
  3. **Empty**: Shows placeholder italic message
- Reads `currentQuestion` and `streamingText` from `interviewStore`; `aiThinking` from `uiStore`
- The `ThinkingDots` component animates 3 dots with staggered bounce using framer-motion

#### `TranscriptFeed.jsx`

- Scrollable conversation log showing all AI and user turns
- Auto-scrolls to the bottom when transcript length changes
- Renders at most 200 entries (`MAX_VISIBLE`) for performance
- Each entry (`TranscriptEntry`) is:
  - AI: purple-tinted card, left-aligned speech bubble corners
  - User: blue-tinted card, right-aligned speech bubble corners
  - Shows role emoji, timestamp formatted to HH:MM
- All entries animated in with `{opacity: 0, y: 12} → {opacity: 1, y: 0}`
- Both `TranscriptFeed` and `TranscriptEntry` are `React.memo()`'d

---

### 7.8 Feature Layer — `InterviewSession`

```
features/interview/InterviewSession.jsx
```

The **root feature orchestrator** for the interview UI. It wires everything together.

**What it does:**
1. Calls `useInterview()` to get `{startInterview, submitTextAnswer, endInterview}`
2. Calls `useAudioPlayer()` — mounts audio playback subscription
3. Reads `status`, `mode`, `progress`, `reportId` from their respective stores via selectors
4. Derives boolean flags: `isIdle`, `isActive`, `isComplete`, `isVoiceMode`

**Rendering logic:**
```
if (isComplete)     → CompletionScreen
else:
  ├── InterviewControls   (always)
  ├── ProgressBar         (when active + questions loaded)
  ├── QuestionDisplay     (when idle or active)
  └── if active:
       ├── if voice mode → MicControl
       └── if text mode  → AnswerInput
  └── TranscriptFeed      (always, self-hides when empty)
```

**CompletionScreen** (inner component):
- Shows animated  with `scale: [1, 1.1, 1]` loop
- Shows report ID in a `<code>` styled Typography component
- "Start New Interview" button that resets state

**Page layout:**
- Dark background gradient: `#0E0F14 → #16171d → #1a1b24`
- Max width 760px, centered
- Header: HireMinds AI logo + name + tagline
- All transitions via `AnimatePresence mode="wait"` for smooth state switches

**Env vars:**
- `VITE_CANDIDATE_ID` (default: `demo_candidate`)
- `VITE_JOB_ID` (default: `demo_job`)

---

### 7.9 Utils

#### `utils/logger.js`

Production-safe structured logger. In **development**: logs JSON to console. In **production**: suppresses `debug`, and POSTs `error` level entries to `VITE_LOG_ENDPOINT` (fire-and-forget, never blocks render).

Log format:
```json
{
  "timestamp": "2026-03-27T...",
  "level": "info",
  "actor": "useInterview",
  "action": "START_INTERVIEW",
  "resource_id": "demo_job",
  "status": "ok"
}
```

#### `utils/audioUtils.js`

| Function | Description |
|---|---|
| `blobToBase64(blob)` | FileReader-based Blob → base64 string (strips data URL prefix) |
| `base64ToBlob(base64, mimeType)` | Reverses base64 → Blob |
| `splitIntoChunks(blob, maxBytes)` | Splits large blobs into 256 KB chunks |
| `createRevokedBlobUrl(blob, ms)` | Creates object URL and auto-revokes after timeout |
| `getSupportedMimeType()` | Detects best supported audio MIME type for current browser |

---

## 8. Design System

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
| Headings (h1, h2, h3) | Bebas Neue | 400 |
| Body, labels, captions | Montserrat | 400–600 |
| Code | ui-monospace / Consolas | 400 |

### Primary Gradient

`linear-gradient(135deg, #7353F6, #00CCFF)` — used on primary buttons, progress bar fill, logo, focus indicators.

### Animation Library

**Framer Motion** is used throughout for:
- Page transitions (`AnimatePresence`)
- Button hover/tap scale effects
- Progress bar spring animation
- Streaming cursor blink
- Thinking dots bounce
- Modal slide-in with spring
- Waveform bar animation
- Status badge pulse ring
- Completion screen entrance

---

## 9. Data Flow — Full Interview Lifecycle

```
1. USER clicks "Start Interview (Text)"
   → InterviewControls.handleStartText()
   → useInterview.startInterview("text")
   → websocketService.connect()
   → WS open → send START_INTERVIEW {candidate_id, job_id, mode}
   → uiStore.connectionStatus = CONNECTED
   → interviewStore.status = ACTIVE

2. BACKEND receives START_INTERVIEW
   → handler.py creates InterviewContext
   → InterviewEngine.handle_start()
   → jd_parser.parse_jd() → JD data
   → question_gen.generate_initial_questions() → 10 questions
   → engine._trigger_next_question() for Q1:
      → Grooms conversational question via LLM stream
      → Sends AI_TEXT_STREAM (chunks) → AI_QUESTION → AI_AUDIO → PROGRESS_UPDATE

3. FRONTEND receives stream
   → AI_TEXT_STREAM: interviewStore.appendStreamChunk(chunk)
   → QuestionDisplay shows streaming text with blinking cursor
   → AI_QUESTION: interviewStore.finalizeQuestion(q), transcript += AI entry
   → AI_AUDIO: interviewStore.pendingAudioUrl = url
   → useAudioPlayer picks up URL, AudioPlayer.play() fires
   → uiStore.aiSpeaking = true → all inputs disabled
   → Audio ends → uiStore.aiSpeaking = false → inputs re-enabled
   → PROGRESS_UPDATE: interviewStore.progress = {1, 10}

4. USER types answer and submits
   → AnswerInput.handleSubmit()
   → useInterview.submitTextAnswer(text)
   → interviewStore.submitAnswer(qId, text) → transcript += user entry
   → websocketService.send(USER_ANSWER, {text})

5. BACKEND receives USER_ANSWER
   → engine.handle_text_answer(text)
   → evaluator.evaluate_answer(q, answer) → {score, feedback, flags}
   → adaptive.adapt_difficulty(current, score)
   → question_index++
   → _trigger_next_question() for Q2… (repeat)

6. After Q10 is answered
   → engine._complete_interview()
   → report_gen.generate_final_report() → report_id
   → sends INTERVIEW_COMPLETE {report_id}
   → session_store.delete(session_id)

7. FRONTEND receives INTERVIEW_COMPLETE
   → interviewStore.complete(report_id)
   → interviewStore.status = COMPLETE
   → InterviewSession renders CompletionScreen with report_id
```

---

## 10. Environment Variables

### Backend `.env`

```env
GROQ_API_KEY=gsk_...         # Required — Groq API key
REDIS_URL=redis://localhost:6379  # Optional — defaults to localhost Redis
LOG_LEVEL=INFO                    # Optional
PORT=8000                         # Optional
```

### Frontend `.env`

```env
VITE_WS_URL=ws://localhost:8000/ws/interview  # WebSocket server URL
VITE_CANDIDATE_ID=demo_candidate              # Candidate identifier
VITE_JOB_ID=demo_job                          # Job role identifier
VITE_LOG_ENDPOINT=                            # Optional: remote error logging URL
```

---

## 11. How to Run the Project

### Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- Redis (optional — falls back to in-memory if unavailable)
- A Groq API key from [console.groq.com](https://console.groq.com)

### Backend

```powershell
# From project root
cd backend

# Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate      # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# Create .env file (see Environment Variables section)
# Then run:
python -m backend.main
# or
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

Server starts at `http://localhost:8000`. WebSocket at `ws://localhost:8000/ws/interview`.

Health check: `GET http://localhost:8000/health`

### Frontend

```powershell
# From project root
cd frontend

# Install dependencies
npm install

# Create .env file (see Environment Variables section)
# Then run dev server:
npm run dev
```

Frontend starts at `http://localhost:5173` (default Vite port).

---

## 12. Dependencies

### Backend (`requirements.txt`)

| Package | Version | Purpose |
|---|---|---|
| `fastapi` | 0.111.0 | Web framework + WebSocket support |
| `uvicorn[standard]` | 0.30.1 | ASGI server |
| `python-dotenv` | 1.0.1 | `.env` file loading |
| `pydantic` | 2.7.4 | Request/response validation schemas |
| `groq` | 0.9.0 | Groq API client (LLM + Whisper) |
| `gTTS` | 2.5.1 | Google TTS for AI voice output |
| `httpx` | 0.27.0 | Async HTTP client (used by dependencies) |
| `redis` | 5.0.4 | Session persistence |
| `python-multipart` | 0.0.9 | Multipart form handling |

### Frontend (`package.json`)

| Package | Version | Purpose |
|---|---|---|
| `react` + `react-dom` | ^19.2.4 | UI framework |
| `zustand` | ^5.0.12 | Lightweight state management |
| `framer-motion` | ^12.38.0 | Animations and transitions |
| `vite` | ^8.0.1 | Build tool + dev server |
| `tailwindcss` | ^4.2.2 | (Installed but not actively used — styles are JS-based tokens) |

---

## 13. Known Limitations & Future Work

| Area | Current State | Improvement |
|---|---|---|
| JD Parsing | Mock — always returns Full Stack Developer JD | Integrate real job database with dynamic job_id lookup |
| Report Generation | Mock — no database persistence, report_id is ephemeral | Write to MongoDB, generate PDF reports |
| Session ID | Uses WS client address string — not globally unique | Use `crypto.randomUUID()` or JWT token |
| CORS | `allow_origins=["*"]` | Lock to specific frontend origin in production |
| Question Difficulty | Difficulty level computed but not used to filter questions | Filter question bank by difficulty level |
| Authentication | None | Add recruiter authentication, candidate token-based access |
| Resume Upload | Not implemented | Parse uploaded resume to personalize questions |
| Multi-tenant | Single global session store | Namespace sessions per organization |
| Voice Mode STT | Full audio sent at end of chunk sequence | Real-time streaming transcription |
| TTS Quality | gTTS (Google) — robotic quality | Upgrade to ElevenLabs or OpenAI TTS for natural voice |
| Error Recovery | Basic — disconnects on most errors | Add retry logic for LLM failures, partial session recovery |

---

*Generated: March 2026 — HireMinds AI, Agentica 2.0 Hackathon, Team 20*
