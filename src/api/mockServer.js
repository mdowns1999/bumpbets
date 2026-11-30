// DEV ONLY: a tiny in-browser fake of bumpbets-api, loaded by client.js when
// mock mode is on (see mockMode.js). It answers with real `Response` objects in
// the same shapes and error codes as the API (backend plan §5), so the screens'
// error handling runs exactly as it will against the server.
//
// State lives in localStorage, so a /admin tab and a /results tab see the same
// event. The mock rolls its OWN random answer key and gender. Neither is the
// real one, which exists only on the server.
import { MOCK_QUESTIONS } from '../content/mockQuestions.js';
import { getMockMode } from './mockMode.js';

const DB_KEY = 'bumpbets:mockdb';
const GENDER_BONUS = 3;
const LATENCY_MS = 250;
const SEED_NAMES = ['Aunt Jo', 'Grandpa Lou', 'Priya', 'Sam R.', 'Uncle Dev', 'Mia', 'Coach Tim', 'Nana Rose'];

const pick = (list) => list[Math.floor(Math.random() * list.length)];
const randomAnswers = () => Object.fromEntries(MOCK_QUESTIONS.map((q) => [q.id, pick(q.options).value]));
const newHiddenState = () => ({ key: randomAnswers(), gender: pick(['girl', 'boy']) });

function score(db, answers, genderGuess) {
  const results = MOCK_QUESTIONS.map((q) => ({
    questionId: q.id,
    yourAnswer: answers[q.id],
    actual: db.key[q.id],
    correct: answers[q.id] === db.key[q.id],
  }));
  const talesScore = results.filter((r) => r.correct).length;
  const genderCorrect = genderGuess === db.gender;
  return { results, talesScore, genderCorrect, totalScore: talesScore + (genderCorrect ? GENDER_BONUS : 0) };
}

function tally(db) {
  const counts = { girl: 0, boy: 0 };
  for (const q of MOCK_QUESTIONS) {
    const option = q.options.find((o) => o.value === db.key[q.id]);
    counts[option.indicates] += 1;
  }
  return { ...counts, verdict: counts.girl >= counts.boy ? 'girl' : 'boy' };
}

function addPlayer(db, { submissionId, name, answers, genderGuess }, submittedAt = Date.now()) {
  const player = {
    id: `mock${String(db.nextId).padStart(4, '0')}`,
    submissionId,
    name,
    nameKey: name.toLowerCase(),
    answers,
    genderGuess,
    submittedAt,
    ...score(db, answers, genderGuess),
  };
  db.nextId += 1;
  db.players.push(player);
  return player;
}

function seed() {
  const db = { v: 1, ...newHiddenState(), status: 'open', revealedAt: null, players: [], nextId: 1 };
  SEED_NAMES.forEach((name, i) =>
    addPlayer(
      db,
      { submissionId: `seed-${i}`, name, answers: randomAnswers(), genderGuess: pick(['girl', 'boy']) },
      Date.now() - (SEED_NAMES.length - i) * 60_000,
    ),
  );
  return db;
}

function load() {
  try {
    const db = JSON.parse(localStorage.getItem(DB_KEY));
    if (db?.v === 1) return db;
  } catch {
    // fall through to a fresh seed
  }
  const db = seed();
  save(db);
  return db;
}

const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));
const revealed = (db) => db.status === 'revealed';
const scoreOf = (db, p) => (revealed(db) ? p.totalScore : p.talesScore);
const ranked = (db) =>
  [...db.players].sort((a, b) => scoreOf(db, b) - scoreOf(db, a) || a.submittedAt - b.submittedAt);

function publicPlayer(db, p) {
  const out = {
    id: p.id,
    name: p.name,
    genderGuess: p.genderGuess,
    talesScore: p.talesScore,
    maxTalesScore: MOCK_QUESTIONS.length,
    results: p.results,
    rank: ranked(db).findIndex((x) => x.id === p.id) + 1,
  };
  if (revealed(db)) {
    Object.assign(out, {
      genderCorrect: p.genderCorrect,
      genderBonus: p.genderCorrect ? GENDER_BONUS : 0,
      totalScore: p.totalScore,
    });
  }
  return out;
}

function eventBody(db) {
  const girlGuesses = db.players.filter((p) => p.genderGuess === 'girl').length;
  return {
    status: db.status,
    revealedAt: db.revealedAt,
    gender: revealed(db) ? db.gender : null,
    stats: { players: db.players.length, girlGuesses, boyGuesses: db.players.length - girlGuesses },
  };
}

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
const fail = (status, code, message) => json(status, { error: { code, message } });
const noContent = () => new Response(null, { status: 204 });

function validateSubmission(body) {
  if (!body || typeof body !== 'object') return 'Body must be JSON.';
  if (typeof body.submissionId !== 'string' || !body.submissionId) return 'submissionId is required.';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 1 || name.length > 30) return 'Name must be 1–30 characters.';
  const answers = body.answers ?? {};
  const keys = Object.keys(answers);
  if (keys.length !== MOCK_QUESTIONS.length) return 'Answer every tale.';
  for (const q of MOCK_QUESTIONS) {
    if (!q.options.some((o) => o.value === answers[q.id])) return `Bad answer for ${q.id}.`;
  }
  if (!['girl', 'boy'].includes(body.genderGuess)) return 'genderGuess must be girl or boy.';
  return null;
}

function handle(method, url, body, headers) {
  const db = load();
  const path = url.pathname;

  if (method === 'GET' && path === '/health') return json(200, { ok: true, db: 'up' });
  if (method === 'GET' && path === '/questions') return json(200, { questions: MOCK_QUESTIONS });
  if (method === 'GET' && path === '/event') return json(200, eventBody(db));

  if (method === 'GET' && path === '/leaderboard') {
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit')) || 50));
    const players = ranked(db)
      .slice(0, limit)
      .map((p, i) => ({
        rank: i + 1,
        id: p.id,
        name: p.name,
        talesScore: p.talesScore,
        genderGuess: p.genderGuess,
        ...(revealed(db) ? { genderCorrect: p.genderCorrect, totalScore: p.totalScore } : {}),
      }));
    return json(200, { revealed: revealed(db), players });
  }

  const playerMatch = path.match(/^\/players\/([^/]+)$/);
  if (method === 'GET' && playerMatch) {
    const p = db.players.find((x) => x.id === decodeURIComponent(playerMatch[1]));
    if (!p) return fail(404, 'NOT_FOUND', 'Player not found.');
    return json(200, { player: publicPlayer(db, p), tally: tally(db) });
  }

  if (method === 'POST' && path === '/players') {
    const problem = validateSubmission(body);
    if (problem) return fail(400, 'VALIDATION_ERROR', problem);
    const existing = db.players.find((p) => p.submissionId === body.submissionId);
    if (existing) return json(200, { player: publicPlayer(db, existing), tally: tally(db) });
    if (db.status !== 'open') return fail(403, 'SUBMISSIONS_CLOSED', 'Guessing is closed.');
    const name = body.name.trim();
    if (db.players.some((p) => p.nameKey === name.toLowerCase())) {
      return fail(409, 'NAME_TAKEN', 'Someone already used that name.');
    }
    const player = addPlayer(db, { ...body, name });
    save(db);
    return json(201, { player: publicPlayer(db, player), tally: tally(db) });
  }

  if (path.startsWith('/admin')) {
    const key = headers['x-admin-key'];
    // Mock rule: any key works except "wrong" (handy for testing the 401 path).
    if (!key || key === 'wrong') return fail(401, 'UNAUTHORIZED', 'Bad admin key.');

    if (method === 'POST' && path === '/admin/verify') return noContent();

    if (method === 'PATCH' && path === '/admin/event') {
      if (!['open', 'closed', 'revealed'].includes(body?.status)) {
        return fail(400, 'VALIDATION_ERROR', 'status must be open, closed or revealed.');
      }
      db.status = body.status;
      db.revealedAt = body.status === 'revealed' ? new Date().toISOString() : null;
      save(db);
      return json(200, eventBody(db));
    }

    if (method === 'DELETE' && path === '/admin/players') {
      if (url.searchParams.get('confirm') !== 'DELETE_ALL') {
        return fail(400, 'VALIDATION_ERROR', 'Add ?confirm=DELETE_ALL.');
      }
      // Re-roll the fake key and gender too, so each rehearsal differs.
      Object.assign(db, newHiddenState(), { players: [] });
      save(db);
      return noContent();
    }

    const adminPlayer = path.match(/^\/admin\/players\/([^/]+)$/);
    if (method === 'DELETE' && adminPlayer) {
      const before = db.players.length;
      db.players = db.players.filter((p) => p.id !== decodeURIComponent(adminPlayer[1]));
      if (db.players.length === before) return fail(404, 'NOT_FOUND', 'Player not found.');
      save(db);
      return noContent();
    }
  }

  return fail(404, 'NOT_FOUND', `No mock route for ${method} ${path}.`);
}

const delay = (ms, signal) =>
  new Promise((resolve, reject) => {
    const abortError = () => new DOMException('The operation was aborted.', 'AbortError');
    if (signal?.aborted) {
      reject(abortError());
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer);
        reject(abortError());
      },
      { once: true },
    );
  });

/** Same contract as fetch(), but `path` is relative to the API base (e.g. "/event"). */
export async function mockFetch(path, init = {}) {
  const mode = getMockMode();
  const url = new URL(path, 'http://mock.local');
  const slowHealth = mode === 'slow' && url.pathname === '/health';
  await delay(slowHealth ? 4000 : LATENCY_MS, init.signal);
  if (mode === 'down') throw new TypeError('Failed to fetch');
  const body = init.body ? JSON.parse(init.body) : undefined;
  return handle(init.method ?? 'GET', url, body, init.headers ?? {});
}
