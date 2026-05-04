import json
from typing import Dict, Optional
from backend.models.context import InterviewContext
from backend.logger import logger
import redis

class SessionStore:
    def __init__(self, redis_url: str):
        self.redis_client = None
        try:
            self.redis_client = redis.from_url(redis_url)
            self.redis_client.ping()
            logger.info({ "actor": "SessionStore", "action": "init", "status": "redis_connected" })
        except Exception as e:
            logger.warn({ "actor": "SessionStore", "action": "init", "status": "redis_failed", "data": { "msg": str(e) } })
            self._memory_store: Dict[str, str] = {}

    def save(self, context: InterviewContext):
        data = json.dumps(context.__dict__, default=str)
        if self.redis_client:
            self.redis_client.set(f"session:{context.session_id}", data, ex=3600)  # 1h expiry
        else:
            self._memory_store[context.session_id] = data

    def get(self, session_id: str) -> Optional[InterviewContext]:
        data = None
        if self.redis_client:
            data = self.redis_client.get(f"session:{session_id}")
        else:
            data = self._memory_store.get(session_id)
        
        if not data:
            return None
        
        # Simple hydrator (real prods use TypeAdapter/Model)
        raw = json.loads(data)
        return InterviewContext(**raw)

    def delete(self, session_id: str):
        if self.redis_client:
            self.redis_client.delete(f"session:{session_id}")
        else:
            self._memory_store.pop(session_id, None)

# Global store
from backend.config import REDIS_URL
session_store = SessionStore(REDIS_URL)
