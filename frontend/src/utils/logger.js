const isDev = process.env.NODE_ENV === 'development';

export const logger = {
  log:   (...args) => isDev && console.log('[Tent]', ...args),
  warn:  (...args) => isDev && console.warn('[Tent]', ...args),
  error: (...args) => isDev && console.error('[Tent]', ...args),
  info:  (...args) => isDev && console.info('[Tent]', ...args),
};
