import axiosInstance from './axiosInstance';

export const workLogApi = {
  create: (data) => axiosInstance.post('/worklogs', data).then((res) => res.data),

  my: (params) => axiosInstance.get('/worklogs/my', { params }).then((res) => res.data),

  update: (id, data) => axiosInstance.put(`/worklogs/${id}`, data).then((res) => res.data),

  listAll: (params) => axiosInstance.get('/worklogs', { params }).then((res) => res.data),

  getById: (id) => axiosInstance.get(`/worklogs/${id}`).then((res) => res.data),

  comment: (id, comment) => axiosInstance.post(`/worklogs/${id}/comment`, { comment }).then((res) => res.data),
};
