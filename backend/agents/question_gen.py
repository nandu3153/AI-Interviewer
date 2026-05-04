import json
import uuid
from groq import Groq
from backend.config import GROQ_API_KEY, LLM_MODEL
from backend.logger import logger

client = Groq(api_key=GROQ_API_KEY)

async def generate_initial_questions(title: str, skills: list, seniority: str) -> list:
    """
    Generates a bank of 10 questions tailored to the JD.
    """
    prompt = f"""
    Generate 10 technical interview questions for a {seniority} {title} role.
    Target Skills: {', '.join(skills)}
    
    Return ONLY a JSON list of objects:
    [
        {{"question_id": "unique_id", "text": "Question text here", "difficulty": 1-10}},
        ...
    ]
    """
    try:
        completion = client.chat.completions.create(
            model=LLM_MODEL,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"}
        )
        # Handle case where LLM wraps in a key
        data = json.loads(completion.choices[0].message.content)
        questions = data.get("questions", data)
        if not isinstance(questions, list):
            questions = list(data.values())[0] if isinstance(data, dict) else []
            
        logger.info({ "actor": "question_gen", "action": "generate_bank", "status": "ok", "data": { "count": len(questions) } })
        return questions[:10]
    except Exception as e:
        logger.error({ "actor": "question_gen", "action": "generate_bank", "status": "error", "data": { "msg": str(e) } })
        return [{"question_id": str(uuid.uuid4()), "text": f"Tell me about your experience with {skills[0]}", "difficulty": 5}]
