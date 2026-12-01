<script setup>
import { ref, reactive } from 'vue';
import { toast } from 'vue3-toastify';

import BaseInput from '../ui/BaseInput.vue';
import 'vue3-toastify/dist/index.css';

const homeStore = useHomeStore();
const contactStore = useContactStore();
const bikeModels = computed(() =>
  homeStore.featuredProducts.map((product) => product.name).filter(Boolean)
);

const leadForm = reactive({
  fullName: '',
  email: '',
  phone: '',
  bike: '',
});

const isSubmitting = ref(false);

const handleSubmit = async () => {
  if (isSubmitting.value) return;
  if (!validatePhone(leadForm.phone)) {
    toast.error('Số điện thoại không đúng định dạng Việt Nam!');
    return;
  }

  isSubmitting.value = true;
  try {
    const result = await contactStore.submitContact({
      fullName: leadForm.fullName.trim(),
      email: leadForm.email.trim(),
      phone: leadForm.phone,
      subject: 'Tư vấn mua xe',
      message: `Tôi cần tư vấn dòng xe: ${leadForm.bike}`,
    });
    if (result?.success) {
      toast.success('Cảm ơn bạn! Yêu cầu tư vấn đã được gửi.');
      leadForm.phone = '';
      leadForm.bike = '';
      leadForm.fullName = '';
      leadForm.email = '';
    } else {
      toast.error(contactStore.statusMessage || 'Không thể gửi yêu cầu. Vui lòng thử lại.');
    }
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <section class="py-20 bg-gray-900 text-white relative overflow-hidden">
    <div
      class="absolute -top-1/2 -left-1/4 w-[1000px] h-[1000px] bg-red-600/10 blur-[150px] rounded-full pointer-events-none"
    />

    <div class="container mx-auto px-4 relative z-10">
      <div
        class="max-w-5xl mx-auto p-6 sm:p-12 md:p-20 border border-white/10 rounded-24 bg-white/5 backdrop-blur-xl shadow-2xl transition-all hover:border-primary/30"
      >
        <div class="text-center space-y-6 mb-12">
          <h2 class="text-3xl md:text-5xl lg:text-[42px] font-bold leading-tight tracking-tight">
            Bạn chưa biết chọn
            <span class="text-primary">dòng xe phù hợp?</span>
          </h2>
          <p class="text-slate-400 text-lg font-medium max-w-2xl mx-auto leading-relaxed">
            Ghé cửa hàng để được tư vấn & trải nghiệm thực tế, hoặc để lại thông tin để nhận báo giá
            lăn bánh tốt nhất sau 5 phút.
          </p>
        </div>

        <form
          class="grid grid-cols-1 md:grid-cols-2 gap-6 items-end w-full"
          @submit.prevent="handleSubmit"
        >
          <div>
            <BaseInput
              v-model="leadForm.fullName"
              label="Họ và tên"
              required
              class="bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <BaseInput
              v-model="leadForm.email"
              label="Email"
              type="email"
              required
              class="bg-white/5 border-white/10 text-white"
            />
          </div>
          <div>
            <BaseInput
              v-model="leadForm.phone"
              label="Số điện thoại"
              type="tel"
              placeholder="VD: 0912 345 678"
              required
              class="bg-white/5 border-white/10 text-white"
            />
          </div>

          <div>
            <BaseInput
              v-model="leadForm.bike"
              label="Dòng xe quan tâm"
              placeholder="VD: Honda SH 160i"
              required
              list="models"
              class="bg-white/5 border-white/10 text-white"
            />
            <datalist id="models">
              <option v-for="m in bikeModels" :key="m" :value="m" />
            </datalist>
          </div>

          <button
            type="submit"
            class="h-16 px-10 bg-primary hover:bg-primary-dark text-white rounded-2xl font-bold transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 whitespace-nowrap"
            :disabled="isSubmitting"
          >
            {{ isSubmitting ? 'Đang gửi...' : 'Gửi thông tin' }}
            <Icon v-if="!isSubmitting" name="ph:paper-plane-right-bold" />
          </button>
        </form>

        <div
          class="mt-12 flex flex-col md:flex-row items-center justify-center gap-10 text-white/40 font-bold text-xs tracking-wider border-t border-white/5 pt-8"
        >
          <div class="flex items-center gap-2">
            <ClientOnly>
              <Icon name="ph:lock-key-bold" class="text-red-600" />
            </ClientOnly>
            Bảo mật thông tin 100%
          </div>
          <div class="hidden md:block w-px h-4 bg-white/10" />
          <div class="flex items-center gap-2">
            <ClientOnly>
              <Icon name="ph:headset-bold" class="text-red-600" />
            </ClientOnly>
            Tư vấn siêu tốc 24/7
          </div>
        </div>
      </div>
    </div>

    <div
      class="absolute bottom-[-100px] left-1/2 -translate-x-1/2 opacity-10 pointer-events-none select-none"
    >
      <h1 class="text-[30vw] font-black uppercase text-white whitespace-nowrap">ANH EM MOTOR</h1>
    </div>
  </section>
</template>

<style scoped>
@reference "../../assets/main.css";

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(20px) scale(0.5);
  opacity: 0;
}
</style>
