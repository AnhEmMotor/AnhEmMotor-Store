export const storeChatRepository = {
  async createOrRestoreSession(visitorKey, previousSessionId) {
    const axios = useAxios();
    const response = await axios.post('/StoreChat/CreateOrRestoreSession', {
      visitorKey,
      previousSessionId,
    });
    return response.data;
  },

  async getHistory(sessionId) {
    const axios = useAxios();
    const response = await axios.get('/StoreChat/GetHistory', {
      params: { id: sessionId },
    });
    return response.data;
  },

  async linkToCustomer(sessionId) {
    const axios = useAxios();
    await axios.post('/StoreChat/LinkToCustomer', null, {
      params: { id: sessionId },
    });
  },

  async requestHandoff(sessionId) {
    const axios = useAxios();
    const response = await axios.post(
      '/StoreChat/RequestHandoff',
      {},
      { params: { id: sessionId } }
    );
    return response.data;
  },

  async setContactInfo(sessionId, contactName, contactPhone) {
    const axios = useAxios();
    const response = await axios.post(
      '/StoreChat/SetContactInfo',
      {
        contactName,
        contactPhone,
      },
      { params: { id: sessionId } }
    );
    return response.data;
  },
};
