import axiosInstance from './axiosInstance';

// Note: only `listAll` is needed for Phase 2's Intern Detail page (a
// read-only recent-logs preview). The full set (create, my logs, update,
// comment) is added in Phase 4.
export const workLogApi = {
  listAll: (params) => axiosInstance.get('/worklogs', { params }).then((res) => res.data),
};
