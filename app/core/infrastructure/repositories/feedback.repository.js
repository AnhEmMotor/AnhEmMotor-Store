export const feedbackRepository = {
  async getMine() {
    const axios = useAxios();
    const response = await axios.get('/Support/GetMyFeedbacks');
    return response.data || [];
  },

  async submitFeedback(payload) {
    const axios = useAxios();
    const response = await axios.post('/Contacts/CreateFeedback', {
      request: payload,
    });

    return {
      success: true,
      id: response.data,
      message: 'Gửi góp ý thành công.',
    };
  },
};
