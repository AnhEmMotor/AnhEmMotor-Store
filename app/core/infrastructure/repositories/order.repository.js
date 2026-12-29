import { ORDER_ENDPOINTS } from '../endpoints/order.endpoint';

export const orderRepository = {
  async createOrder(orderData) {
    const axios = useAxios();
    const response = await axios.post(ORDER_ENDPOINTS.CREATE, orderData);
    return response.data;
  },
  async getOrderDetail(id) {
    const axios = useAxios();
    const response = await axios.get(ORDER_ENDPOINTS.DETAIL, { params: { id } });
    return response.data;
  },
  async getMyPurchases(params) {
    const axios = useAxios();
    const response = await axios.get(ORDER_ENDPOINTS.MY_PURCHASES, { params });
    return response.data;
  },
  async getStatusMap() {
    const axios = useAxios();
    const response = await axios.get(ORDER_ENDPOINTS.STATUS_MAP);
    return response.data;
  },
  async getCancellableStatuses() {
    const axios = useAxios();
    const response = await axios.get(ORDER_ENDPOINTS.CANCELLABLE_STATUSES);
    return response.data;
  },
  async cancelOrder(orderId) {
    const axios = useAxios();
    const response = await axios.patch(ORDER_ENDPOINTS.CANCEL, null, { params: { id: orderId } });
    return response.data;
  },
  async updateOrder(orderId, payload) {
    const axios = useAxios();
    const response = await axios.put(ORDER_ENDPOINTS.UPDATE, payload, { params: { id: orderId } });
    return response.data;
  },
  async updateCompanyInvoice(orderId, payload) {
    const axios = useAxios();
    const response = await axios.patch(ORDER_ENDPOINTS.COMPANY_INVOICE, payload, {
      params: { id: orderId },
    });
    return response.data;
  },
  async getPaymentLink(orderId) {
    const axios = useAxios();
    const response = await axios.get(ORDER_ENDPOINTS.PAYMENT_LINK, { params: { orderId } });
    return response.data;
  },
  async getProvinces() {
    const axios = useAxios();
    const response = await axios.get(ORDER_ENDPOINTS.PROVINCES);
    return response.data;
  },
  async getWards(provinceId) {
    const axios = useAxios();
    const response = await axios.get(ORDER_ENDPOINTS.WARDS, { params: { provinceId } });
    return response.data;
  },
};
