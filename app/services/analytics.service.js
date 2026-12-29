export default (axios) => ({
  async getPublicConfig() {
    const response = await axios.get('/GoogleAnalytics/GetPublicConfig');
    return response.data;
  },
});
