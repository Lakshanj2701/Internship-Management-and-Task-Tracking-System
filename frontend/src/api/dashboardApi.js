import axiosInstance from './axiosInstance';

export const dashboardApi = {
  admin: () => axiosInstance.get('/dashboard/admin').then((res) => res.data),

  intern: () => axiosInstance.get('/dashboard/intern').then((res) => res.data),
};
