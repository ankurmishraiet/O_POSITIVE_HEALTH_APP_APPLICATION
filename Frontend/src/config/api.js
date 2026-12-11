import Constants from 'expo-constants';

// Render par deploy kiya hua backend
const SERVER_URL = 'https://o-positive-health-app-application.onrender.com';

export const BASE_URL = SERVER_URL + '/api';

export const showImage = (url) => {
  if (!url) return null;
  return url.startsWith('/') ? SERVER_URL + url : url;
};

// ---- NEW: used by the Services feature ----

// Alias so the service screens can import { API }
export const API = BASE_URL;

// Maps the icon name chosen in the admin dashboard to an app icon
export const ICON_MAP = {
  doctor: 'doctor',
  records: 'file-document-outline',
  opinion: 'account-check-outline',
  loan: 'cash-multiple',
  insurance: 'shield-check-outline',
  community: 'account-group',
  heart: 'heart-pulse',
  pharmacy: 'pill',
  lab: 'flask-outline',
  ambulance: 'ambulance',
  apps: 'apps',
  // new
  video: 'video-outline',
  hospital: 'hospital-building',
  surgery: 'medical-bag',
  emergency: 'alarm-light-outline',
  admission: 'bed-outline',
  checkup: 'clipboard-pulse-outline',
  dental: 'tooth-outline',
  physio: 'human-handsup',
  nurse: 'account-heart-outline',
  home: 'home-heart',
  equipment: 'wheelchair-accessibility',
};