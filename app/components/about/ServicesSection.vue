<script setup>
defineProps({
  data: {
    type: Object,
    required: true,
  },
});

const SERVICE_ICONS = ['🏍️', '🔧', '📄', '💳'];
</script>

<template>
  <section class="py-24 bg-gray-50">
    <div class="max-w-7xl mx-auto px-6">
      <h2
        class="text-3xl md:text-5xl font-black text-center mb-16 text-gray-900 uppercase tracking-tight"
      >
        {{ data.title }}
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div
          v-for="(item, index) in data.items"
          :key="index"
          class="bg-white p-8 rounded-[28px] shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group flex flex-col min-h-[240px]"
        >
          <div
            class="w-[52px] h-[52px] bg-red-50 text-red-600 rounded-[14px] flex items-center justify-center text-2xl mb-6 group-hover:bg-red-600 group-hover:text-white transition-colors duration-300 flex-shrink-0"
          >
            <span>{{ SERVICE_ICONS[index] || '✨' }}</span>
          </div>
          <div class="flex-grow">
            <h3 class="text-xl font-bold mb-3 text-gray-900">{{ item.label }}</h3>
            <p class="text-gray-500 leading-relaxed text-sm md:text-base">{{ item.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
