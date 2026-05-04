
````markdown id="hireminds-realtime-voice-interview-prd"
# HireMinds AI — Real-Time Conversational Interview Engine (STT + LLM + TTS)

---

# 1. PURPOSE

## Why this exists

This system enables a **continuous, real-time AI-driven interview experience** where:
- the candidate interacts via **voice or text**
- the system **responds conversationally using speech**
- evaluation happens **invisibly and continuously**

---

## Problem it solves

Traditional AI interview systems:
- are request-response based (slow, unnatural)
- lack conversational continuity
- feel robotic and disconnected
- cannot scale interviewer capacity

This feature solves:

1. Latency problem  
   → replaces blocking REST with streaming WebSocket interaction

2. Experience problem  
   → converts static Q&A into conversational loop

3. Scalability problem  
   → allows simultaneous interviews without human involvement

4. Evaluation gap  
   → integrates real-time scoring + adaptive questioning

---

# 2. INPUTS / OUTPUTS (STRICT SCHEMA)

All communication uses WebSocket event-based messaging.

---

## INPUT EVENTS (CLIENT → SERVER)

### START_INTERVIEW

```json
{
  "type": "START_INTERVIEW",
  "payload": {
    "candidate_id": "string",
    "job_id": "string",
    "mode": "voice | text"
  }
}
````

---

### USER_ANSWER (TEXT)

```json
{
  "type": "USER_ANSWER",
  "payload": {
    "text": "string"
  }
}
```

---

### USER_AUDIO (STREAMED)

```json
{
  "type": "USER_AUDIO",
  "payload": {
    "audio_chunk": "base64_string",
    "sequence": "number"
  }
}
```

Constraints:

* Must support chunked streaming
* Max chunk size enforced (e.g., 256KB)

---

## OUTPUT EVENTS (SERVER → CLIENT)

---

### AI_THINKING

```json
{
  "type": "AI_THINKING",
  "payload": {
    "message": "string"
  }
}
```

---

### AI_TEXT_STREAM (STREAMING)

```json
{
  "type": "AI_TEXT_STREAM",
  "payload": {
    "chunk": "string"
  }
}
```

---

### AI_QUESTION (FINAL)

```json
{
  "type": "AI_QUESTION",
  "payload": {
    "question_id": "string",
    "text": "string"
  }
}
```

---

### AI_AUDIO

```json
{
  "type": "AI_AUDIO",
  "payload": {
    "audio_url": "string"
  }
}
```

---

### PROGRESS_UPDATE

```json
{
  "type": "PROGRESS_UPDATE",
  "payload": {
    "current": "number",
    "total": "number"
  }
}
```

---

### INTERVIEW_COMPLETE

```json
{
  "type": "INTERVIEW_COMPLETE",
  "payload": {
    "report_id": "string"
  }
}
```

---

# 3. DEPENDENCIES

---

## Upstream Dependencies

1. JD Parser Agent
   → provides skills, role, seniority

2. Question Generation Agent
   → provides question bank

3. Candidate Session Service
   → manages session lifecycle

---

## Core Dependencies

1. STT Engine (Whisper or equivalent)
   → converts voice → text

2. LLM Engine (Groq / Gemini / Local LLM)
   → generates conversational responses

3. Evaluator Agent
   → scores responses

4. Adaptive Agent
   → determines next question

5. TTS Engine
   → converts text → audio

---

## Downstream Dependencies

1. Report Generator
   → consumes answers + scores

2. Recruiter Dashboard
   → displays progress + results

3. Analytics System
   → tracks interview performance

---

# 4. FAILURE MODES (CRITICAL)

---

## 1. STT FAILURE

### Cause:

* noisy audio
* silence
* unsupported format

### Detection:

* empty transcription
* low confidence score

### Handling:

* fallback to text input
* retry prompt

---

## 2. LLM LATENCY / FAILURE

### Cause:

* API delay
* model overload

### Detection:

* timeout threshold (>2s initial response)

### Handling:

* send AI_THINKING immediately
* fallback model
* partial streaming if available

---

## 3. TTS FAILURE

### Cause:

* service failure
* invalid text

### Detection:

* missing audio URL
* generation error

### Handling:

* fallback to text-only mode
* log error

---

## 4. WEBSOCKET DISCONNECT

### Cause:

* network drop
* client crash

### Detection:

* heartbeat failure
* connection close event

### Handling:

* resume session using session_id
* persist interview state

---

## 5. AUDIO PLAYBACK FAILURE

### Cause:

* unsupported format
* browser restrictions

### Detection:

* audio.onerror event

### Handling:

* display text fallback
* retry playback

---

## 6. STATE DESYNC

### Cause:

* out-of-order messages
* race conditions

### Detection:

* sequence mismatch
* invalid progress state

### Handling:

* enforce event ordering
* reject invalid transitions

---

# 5. CONSTRAINTS

---

## SYSTEM CONSTRAINTS

* All communication must be WebSocket-based
* No blocking operations in main pipeline
* All agent processing must be asynchronous

---

## UX CONSTRAINTS

* User cannot answer while AI is speaking
* No overlapping audio playback
* AI must respond within perceived latency (<1.5s feedback)

---

## DATA CONSTRAINTS

* No permanent storage of raw audio
* Session data must be recoverable
* All responses must be logged

---

## DESIGN CONSTRAINTS

* Must follow global design system
* Must use reusable UI components
* Must not introduce new styling outside tokens

---

# 6. METRICS (SUCCESS CRITERIA)

---

## PERFORMANCE METRICS

* Time to first AI response < 1.5s
* Full response generation < 3s
* Audio playback delay < 500ms

---

## EXPERIENCE METRICS

* Conversation continuity (no dead gaps > 2s)
* Audio-text sync accuracy
* Drop-off rate during interview

---

## SYSTEM METRICS

* WebSocket stability rate
* STT success rate
* TTS success rate

---

## BUSINESS METRICS

* % of interviews completed
* recruiter satisfaction score
* candidate engagement time

---

# FINAL DIRECTIVE

This system must behave as a real-time conversational engine, not a request-response API. All components must operate asynchronously, stream responses, and maintain state consistency while ensuring a seamless and natural interview experience.

```