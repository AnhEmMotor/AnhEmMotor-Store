export function extractApiErrorMessage(
  error,
  fallbackMessage = 'Đã xảy ra lỗi. Vui lòng thử lại.'
) {
  const data = error?.response?.data;

  const errorList = Array.isArray(data?.errors)
    ? data.errors
    : Array.isArray(data?.Errors)
      ? data.Errors
      : null;

  if (errorList?.length) {
    const messages = errorList.map((item) => item?.message || item?.Message).filter(Boolean);
    if (messages.length) return messages.join('\n');
  }

  return (
    data?.message ||
    data?.Message ||
    data?.title ||
    data?.Title ||
    error?.message ||
    fallbackMessage
  );
}
