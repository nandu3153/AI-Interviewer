from pydantic import BaseModel
from typing import Any, Dict, Optional

class WSMessage(BaseModel):
    type: str
    payload: Dict[str, Any]

# Inbound Payloads
class StartInterviewPayload(BaseModel):
    candidate_id: str
    job_id: str
    mode: str

class UserAnswerPayload(BaseModel):
    text: str


class UserAudioPayload(BaseModel):
    audio_chunk: str  # base64
    sequence_id: int

# Outbound Payloads
class AiThinkingPayload(BaseModel):
    message: str

class AiTextStreamPayload(BaseModel):
    chunk: str

class AiQuestionPayload(BaseModel):
    text: str
    question_id: str

class AiAudioPayload(BaseModel):
    audio_url: str  # base64 data URI
    duration_ms: Optional[int] = None

class ProgressUpdatePayload(BaseModel):
    current: int
    total: int

class InterviewCompletePayload(BaseModel):
    report_id: str

class ErrorPayload(BaseModel):
    code: str
    message: str
