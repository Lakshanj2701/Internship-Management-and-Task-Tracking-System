import axiosInstance from './axiosInstance';

// Note: only `list` is needed for Phase 2's Intern/Project detail pages
// (read-only task previews). The full set (create, submit, review, status
// transitions, delete) is added in Phase 3.
export const taskApi = {
  list: (params) => axiosInstance.get('/tasks', { params }).then((res) => res.data),
};
