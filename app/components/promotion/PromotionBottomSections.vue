<script setup>
const faqs = [
  {
    question: 'Làm thế nào để áp dụng mã khuyến mãi?',
    answer:
      'Bạn chỉ cần chọn sản phẩm hoặc dịch vụ có áp dụng khuyến mãi, hệ thống sẽ tự động trừ ưu đãi trực tiếp vào giá bán hoặc bạn có thể đưa mã ưu đãi cho nhân viên tại Showroom khi làm thủ tục.',
  },
  {
    question: 'Khuyến mãi trả góp 0% áp dụng cho những ngân hàng nào?',
    answer:
      'Chúng tôi liên kết với hơn 10 ngân hàng và công ty tài chính phổ biến như HD Saison, FE Credit, Home Credit, và các ngân hàng lớn (Vietcombank, Techcombank, VPBank...) thông qua hình thức thẻ tín dụng.',
  },
  {
    question: 'Tôi có thể cộng dồn nhiều chương trình khuyến mãi không?',
    answer:
      'Tùy vào từng chiến dịch cụ thể. Thông thường, các chương trình giảm giá tiền mặt sẽ không áp dụng đồng thời với các chương trình tặng quà lớn hoặc trả góp 0%. Vui lòng liên hệ nhân viên để được tư vấn chính xác nhất.',
  },
  {
    question: 'Chương trình thu cũ đổi mới được định giá như thế nào?',
    answer:
      'Kỹ thuật viên của chúng tôi sẽ kiểm tra tình trạng xe cũ của bạn và định giá dựa trên giá thị trường. Sau đó, bạn sẽ được trợ giá thêm từ 1.000.000 - 3.000.000 VNĐ khi nâng cấp lên xe mới.',
  },
];

const openIndex = ref(0);
const toggleFaq = (index) => {
  openIndex.value = openIndex.value === index ? -1 : index;
};
</script>

<template>
  <div>
    <section class="py-12 md:py-20 bg-gray-50/30 font-['Manrope']">
      <div class="container mx-auto px-4 max-w-4xl">
        <div class="text-center mb-8 md:mb-16 space-y-2 md:space-y-4">
          <h2 class="text-2xl md:text-5xl font-black text-gray-900 uppercase tracking-tighter">
            Câu hỏi thường gặp
          </h2>
          <p class="text-[10px] md:text-sm font-bold uppercase tracking-widest text-gray-400">
            Giải đáp nhanh các thắc mắc về ưu đãi
          </p>
        </div>

        <div class="space-y-4">
          <div
            v-for="(faq, index) in faqs"
            :key="index"
            class="group border border-gray-100 rounded-2xl md:rounded-[2rem] overflow-hidden transition-all duration-300"
            :class="
              openIndex === index ? 'bg-gray-50 border-gray-200' : 'bg-white hover:border-gray-200'
            "
          >
            <button
              class="w-full flex items-center justify-between p-5 md:p-8 text-left outline-none"
              @click="toggleFaq(index)"
            >
              <span
                class="text-sm md:text-lg font-black text-gray-900 uppercase tracking-tight pr-4"
                >{{ faq.question }}</span
              >
              <div
                class="w-8 h-8 md:w-10 md:h-10 shrink-0 rounded-full flex items-center justify-center bg-white border border-gray-100 shadow-sm transition-transform duration-500"
                :class="{ 'rotate-180 bg-primary text-white border-primary': openIndex === index }"
              >
                <Icon
                  :name="openIndex === index ? 'ph:minus-bold' : 'ph:plus-bold'"
                  class="text-xs md:text-base"
                />
              </div>
            </button>

            <div v-show="openIndex === index" class="px-5 md:px-8 pb-5 md:pb-8 animate-fade-in">
              <p class="text-gray-500 text-xs md:text-base font-medium leading-relaxed max-w-3xl">
                {{ faq.answer }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-12 md:py-20 bg-gray-50">
      <div class="container mx-auto px-4">
        <div class="bg-gray-900 rounded-[3rem] overflow-hidden relative shadow-2xl">
          <div class="flex flex-col lg:flex-row items-stretch">
            <div class="lg:w-1/2 p-12 lg:p-20 flex flex-col justify-center space-y-8 z-10">
              <div
                class="inline-flex items-center gap-2 px-4 py-2 bg-red-600/10 border border-red-600/20 rounded-full w-fit"
              >
                <span class="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                <span class="text-[10px] font-black text-red-500 uppercase tracking-widest"
                  >Trải nghiệm trực tiếp</span
                >
              </div>

              <h2
                class="text-4xl md:text-5xl lg:text-6xl font-black text-white uppercase tracking-tighter leading-tight"
              >
                Ghé thăm <span class="text-red-600">Showroom</span> <br />
                Nhận thêm quà tặng
              </h2>

              <p class="text-gray-400 text-lg font-medium leading-relaxed">
                Khám phá không gian trưng bày hiện đại của AnhEm Motor. Tận mắt chiêm ngưỡng các
                dòng xe mới nhất và nhận tư vấn chuyên sâu về các chương trình ưu đãi độc quyền chỉ
                có tại cửa hàng.
              </p>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                <div class="flex items-center gap-4 group">
                  <div
                    class="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-red-600 transition-all"
                  >
                    <Icon name="ph:map-pin-fill" class="text-xl text-white" />
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[10px] font-black text-gray-500 uppercase tracking-widest"
                      >Địa điểm</span
                    >
                    <span class="text-sm font-bold text-white">Quận 12, TP. Hồ Chí Minh</span>
                  </div>
                </div>
                <div class="flex items-center gap-4 group">
                  <div
                    class="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center group-hover:bg-red-600 transition-all"
                  >
                    <Icon name="ph:clock-fill" class="text-xl text-white" />
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[10px] font-black text-gray-500 uppercase tracking-widest"
                      >Giờ mở cửa</span
                    >
                    <span class="text-sm font-bold text-white">08:00 - 20:00 (Hàng ngày)</span>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap gap-6 pt-6">
                <NuxtLink
                  to="/support"
                  class="px-10 py-5 bg-red-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-700 hover:scale-105 transition-all shadow-2xl shadow-red-600/30"
                >
                  Đăng ký tham quan
                </NuxtLink>
              </div>
            </div>

            <div class="lg:w-1/2 relative min-h-[400px]">
              <img
                src="/premium_motorcycle_showroom_visit_1778827603878.webp"
                class="w-full h-full object-cover"
                alt="Showroom AnhEm Motor"
              />
              <div
                class="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/40 to-transparent"
              />

              <div
                class="absolute bottom-10 right-10 p-6 bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl animate-bounce-slow"
              >
                <div class="flex flex-col text-center">
                  <span class="text-3xl font-black text-white leading-none">500+</span>
                  <span class="text-[10px] font-black text-red-500 uppercase tracking-widest mt-1"
                    >Lượt khách mỗi ngày</span
                  >
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.5s ease-out forwards;
}
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
@keyframes bounceSlow {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}
.animate-bounce-slow {
  animation: bounceSlow 3s ease-in-out infinite;
}
</style>
