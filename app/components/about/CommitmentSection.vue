<script setup>
defineProps({
  data: {
    type: Object,
    required: true,
  },
});
</script>

<template>
  <section class="py-24 bg-white">
    <div class="max-w-7xl mx-auto px-6">
      <h2
        class="text-3xl md:text-5xl font-black text-center mb-16 text-gray-900 uppercase tracking-tight"
      >
        {{ data.title }}
      </h2>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
        <div
          v-for="(item, index) in data.list"
          :key="index"
          class="flex items-center p-8 bg-red-50 rounded-[28px] border border-red-100 transition-transform hover:scale-[1.02] duration-300"
          :class="{ 'md:col-span-2': index === data.list.length - 1 && data.list.length % 2 !== 0 }"
        >
          <div
            class="w-14 h-14 bg-red-600 text-white rounded-full flex items-center justify-center text-2xl mr-8 flex-shrink-0 shadow-lg shadow-red-200"
          >
            ✓
          </div>
          <p class="text-xl font-extrabold text-gray-800 leading-tight">{{ item }}</p>
        </div>
      </div>
    </div>
  </section>
</template>
