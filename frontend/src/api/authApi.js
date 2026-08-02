import axiosInstance from './axiosInstance';

export const authApi = {
  login: (email, password) =>
    axiosInstance.post('/auth/login', { email, password }).then((res) => res.data),

  me: () => axiosInstance.get('/auth/me').then((res) => res.data),

  logout: () => axiosInstance.post('/auth/logout').then((res) => res.data),
};
