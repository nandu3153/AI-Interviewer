// WebSocket service — singleton connection manager.
// Handles: connect, disconnect, send, auto-reconnect, heartbeat, event dispatching.

import logger from '../utils/logger.js';
import {
  CLIENT_EVENTS,
  SERVER_EVENTS,
  HEARTBEAT_INTERVAL_MS,
  MAX_RECONNECT_ATTEMPTS,
  CONNECTION_STATUS,
} from '../constants/events.js';

const WS_URL =
  import.meta.env.VITE_WS_URL ?? 'ws://localhost:8000/ws/interview';

/** @type {WebSocket | null} */
let socket = null;
let heartbeatTimer = null;
let reconnectTimer = null;
let reconnectAttempts = 0;
let isIntentionallyClosed = false;

/** Map of server event type → Set of handler functions */
const handlers = new Map();

/** Callbacks injected by consumers for connection lifecycle */
let onConnectCallback = null;
let onDisconnectCallback = null;
let reconnectAttemptsCallback = null;

// ─── Public API ────────────────────────────────────────────────────────────

/**
 * Connect to the interview WebSocket server.
 * @param {{ onConnect?: () => void, onDisconnect?: () => void, onReconnectAttempt?: (n: number) => void }} [callbacks]
 */
function connect({ onConnect, onDisconnect, onReconnectAttempt } = {}) {
  onConnectCallback = onConnect ?? null;
  onDisconnectCallback = onDisconnect ?? null;
  reconnectAttemptsCallback = onReconnectAttempt ?? null;

  isIntentionallyClosed = false;
  _createSocket();
}

/**
 * Disconnect intentionally — no auto-reconnect.
 */
function disconnect() {
  isIntentionallyClosed = true;
  _clearTimers();
  if (socket) {
    socket.close(1000, 'Client disconnect');
    socket = null;
  }
  logger.info({ actor: 'websocketService', action: 'disconnect', status: 'ok' });
}

/**
 * Send a typed event payload to the server.
 * @param {string} type — CLIENT_EVENTS member
 * @param {object} payload
 * @returns {boolean} true if sent, false if socket not ready
 */
function send(type, payload) {
  if (!socket || socket.readyState !== WebSocket.OPEN) {
    logger.warn({
      actor: 'websocketService',
      action: 'send',
      resource_id: type,
      status: 'dropped_not_connected',
    });
    return false;
  }
  try {
    socket.send(JSON.stringify({ type, payload }));
    return true;
  } catch (err) {
    logger.error({
      actor: 'websocketService',
      action: 'send',
      resource_id: type,
      status: 'error',
      data: { message: err instanceof Error ? err.message : String(err) },
    });
    return false;
  }
}

/**
 * Register a handler for a server event type.
 * @param {string} eventType — SERVER_EVENTS member
 * @param {(payload: unknown) => void} handler
 * @returns {() => void} unsubscribe function
 */
function on(eventType, handler) {
  if (!handlers.has(eventType)) handlers.set(eventType, new Set());
  handlers.get(eventType).add(handler);
  return () => off(eventType, handler);
}

/**
 * Unregister a handler.
 */
function off(eventType, handler) {
  handlers.get(eventType)?.delete(handler);
}

/**
 * Whether the socket is currently open.
 * @returns {boolean}
 */
function isConnected() {
  return socket?.readyState === WebSocket.OPEN;
}

// ─── Internal ───────────────────────────────────────────────────────────────

function _createSocket() {
  try {
    socket = new WebSocket(WS_URL);
  } catch (err) {
    logger.error({
      actor: 'websocketService',
      action: 'connect',
      status: 'error',
      data: { message: err instanceof Error ? err.message : String(err) },
    });
    _scheduleReconnect();
    return;
  }

  socket.onopen = () => {
    reconnectAttempts = 0;
    logger.info({ actor: 'websocketService', action: 'connect', status: 'connected' });
    _startHeartbeat();
    onConnectCallback?.();
  };

  socket.onmessage = (event) => {
    let parsed;
    try {
      parsed = JSON.parse(event.data);
    } catch {
      logger.warn({ actor: 'websocketService', action: 'message_parse', status: 'invalid_json' });
      return;
    }
    const { type, payload } = parsed;
    if (!type) return;

    if (type === SERVER_EVENTS.PONG) return; // heartbeat ack — ignore

    const eventHandlers = handlers.get(type);
    if (eventHandlers) {
      eventHandlers.forEach((h) => {
        try { h(payload); } catch (handlerErr) {
          logger.error({
            actor: 'websocketService',
            action: 'dispatch',
            resource_id: type,
            status: 'handler_error',
            data: { message: handlerErr instanceof Error ? handlerErr.message : String(handlerErr) },
          });
        }
      });
    }
  };

  socket.onerror = (event) => {
    logger.error({
      actor: 'websocketService',
      action: 'socket_error',
      status: 'error',
      data: { type: event.type },
    });
  };

  socket.onclose = (event) => {
    _clearTimers();
    logger.info({
      actor: 'websocketService',
      action: 'close',
      status: 'closed',
      data: { code: event.code, reason: event.reason },
    });
    onDisconnectCallback?.();
    if (!isIntentionallyClosed) {
      _scheduleReconnect();
    }
  };
}

function _startHeartbeat() {
  _clearHeartbeat();
  heartbeatTimer = setInterval(() => {
    send(CLIENT_EVENTS.PING, {});
  }, HEARTBEAT_INTERVAL_MS);
}

function _clearHeartbeat() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function _scheduleReconnect() {
  if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
    logger.error({
      actor: 'websocketService',
      action: 'reconnect',
      status: 'max_attempts_exceeded',
      data: { attempts: reconnectAttempts },
    });
    return;
  }

  const delayMs = Math.min(1000 * 2 ** reconnectAttempts, 30_000);
  reconnectAttempts++;
  reconnectAttemptsCallback?.(reconnectAttempts);

  logger.info({
    actor: 'websocketService',
    action: 'reconnect_scheduled',
    status: 'pending',
    data: { attempt: reconnectAttempts, delay_ms: delayMs },
  });

  reconnectTimer = setTimeout(() => {
    _createSocket();
  }, delayMs);
}

function _clearTimers() {
  _clearHeartbeat();
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
}

const websocketService = { connect, disconnect, send, on, off, isConnected };
export default websocketService;

// Re-export CLIENT_EVENTS for convenience
export { CLIENT_EVENTS, SERVER_EVENTS };
