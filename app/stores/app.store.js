import { defineStore } from 'pinia';
import { appService } from '@/services/app.service';

export const useAppStore = defineStore('app', {
  state: () => ({
    appContent: null,
    isLoading: false,
  }),

  actions: {
    async fetchAppContent() {
      this.isLoading = true;
      try {
        this.appContent = await appService.getAppContent();
      } catch {
      } finally {
        this.isLoading = false;
      }
    },
  },
});
