
import axios from "axios";

const API_ORIGIN =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_ORIGIN}/api/conditions/admin`,
});

export const listConditions = () =>
  api.get("/all").then((r) => r.data.data);

export const createCondition = (body) =>
  api.post("", body).then((r) => r.data.data);

export const updateCondition = (id, body) =>
  api.put(`/${id}`, body).then((r) => r.data.data);

export const deleteCondition = (id) =>
  api.delete(`/${id}`);

export const addDoctor = (id, body) =>
  api.post(`/${id}/doctors`, body).then((r) => r.data.data);

export const removeDoctor = (id, did) =>
  api.delete(`/${id}/doctors/${did}`).then((r) => r.data.data);

export const addHospital = (id, body) =>
  api.post(`/${id}/hospitals`, body).then((r) => r.data.data);

export const removeHospital = (id, hid) =>
  api.delete(`/${id}/hospitals/${hid}`).then((r) => r.data.data);
