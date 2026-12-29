export const homeRepository = {
  async getBrands() {
    const axios = useAxios();
    const { data } = await axios.get('/Brand/GetListByFullParam');
    return Array.isArray(data) ? data : data?.data || data?.items || [];
  },

  async getHeroStats() {
    return [
      { number: '50+', label: 'Mẫu xe' },
      { number: '1K+', label: 'Khách hàng' },
      { number: '5+', label: 'Năm kinh nghiệm' },
    ];
  },

  async getSearchPhrases() {
    return ['Nhập tên xe bạn muốn sở hữu...', 'Tìm "Winner X v4", "Vario 160" hoặc hãng xe...'];
  },

  async getFeaturedProducts() {
    const axios = useAxios();
    const { data } = await axios.get('/Product/GetProducts', {
      params: {
        PageSize: 8,
        Sorts: '-createdAt',
      },
    });
    return data.items || [];
  },

  async getBanners(placement) {
    const axios = useAxios();
    const { data } = await axios.get('/Banner/GetListByFullParam', {
      params: placement ? { Placement: placement } : undefined,
    });
    return Array.isArray(data) ? data : data?.data || [];
  },
};
