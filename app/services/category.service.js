import { categoryRepository } from '../core/infrastructure/repositories/category.repository';

export const categoryService = {
  async getApiCategories(params = {}) {
    try {
      return await categoryRepository.getCategories(params);
    } catch {
      return [];
    }
  },
};

export default categoryService;
