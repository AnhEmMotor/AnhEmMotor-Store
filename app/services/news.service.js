function mapNewsSummary(item, defaultContent) {
  const dateSource = item.publishedDate || item.createdAt;
  const formattedDate = item.publishedDate
    ? new Date(item.publishedDate).toLocaleDateString('vi-VN')
    : item.date ||
      (item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : 'Mới nhất');

  const excerpt =
    item.summary ||
    item.metaDescription ||
    item.excerpt ||
    item.shortDescription ||
    item.description ||
    '';

  return {
    id: item.id,
    title: item.title,
    slug: item.slug,
    image: getImageUrl(item.coverImageUrl || item.image || item.thumbnail),
    content: defaultContent !== undefined ? item.content || defaultContent : item.content,
    summary: excerpt,
    excerpt,
    category: item.categoryName || item.category?.name || item.category || 'Tin tức',
    createdAt: dateSource || new Date(),
    date: formattedDate,
    isHot: !!item.isHot,
    featured: !!item.featured,
  };
}

export const newsService = {
  async getNewsCategories() {
    try {
      const data = await newsRepository.getNewsCategories();
      return (data.items || data || []).map((item) => ({
        id: item.id,
        name: item.name,
        slug: item.slug,
        icon: item.icon || 'ph:newspaper-fill',
      }));
    } catch {
      return [];
    }
  },

  async getFeaturedNews() {
    try {
      const data = await newsRepository.getNews({
        pageSize: 3,
        isFeatured: true,
        sorts: '-createdAt',
      });
      return (data.items || []).map((item) => mapNewsSummary(item));
    } catch {
      return [];
    }
  },

  async getLatestNews() {
    try {
      const data = await newsRepository.getLatestNews();
      return (data || []).map((item) => mapNewsSummary(item));
    } catch {
      return [];
    }
  },

  async getRelatedNews(slug) {
    try {
      const data = await newsRepository.getRelatedNews(slug);
      return (data || []).map((item) => mapNewsSummary(item));
    } catch {
      return [];
    }
  },

  async getAllNews(params = {}) {
    try {
      const data = await newsRepository.getNews({
        page: params.page || 1,
        pageSize: params.pageSize || 10,
        sorts: '-createdAt',
        ...params,
      });
      return {
        data: (data.items || []).map((item) => mapNewsSummary(item, '')),
        pagination: {
          totalCount: data.totalCount,
          totalPages: data.totalPages,
          pageNumber: data.pageNumber,
          pageSize: data.pageSize,
        },
      };
    } catch {
      return { data: [], pagination: {} };
    }
  },

  async getNewsBySlug(slug) {
    try {
      const item = await newsRepository.getNewsDetail(slug);
      if (!item) return null;
      return {
        id: item.id,
        title: item.title,
        image: getImageUrl(item.coverImageUrl || item.image || item.thumbnail),
        content: item.content,
        category: item.categoryName,
        publishedDate: new Date(item.publishedDate).toLocaleDateString('vi-VN'),
        linkedProducts: (item.linkedProducts || []).map((p) => ({
          urlSlug: p.urlSlug,
          variantName: p.variantName,
          colorName: p.colorName,
          imageUrl: p.imageUrl,
        })),
      };
    } catch {
      return null;
    }
  },
};
