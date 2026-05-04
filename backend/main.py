import uvicorn
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from backend.websocket.handler import interview_websocket_handler
from backend.config import PORT, WS_PATH
from backend.logger import logger

app = FastAPI(title="HireMinds AI Interview Engine")

# CORS middleware (primarily for HTTP)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# WebSocket Router
@app.websocket(WS_PATH)
async def websocket_endpoint(websocket: WebSocket):
    # Explicitly accept from all origins for local dev to avoid 403
    await interview_websocket_handler(websocket)

# Health Check
@app.get("/health")
async def health_check():
    return {"status": "healthy", "engine": "active"}

if __name__ == "__main__":
    logger.info({ "actor": "server", "action": "start", "status": "ok", "data": { "port": PORT } })
    # Run uvicorn without reload on venv to avoid restart loops
    # Or run from root with specific reload dirs
    uvicorn.run(app, host="0.0.0.0", port=PORT)
