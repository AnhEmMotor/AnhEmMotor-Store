import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { categoryService } from '../services/category.service';
import { categoryMapper } from '../mappers/category.mapper';

export const useCategoryStore = defineStore('category', () => {
  const service = categoryService;

  const categories = ref([]);
  const isLoading = ref(false);
  const error = ref(null);

  const motorcycleCategoryIds = computed(() =>
    categories.value
      .filter((category) => ['xe máy', 'xe'].includes(category.name?.toLowerCase()))
      .map((category) => category.id)
  );
  const accessoryCategoryIds = computed(() =>
    categories.value
      .filter((category) => ['phụ tùng', 'phụ kiện'].includes(category.name?.toLowerCase()))
      .map((category) => category.id)
  );
  const motorcycleLink = computed(() =>
    motorcycleCategoryIds.value.length
      ? `/products?category_ids=${motorcycleCategoryIds.value.join(',')}`
      : '/products'
  );
  const accessoryLink = computed(() =>
    accessoryCategoryIds.value.length
      ? `/products?category_ids=${accessoryCategoryIds.value.join(',')}`
      : '/products'
  );

  const fetchCategories = async () => {
    isLoading.value = true;
    error.value = null;
    try {
      const data = await service.getApiCategories({ pageSize: 100 });
      categories.value = categoryMapper.toUIList(Array.isArray(data) ? data : data?.items || []);
    } catch (err) {
      error.value = err.message || 'Failed to load categories';
    } finally {
      isLoading.value = false;
    }
  };

  const getProductCategories = async (params = {}) => {
    return await service.getApiCategories(params);
  };

  return {
    categories,
    isLoading,
    error,
    fetchCategories,
    motorcycleCategoryIds,
    accessoryCategoryIds,
    motorcycleLink,
    accessoryLink,
    getProductCategories,
  };
});
