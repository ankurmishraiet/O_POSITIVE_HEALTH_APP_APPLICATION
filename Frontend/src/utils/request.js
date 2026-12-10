import { BASE_URL } from '../config/api';
import { getToken } from './session';

// Render's free server can take up to a minute to wake up, so wait a little longer than that
const TIMEOUT_MS = 70000;

// Small fetch wrapper: adds JSON headers + token, stops after TIMEOUT_MS and throws with the server message
export const request = async (path, { method = 'GET', body, auth = false } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = 'Bearer ' + (await getToken());

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let res;
  try {
    res = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
  } catch (err) {
    throw new Error(
      err.name === 'AbortError'
        ? 'The server is taking too long to respond. Please try again.'
        : 'Could not connect to the server. Please check your internet.'
    );
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
};
