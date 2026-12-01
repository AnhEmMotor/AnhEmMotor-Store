import { defineStore } from 'pinia';
import { aboutService } from '@/services/about.service';

export const useAboutStore = defineStore('about', {
  state: () => ({
    aboutContent: null,
    locations: [],
    isLoading: false,
  }),

  actions: {
    async fetchAboutContent() {
      this.isLoading = true;
      try {
        this.aboutContent = await aboutService.getAboutContent();
      } catch {
      } finally {
        this.isLoading = false;
      }
    },

    async fetchLocations() {
      try {
        this.locations = await aboutService.getLocations();
      } catch {}
    },
  },
});
