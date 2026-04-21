const isDev = __DEV__;
export const log = {
  debug: (...args: any[]) => { if (isDev) console.log('[tent]', ...args); },
  warn: (...args: any[]) => { if (isDev) console.warn('[tent]', ...args); },
  error: (...args: any[]) => { console.error('[tent]', ...args); },
};
