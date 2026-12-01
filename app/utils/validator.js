const VN_PHONE_REGEX = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;

export const validatePhone = (phone) => {
  if (!phone) return false;
  return VN_PHONE_REGEX.test(String(phone).trim());
};
