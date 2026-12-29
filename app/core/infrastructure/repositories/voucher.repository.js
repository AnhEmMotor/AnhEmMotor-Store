export const voucherRepository = {
  async getPersonal() {
    const axios = useAxios();
    const response = await axios.get('/ClientVoucher/GetPersonalVouchers');
    return response.data?.value || response.data || [];
  },

  async getByCode(code) {
    const axios = useAxios();
    const response = await axios.get('/Voucher/GetVoucherByCode', { params: { code } });
    return response.data?.data || response.data;
  },
  async validate(voucherId, outputId, orderTotal) {
    const axios = useAxios();
    const response = await axios.post('/Voucher/ValidateVoucher', {
      voucherId,
      outputId,
      orderTotal,
    });
    return response.data?.data || response.data;
  },
  async apply(voucherId, outputId) {
    const axios = useAxios();
    const response = await axios.post('/Voucher/ApplyVoucher', {
      voucherId,
      outputId,
    });
    return response.data?.data || response.data;
  },
  async remove(orderVoucherId) {
    const axios = useAxios();
    const response = await axios.delete('/Voucher/RemoveVoucher', {
      params: { orderVoucherId },
    });
    return response.data?.data || response.data;
  },
};
