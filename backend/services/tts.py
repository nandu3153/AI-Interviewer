import base64
import io
from gtts import gTTS
from backend.logger import logger

async def text_to_speech_base64(text: str) -> str:
    """
    Converts text to speech using gTTS and returns a base64 Data URI.
    No extra API keys required.
    """
    try:
        if not text or len(text.strip()) == 0:
            return ""
            
        tts = gTTS(text=text, lang='en', slow=False)
        
        # Write to byte buffer
        fp = io.BytesIO()
        tts.write_to_fp(fp)
        fp.seek(0)
        
        # Encode as base64
        audio_b64 = base64.b64encode(fp.read()).decode('utf-8')
        
        # Return as Data URI for browser Audio object compatibility
        data_uri = f"data:audio/mpeg;base64,{audio_b64}"
        
        logger.info({ "actor": "tts_service", "action": "synthesize", "status": "ok", "data": { "len": len(data_uri) } })
        return data_uri
        
    except Exception as e:
        logger.error({ "actor": "tts_service", "action": "synthesize", "status": "error", "data": { "msg": str(e) } })
        return ""
