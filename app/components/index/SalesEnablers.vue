<script setup>
import LoanCalculator from './LoanCalculator.vue';
import { BENEFITS } from '@/constants/benefit.constant';
</script>

<template>
  <section class="py-12 md:py-24 container mx-auto px-6">
    <div
      class="relative bg-white rounded-24 overflow-hidden p-8 md:p-12 lg:p-16 flex flex-col lg:flex-row gap-12 lg:gap-20 items-stretch border border-slate-100 shadow-soft"
    >
      <div class="w-full lg:w-[42%] shrink-0">
        <LoanCalculator />
      </div>

      <div
        class="w-full lg:flex-1 text-slate-900 flex flex-col justify-center space-y-10 lg:pl-10 relative z-10"
      >
        <div class="space-y-6 text-left">
          <div
            class="inline-flex items-center px-4 py-2 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-widest"
          >
            Chương trình đặc biệt
          </div>
          <h2 class="text-4xl md:text-5xl lg:text-[42px] font-bold leading-tight tracking-tight">
            Trả góp <span class="text-primary">0% lãi suất</span> <br class="hidden lg:block" />
            Nhận xe ngay chỉ với CCCD
          </h2>
          <p class="text-slate-500 text-lg font-medium leading-relaxed max-w-xl">
            Hỗ trợ thủ tục trả góp siêu tốc trong 15 phút. Duyệt hồ sơ nhanh chóng, cam kết không
            phát sinh chi phí ẩn.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div
            v-for="benefit in BENEFITS"
            :key="benefit.title"
            class="flex items-start gap-4 group"
          >
            <div
              class="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-all duration-300"
            >
              <ClientOnly>
                <Icon :name="benefit.icon" class="text-2xl" />
              </ClientOnly>
            </div>
            <div class="space-y-1">
              <h4
                class="font-bold text-base text-slate-900 group-hover:text-primary transition-colors"
              >
                {{ benefit.title }}
              </h4>
              <p class="text-sm text-slate-500 font-medium leading-relaxed">
                {{ benefit.description }}
              </p>
            </div>
          </div>
        </div>

        <div class="pt-4">
          <NuxtLink
            to="/support"
            class="inline-flex px-10 py-5 bg-slate-900 text-white rounded-xl font-bold transition-all hover:bg-primary shadow-xl shadow-black/5 hover:-translate-y-1"
          >
            Liên hệ tư vấn trả góp
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
