import json
import logging
import sys
from datetime import datetime
from typing import Any, Dict

class JSONFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        log_entry = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
        }
        if hasattr(record, "actor"):
            log_entry["actor"] = record.actor
        if hasattr(record, "action"):
            log_entry["action"] = record.action
        if hasattr(record, "resource_id"):
            log_entry["resource_id"] = record.resource_id
        if hasattr(record, "status"):
            log_entry["status"] = record.status
        if record.exc_info:
            log_entry["exception"] = self.formatException(record.exc_info)
        
        return json.dumps(log_entry)

def setup_logger(name: str) -> logging.Logger:
    logger = logging.getLogger(name)
    logger.setLevel(logging.INFO)
    
    handler = logging.StreamHandler(sys.stdout)
    handler.setFormatter(JSONFormatter())
    logger.addHandler(handler)
    
    # Avoid duplicate logs if parent also has handlers
    logger.propagate = False
    return logger

# Global logger for the application
logger = setup_logger("hireminds_backend")
