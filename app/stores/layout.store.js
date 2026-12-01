import { defineStore } from 'pinia';
import { ref } from 'vue';
import layoutService from '@/services/layout.service';

export const useLayoutStore = defineStore('layout', () => {
  const navItems = ref([]);
  const footerData = ref(null);
  const isLoading = ref(false);

  const fetchLayoutData = async () => {
    isLoading.value = true;
    try {
      const [nav, footer] = await Promise.all([
        layoutService.getNavItems(),
        layoutService.getFooterData(),
      ]);

      navItems.value = nav || [];
      footerData.value = footer || null;
    } catch {
    } finally {
      isLoading.value = false;
    }
  };

  return {
    navItems,
    footerData,
    isLoading,
    fetchLayoutData,
  };
});
