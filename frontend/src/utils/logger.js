// Structured JSON logger — production-safe, no raw console.log in app code.
// All entries include: timestamp, actor, action, resource_id, status, [data].

const IS_PROD = import.meta.env.PROD;

/**
 * @param {'info'|'warn'|'error'|'debug'} level
 * @param {{ actor: string, action: string, resource_id?: string, status?: string, data?: unknown }} fields
 */
function log(level, { actor, action, resource_id = '', status = 'ok', data }) {
  if (IS_PROD && level === 'debug') return;

  const entry = {
    timestamp: new Date().toISOString(),
    level,
    actor,
    action,
    resource_id,
    status,
    ...(data !== undefined ? { data } : {}),
  };

  const serialized = JSON.stringify(entry);

  if (IS_PROD) {
    // In production send to a remote log endpoint if configured
    const endpoint = import.meta.env.VITE_LOG_ENDPOINT;
    if (endpoint && level === 'error') {
      // Fire-and-forget; never block render
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: serialized,
        keepalive: true,
      }).catch(() => {
        // swallow — logging must never crash the app
      });
    }
    return;
  }

  // Development only
  /* eslint-disable no-console */
  switch (level) {
    case 'error':
      console.error(serialized);
      break;
    case 'warn':
      console.warn(serialized);
      break;
    case 'debug':
      console.debug(serialized);
      break;
    default:
      console.log(serialized);
  }
  /* eslint-enable no-console */
}

const logger = {
  info: (fields) => log('info', fields),
  warn: (fields) => log('warn', fields),
  error: (fields) => log('error', fields),
  debug: (fields) => log('debug', fields),
};

export default logger;
