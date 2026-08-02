import axiosInstance from './axiosInstance';

export const internApi = {
  create: (data) => axiosInstance.post('/interns', data).then((res) => res.data),

  list: (params) => axiosInstance.get('/interns', { params }).then((res) => res.data),

  getById: (id) => axiosInstance.get(`/interns/${id}`).then((res) => res.data),

  update: (id, data) => axiosInstance.put(`/interns/${id}`, data).then((res) => res.data),

  updateStatus: (id, active) =>
    axiosInstance.patch(`/interns/${id}/status`, { active }).then((res) => res.data),

  me: () => axiosInstance.get('/interns/me').then((res) => res.data),

  updateMe: (data) => axiosInstance.put('/interns/me', data).then((res) => res.data),
};
