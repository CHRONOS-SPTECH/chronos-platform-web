export const getApiErrorMessage = (error, fallback = "") =>
  error?.response?.data?.message ||
  error?.response?.data?.erro ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

export const getErrorMessageWithFallback = (error, fallback) => {
  const message = getApiErrorMessage(error);
  return message ? `${fallback} ${message}` : fallback;
};
