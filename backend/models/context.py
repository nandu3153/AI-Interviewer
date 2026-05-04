from dataclasses import dataclass, field
from typing import List, Dict, Optional
from datetime import datetime

@dataclass
class InterviewContext:
    candidate_id: str
    job_id: str
    session_id: str
    mode: str  # "text" or "voice"
    start_time: datetime = field(default_factory=datetime.utcnow)
    
    # State flags
    is_active: bool = True
    current_question_index: int = 0
    total_questions: int = 10
    
    # Conversation history
    # List of {"role": "ai"|"user", "content": str, "timestamp": str}
    transcript: List[Dict[str, str]] = field(default_factory=list)
    
    # Structured data
    skills: List[str] = field(default_factory=list)
    difficulty: int = 5  # 1-10 scale
    
    # Answers and Evaluations
    # {question_id: {"question": str, "answer": str, "score": int, "feedback": str}}
    evaluations: Dict[str, Dict] = field(default_factory=dict)
    
    # Question Bank
    # List of {"question_id": str, "text": str}
    question_bank: List[Dict[str, str]] = field(default_factory=list)

    def to_dict(self) -> Dict:
        return {
            "candidate_id": self.candidate_id,
            "job_id": self.job_id,
            "session_id": self.session_id,
            "mode": self.mode,
            "current_question_index": self.current_question_index,
            "total_questions": self.total_questions,
            "skills": self.skills,
            "difficulty": self.difficulty,
            "is_active": self.is_active
        }
