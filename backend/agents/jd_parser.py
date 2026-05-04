import json
from groq import Groq
from backend.config import GROQ_API_KEY, LLM_MODEL
from backend.logger import logger

client = Groq(api_key=GROQ_API_KEY)

async def parse_jd(job_id: str) -> dict:
    """
    Simulates JD parsing. In a real system, would fetch from DB.
    For this hackathon, we use a smart default / mock.
    """
    # Mock JD for "Full Stack Developer"
    mock_jd = {
        "title": "Full Stack Developer",
        "skills": ["React", "Node.js", "FastAPI", "PostgreSQL", "System Design"],
        "seniority": "Mid-Senior",
        "requirements": "3+ years experience in web development, strong knowledge of async patterns."
    }
    
    logger.info({ "actor": "jd_parser", "action": "parse", "resource_id": job_id, "status": "ok" })
    return mock_jd
