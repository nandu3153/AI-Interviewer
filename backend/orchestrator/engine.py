import asyncio
from typing import Callable, Awaitable
from backend.models.context import InterviewContext
from backend.models.schemas import *
from backend.services.stt import transcribe_audio
from backend.services.llm import stream_llm_response
from backend.services.tts import text_to_speech_base64
from backend.agents.jd_parser import parse_jd
from backend.agents.question_gen import generate_initial_questions
from backend.agents.evaluator import evaluate_answer
from backend.agents.adaptive import adapt_difficulty
from backend.agents.report_gen import generate_final_report
from backend.utils.session_store import session_store
from backend.logger import logger

class InterviewEngine:
    def __init__(self, context: InterviewContext, send_fn: Callable[[str, dict], Awaitable[None]]):
        self.context = context
        self.send = send_fn

    async def handle_start(self):
        """Phase 1: Initialize Interview"""
        await self.send("AI_THINKING", {"message": "Setting up your interview session..."})
        
        # 1. Parse JD
        jd = await parse_jd(self.context.job_id)
        self.context.skills = jd["skills"]
        
        # 2. Generate Bank
        self.context.question_bank = await generate_initial_questions(
            jd["title"], jd["skills"], jd["seniority"]
        )
        
        # 3. Trigger first question
        await self._trigger_next_question()

    async def handle_text_answer(self, text: str):
        """Phase 2: Evaluate & Loop"""
        if not text.strip(): return
        
        # 1. Save to transcript
        self.context.transcript.append({"role": "user", "content": text})
        
        # 2. Evaluate
        current_q = self.context.question_bank[self.context.current_question_index]["text"]
        await self.send("AI_THINKING", {"message": "Great answer! Evaluating..."})
        
        evaluation = await evaluate_answer(current_q, text)
        self.context.evaluations[str(self.context.current_question_index)] = evaluation
        
        # 3. Adapt Difficulty
        self.context.difficulty = adapt_difficulty(self.context.difficulty, evaluation["score"])
        
        # 4. Trigger Next
        self.context.current_question_index += 1
        await self._trigger_next_question()

    async def handle_audio_answer(self, base64_audio: str):
        """Phase 2b: STT then same as Text"""
        await self.send("AI_THINKING", {"message": "Transcribing your voice answer..."})
        text = await transcribe_audio(base64_audio)
        
        if not text:
            await self.send("ERROR", {"code": "STT_FAILURE", "message": "Could not hear you. Falling back to text mode."})
            return
            
        await self.handle_text_answer(text)

    async def _trigger_next_question(self):
        # 1. Check if complete
        if self.context.current_question_index >= len(self.context.question_bank):
            await self._complete_interview()
            return
            
        # 2. Get next Q
        question = self.context.question_bank[self.context.current_question_index]
        
        # 3. Stream Text Response
        # In a real system, we'd use LLM to "say" the question conversationally
        await self.send("AI_THINKING", {"message": ""})
        full_text = ""
        messages = [
            {"role": "system", "content": "You are a professional technical interviewer. Ask the following question in a friendly, conversational way. DO NOT say anything else before or after."},
            {"role": "user", "content": question["text"]}
        ]
        
        async for chunk in stream_llm_response(messages):
            full_text += chunk
            await self.send("AI_TEXT_STREAM", {"chunk": chunk})
            
        # 4. Finalize Question
        await self.send("AI_QUESTION", {"text": full_text, "question_id": question["question_id"]})
        
        # 5. Generate Audio
        audio_url = await text_to_speech_base64(full_text)
        if audio_url:
            await self.send("AI_AUDIO", {"audio_url": audio_url})
            
        # 6. Update Progress
        await self.send("PROGRESS_UPDATE", {
            "current": self.context.current_question_index + 1,
            "total": len(self.context.question_bank)
        })
        
        # 7. Save Session
        session_store.save(self.context)

    async def _complete_interview(self):
        await self.send("AI_THINKING", {"message": "Interview complete! Generating your report..."})
        report_id = await generate_final_report(self.context.evaluations, self.context.candidate_id)
        await self.send("INTERVIEW_COMPLETE", {"report_id": report_id})
        self.context.is_active = False
        session_store.delete(self.context.session_id)
        logger.info({ "actor": "orchestrator", "action": "complete", "resource_id": self.context.session_id })
