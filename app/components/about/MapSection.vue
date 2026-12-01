<script setup>
const { contact, mapUrl } = useStoreContact();
defineProps({
  locations: {
    type: Array,
    required: true,
  },
});

const searchLocation = (address) => {
  const encodedAddress = encodeURIComponent(address);
  const searchUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;
  window.open(searchUrl, '_blank');
};
</script>

<template>
  <section class="py-24 bg-gray-50">
    <div class="max-w-7xl mx-auto px-6">
      <div class="text-center mb-16">
        <h2 class="text-3xl md:text-5xl font-black text-gray-900 mb-6 uppercase tracking-tight">
          Ghé Thăm Cửa Hàng
        </h2>
        <p class="text-xl text-gray-500 max-w-2xl mx-auto">
          Chào đón bạn đến với không gian trải nghiệm xe máy chuyên nghiệp và tận tâm.
        </p>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div
          class="lg:col-span-8 rounded-[28px] overflow-hidden shadow-2xl h-[400px] md:h-[650px] border-[12px] border-white relative group"
        >
          <iframe
            v-if="mapUrl"
            id="mapFrame"
            class="w-full h-full border-none grayscale-[0.2] contrast-[1.1] group-hover:grayscale-0 transition-all duration-700"
            :src="mapUrl"
            allowfullscreen=""
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
          />
        </div>

        <div class="lg:col-span-4 space-y-6">
          <AboutLocationInfo
            :address="contact.address"
            :hotline="contact.phone"
            @search="searchLocation"
          />
        </div>
      </div>
    </div>
  </section>
</template>
