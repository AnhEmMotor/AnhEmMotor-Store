export const categoryRepository = {
  async getCategories(params = {}) {
    const axios = useAxios();
    const response = await axios.get('/ProductCategory/GetProductCategories', { params });
    return response.data;
  },
};
