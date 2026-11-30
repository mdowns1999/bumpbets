import { isMockMode } from './mockMode.js';

// The only env var the app reads. It is public (compiled into the bundle).
const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

const DEFAULT_TIMEOUT_MS = 15_000;
const DEFAULT_GET_RETRIES = 2;
const RETRYABLE_STATUS = new Set([502, 503, 504]);

/**
 * Every failed call rejects with an ApiError, so screens can switch on `code`
 * (NAME_TAKEN, SUBMISSIONS_CLOSED, ...). Client-side failures use status 0 and
 * the codes NETWORK_ERROR / TIMEOUT, and SERVER_NOT_READY for a non-JSON reply.
 */
export class ApiError extends Error {
  constructor({ status, code, message }) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

/** True for failures that mean "the server isn't reachable or ready yet". */
export const isConnectionError = (err) =>
  err instanceof ApiError &&
  (err.status === 0 || err.code === 'SERVER_NOT_READY' || RETRYABLE_STATUS.has(err.status));

const isAbort = (err) => err?.name === 'AbortError';

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(signal.reason);
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(timer);
      reject(signal.reason);
    }
    signal?.addEventListener('abort', onAbort, { once: true });
  });

async function getFetch() {
  // Dev-only fake API (see mockMode.js). `import.meta.env.DEV` is a build-time
  // `false` in production, so this branch and the mock files are dropped from dist/.
  if (import.meta.env.DEV && isMockMode()) {
    const { mockFetch } = await import('./mockServer.js');
    return mockFetch;
  }
  return (path, init) => fetch(BASE_URL + path, init);
}

async function requestOnce(path, { method, body, adminKey, signal, timeoutMs }) {
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onCallerAbort = () => controller.abort(signal.reason);
  if (signal?.aborted) controller.abort(signal.reason);
  else signal?.addEventListener('abort', onCallerAbort, { once: true });

  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (adminKey) headers['x-admin-key'] = adminKey;

  try {
    const doFetch = await getFetch();
    let res;
    try {
      res = await doFetch(path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: controller.signal,
      });
    } catch (err) {
      if (signal?.aborted) throw err;
      if (timedOut) {
        throw new ApiError({ status: 0, code: 'TIMEOUT', message: 'The server took too long to answer.' });
      }
      throw new ApiError({ status: 0, code: 'NETWORK_ERROR', message: "Couldn't reach the server." });
    }

    if (res.status === 204) return null;

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      // e.g. an HTML page served by the host while the API spins up
      throw new ApiError({
        status: res.status,
        code: 'SERVER_NOT_READY',
        message: 'The server is still waking up.',
      });
    }

    let data;
    try {
      data = await res.json();
    } catch (err) {
      if (signal?.aborted) throw err;
      if (timedOut) {
        throw new ApiError({ status: 0, code: 'TIMEOUT', message: 'The server took too long to answer.' });
      }
      throw new ApiError({ status: res.status, code: 'BAD_RESPONSE', message: 'The server sent a garbled reply.' });
    }

    if (!res.ok) {
      throw new ApiError({
        status: res.status,
        code: data?.error?.code || `HTTP_${res.status}`,
        message: data?.error?.message || 'Something went wrong.',
      });
    }
    return data;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onCallerAbort);
  }
}

/**
 * fetch wrapper: 15 s timeout, JSON-only replies, GET retries with backoff.
 * POSTs are never retried here. The quiz retries them itself with the same
 * submissionId, which the server treats as idempotent.
 */
export async function request(path, options = {}) {
  const {
    method = 'GET',
    body,
    adminKey,
    signal,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = method === 'GET' ? DEFAULT_GET_RETRIES : 0,
  } = options;

  for (let attempt = 0; ; attempt += 1) {
    try {
      return await requestOnce(path, { method, body, adminKey, signal, timeoutMs });
    } catch (err) {
      if (isAbort(err) || signal?.aborted) throw err;
      if (attempt >= retries || !isConnectionError(err)) throw err;
      const backoff = 600 * 2 ** attempt + Math.random() * 300;
      await sleep(backoff, signal);
    }
  }
}
