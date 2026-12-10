import { BASE_URL } from '../config/api';
import { getToken } from './session';

// Small fetch wrapper: adds JSON headers + token and throws with the server message
export const request = async (path, { method = 'GET', body, auth = false } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) headers.Authorization = 'Bearer ' + (await getToken());

  let res;
  try {
    res = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw new Error('Server se connect nahi ho paya');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Kuch galat ho gaya, dobara try karo');
  return data;
};
