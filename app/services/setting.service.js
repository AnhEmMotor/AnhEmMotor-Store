export default (axios) => ({
  async getStoreSettings() {
    const response = await axios.get('/Setting/GetStoreSettings');
    return response.data;
  },
});
