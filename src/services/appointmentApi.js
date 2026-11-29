// import axios from "axios";

// const api = axios.create({
//   baseURL: "http://localhost:5000/api/appointments/admin",
// });

// export const listAppointments = (status = "all") =>
//   api.get("/all", { params: { status } }).then((r) => r.data.data);

// export const updateAppointment = (id, body) =>
//   api.patch(`/${id}`, body).then((r) => r.data.data);

// export const deleteAppointment = (id) => api.delete(`/${id}`);
















import axios from "axios";

const api = axios.create({
  baseURL: `${
    import.meta.env.VITE_API_URL || "http://localhost:5000"
  }/api/appointments/admin`,
});

export const listAppointments = (status = "all") =>
  api.get("/all", { params: { status } }).then((r) => r.data.data);

export const updateAppointment = (id, body) =>
  api.patch(`/${id}`, body).then((r) => r.data.data);

export const deleteAppointment = (id) =>
  api.delete(`/${id}`);
