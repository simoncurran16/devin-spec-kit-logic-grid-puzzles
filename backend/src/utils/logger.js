const LOG_LEVELS = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

const currentLevel = LOG_LEVELS[process.env.LOG_LEVEL] ?? LOG_LEVELS.info;

function formatLog(level, data, message) {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...data,
  };
  return JSON.stringify(logEntry);
}

function log(level, data, message) {
  if (LOG_LEVELS[level] >= currentLevel) {
    const output = formatLog(level, data, message);
    if (level === 'error') {
      console.error(output);
    } else {
      console.log(output);
    }
  }
}

export const logger = {
  debug: (data, message) => log('debug', data, message),
  info: (data, message) => log('info', data, message),
  warn: (data, message) => log('warn', data, message),
  error: (data, message) => log('error', data, message),
};
