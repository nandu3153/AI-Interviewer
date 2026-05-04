import json
from groq import Groq
from backend.config import GROQ_API_KEY, LLM_MODEL
from backend.logger import logger

client = Groq(api_key=GROQ_API_KEY)

async def evaluate_answer(question: str, answer: str) -> dict:
    """
    Evaluator Agent: scores answer 1-10 and provides feedback/flags.
    """
    prompt = f"""
    Evaluate the following technical interview answer.
    Question: {question}
    Candidate Answer: {answer}

    Respond ONLY in JSON format:
    {{
        "score": number (1-10),
        "feedback": "short 1-sentence feedback",
        "flags": ["list of issues like 'too brief', 'incorrect syntax', etc."]
    }}
    """
    try:
        completion = client.chat.completions.create(
            model=LLM_MODEL,
            messages=[{"role": "user", "content": prompt}],
            response_format={"type": "json_object"}
        )
        result = json.loads(completion.choices[0].message.content)
        logger.info({ "actor": "evaluator_agent", "action": "evaluate", "status": "ok", "data": { "score": result.get("score") } })
        return result
    except Exception as e:
        logger.error({ "actor": "evaluator_agent", "action": "evaluate", "status": "error", "data": { "msg": str(e) } })
        return {"score": 5, "feedback": "Could not evaluate.", "flags": []}
