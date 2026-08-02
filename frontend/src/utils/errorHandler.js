/**
 * Normalises the backend's error shape:
 * { timestamp, status, error, message, path, fieldErrors? }
 * into { message, fieldErrors } for callers to consume uniformly.
 */
export function extractError(error) {
  const data = error?.response?.data;

  if (data?.message) {
    return {
      message: data.message,
      fieldErrors: data.fieldErrors || null,
    };
  }

  if (error?.message === 'Network Error') {
    return { message: 'Cannot reach the server. Is the backend running?', fieldErrors: null };
  }

  return { message: error?.message || 'Something went wrong. Please try again.', fieldErrors: null };
}
