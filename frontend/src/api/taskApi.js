import axiosInstance from './axiosInstance';

export const taskApi = {
  create: (data) => axiosInstance.post('/tasks', data).then((res) => res.data),

  list: (params) => axiosInstance.get('/tasks', { params }).then((res) => res.data),

  my: (params) => axiosInstance.get('/tasks/my', { params }).then((res) => res.data),

  getById: (id) => axiosInstance.get(`/tasks/${id}`).then((res) => res.data),

  update: (id, data) => axiosInstance.put(`/tasks/${id}`, data).then((res) => res.data),

  updateStatus: (id, data) => axiosInstance.patch(`/tasks/${id}/status`, data).then((res) => res.data),

  submit: (id, data) => axiosInstance.post(`/tasks/${id}/submit`, data).then((res) => res.data),

  review: (id, data) => axiosInstance.post(`/tasks/${id}/review`, data).then((res) => res.data),

  remove: (id) => axiosInstance.delete(`/tasks/${id}`).then((res) => res.data),
};
