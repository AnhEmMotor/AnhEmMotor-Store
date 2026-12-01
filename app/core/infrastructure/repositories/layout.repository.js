export const layoutRepository = {
  async getNavItems() {
    return [
      { name: 'Trang Chủ', path: '/' },
      { name: 'Sản Phẩm', path: '/products' },
      { name: 'Giới Thiệu', path: '/about' },
      { name: 'Tin Tức', path: '/news' },
      { name: 'Khuyến Mãi', path: '/promotion' },
      { name: 'Liên Hệ', path: '/support' },
      { name: 'Dịch Vụ', path: '/service' },
    ];
  },

  async getFooterData() {
    const config = useRuntimeConfig();
    return {
      contact: {
        address: config.public.contactAddress || '',
        phone: config.public.contactPhone || '',
        email: config.public.contactEmail || '',
        socials: [
          { name: 'facebook', icon: 'fa6-brands:facebook-f', url: config.public.facebookUrl },
          { name: 'youtube', icon: 'fa6-brands:youtube', url: config.public.youtubeUrl },
          { name: 'instagram', icon: 'fa6-brands:instagram', url: config.public.instagramUrl },
          { name: 'tiktok', icon: 'fa6-brands:tiktok', url: config.public.tiktokUrl },
        ].filter((social) => social.url),
      },
      sections: [
        {
          title: 'Sản Phẩm',
          links: [
            { name: 'Xe máy Honda', url: '/products?type=xe-may' },
            { name: 'Xe máy Yamaha', url: '/products?type=xe-may' },
            { name: 'Xe máy Suzuki', url: '/products?type=xe-may' },
            { name: 'Xe máy Kawasaki', url: '/products?type=xe-may' },
            { name: 'Phụ kiện xe máy', url: '/products?type=phu-tung-phu-kien' },
          ],
        },
        {
          title: 'Dịch Vụ',
          links: [
            { name: 'Bảo dưỡng định kỳ', url: '/service' },
            { name: 'Sửa chữa xe máy', url: '/service' },
            { name: 'Đăng ký xe', url: '/support' },
            { name: 'Bảo hiểm xe máy', url: '/support' },
            { name: 'Tư vấn mua xe', url: '/support' },
          ],
        },
        {
          title: 'Hỗ Trợ',
          links: [
            { name: 'Chính sách bảo mật', url: '/privacy' },
            { name: 'Điều khoản dịch vụ', url: '/terms' },
            { name: 'Yêu cầu xóa dữ liệu', url: '/privacy#data-deletion' },
          ],
        },
      ],
    };
  },
};
