import axiosInstance from './axiosInstance';

export const projectApi = {
  create: (data) => axiosInstance.post('/projects', data).then((res) => res.data),

  list: (params) => axiosInstance.get('/projects', { params }).then((res) => res.data),

  my: () => axiosInstance.get('/projects/my').then((res) => res.data),

  getById: (id) => axiosInstance.get(`/projects/${id}`).then((res) => res.data),

  update: (id, data) => axiosInstance.put(`/projects/${id}`, data).then((res) => res.data),

  updateInterns: (id, internIds) =>
    axiosInstance.patch(`/projects/${id}/interns`, { internIds }).then((res) => res.data),

  remove: (id) => axiosInstance.delete(`/projects/${id}`).then((res) => res.data),
};
