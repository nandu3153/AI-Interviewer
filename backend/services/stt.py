import base64
import tempfile
import os
from groq import Groq
from backend.config import GROQ_API_KEY, STT_MODEL
from backend.logger import logger

client = Groq(api_key=GROQ_API_KEY)

async def transcribe_audio(base64_audio: str) -> str:
    """
    Converts base64 audio chunk to text using Groq Whisper.
    Expects audio/webm;codecs=opus per PRD.
    """
    try:
        # 1. Decode base64 to temp file
        audio_data = base64.b64decode(base64_audio)
        with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as tmp:
            tmp.write(audio_data)
            tmp_path = tmp.name
        
        # 2. Call Groq STT
        with open(tmp_path, "rb") as audio_file:
            transcription = client.audio.transcriptions.create(
                file=(tmp_path, audio_file.read()),
                model=STT_MODEL,
                response_format="text",
            )
        
        # 3. Cleanup
        os.unlink(tmp_path)
        
        result = str(transcription).strip()
        logger.info({ "actor": "stt_service", "action": "transcribe", "status": "ok", "data": { "len": len(result) } })
        return result
        
    except Exception as e:
        logger.error({ "actor": "stt_service", "action": "transcribe", "status": "error", "data": { "msg": str(e) } })
        return ""
