from fastapi import WebSocket, WebSocketDisconnect
from backend.models.schemas import WSMessage, StartInterviewPayload, UserAnswerPayload, UserAudioPayload
from backend.models.context import InterviewContext
from backend.orchestrator.engine import InterviewEngine
from backend.utils.session_store import session_store
from backend.logger import logger
import json

async def interview_websocket_handler(websocket: WebSocket):
    await websocket.accept()
    engine: InterviewEngine = None
    
    try:
        while True:
            data = await websocket.receive_text()
            raw_event = json.loads(data)
            event = WSMessage(**raw_event)
            
            # Event Router
            if event.type == "START_INTERVIEW":
                payload = StartInterviewPayload(**event.payload)
                
                # 1. Create Context
                context = InterviewContext(
                    candidate_id=payload.candidate_id,
                    job_id=payload.job_id,
                    session_id=str(websocket.client), # Real prods use UUID or token
                    mode=payload.mode
                )
                
                # 2. Init Engine
                async def send_wrapper(etype: str, epayload: dict):
                    await websocket.send_json({"type": etype, "payload": epayload})
                
                engine = InterviewEngine(context, send_wrapper)
                await engine.handle_start()
                
            elif event.type == "USER_ANSWER":
                if engine:
                    payload = UserAnswerPayload(**event.payload)
                    await engine.handle_text_answer(payload.text)
                    
            elif event.type == "USER_AUDIO":
                if engine:
                    payload = UserAudioPayload(**event.payload)
                    await engine.handle_audio_answer(payload.audio_chunk)
                    
            elif event.type == "PING":
                await websocket.send_json({"type": "PONG", "payload": {}})

    except WebSocketDisconnect:
        logger.info({ "actor": "websocket_handler", "action": "disconnect", "status": "closed" })
    except Exception as e:
        logger.error({ "actor": "websocket_handler", "action": "error", "status": "failed", "data": { "msg": str(e) } })
        try:
            await websocket.send_json({"type": "ERROR", "payload": {"code": "INTERNAL_ERROR", "message": str(e)}})
        except: pass
