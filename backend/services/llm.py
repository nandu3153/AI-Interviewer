from groq import Groq
from typing import AsyncGenerator, List, Dict
from backend.config import GROQ_API_KEY, LLM_MODEL
from backend.logger import logger

client = Groq(api_key=GROQ_API_KEY)

async def stream_llm_response(messages: List[Dict[str, str]]) -> AsyncGenerator[str, None]:
    """
    Streams output from Groq Llama model for low-latency frontend experience.
    """
    try:
        completion = client.chat.completions.create(
            model=LLM_MODEL,
            messages=messages,
            stream=True,
            temperature=0.7,
            max_tokens=500
        )
        
        for chunk in completion:
            content = chunk.choices[0].delta.content
            if content:
                yield content
                
    except Exception as e:
        logger.error({ "actor": "llm_service", "action": "stream", "status": "error", "data": { "msg": str(e) } })
        yield "An error occurred while generating the response."
