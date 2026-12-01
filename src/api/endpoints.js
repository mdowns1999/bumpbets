import { request } from './client.js';

const id = (value) => encodeURIComponent(value);

// ---- public ----
export const getHealth = (opts) => request('/health', opts);

export const getQuestions = async (opts) => {
  const { questions } = await request('/questions', opts);
  return [...questions].sort((a, b) => a.order - b.order);
};

export const getEvent = (opts) => request('/event', opts);

export const submitPlayer = (body, opts) => request('/players', { ...opts, method: 'POST', body });

export const getPlayer = (playerId, opts) => request(`/players/${id(playerId)}`, opts);

/** A guest's own reveal: gender, tally, video, their total and the top 10 by total. */
export const getPlayerReveal = (playerId, opts) => request(`/players/${id(playerId)}/reveal`, opts);

export const getLeaderboard = (limit = 50, opts) => request(`/leaderboard?limit=${limit}`, opts);

// ---- admin (x-admin-key header) ----
export const adminVerify = (key) => request('/admin/verify', { method: 'POST', adminKey: key });

export const adminSetStatus = (key, status) =>
  request('/admin/event', { method: 'PATCH', body: { status }, adminKey: key });

export const adminDeletePlayer = (key, playerId) =>
  request(`/admin/players/${id(playerId)}`, { method: 'DELETE', adminKey: key });

export const adminResetAll = (key) =>
  request('/admin/players?confirm=DELETE_ALL', { method: 'DELETE', adminKey: key });
