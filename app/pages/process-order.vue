<script setup>
import { onMounted, watch } from 'vue';
import { useCart } from '~/composables/useCart';
import { useAuthStore } from '~/stores/auth.store';
import { useOrderStore } from '~/stores/order.store';
import { extractApiErrorMessage } from '@/utils/api-error';

import CheckoutShippingForm from '@/components/checkout/CheckoutShippingForm.vue';
import CheckoutPaymentMethod from '@/components/checkout/CheckoutPaymentMethod.vue';
import CheckoutOrderSummary from '@/components/checkout/CheckoutOrderSummary.vue';

useSeoMeta({
  title: 'Thanh Toán',
  description: 'Hoàn tất đơn hàng của bạn tại AnhEmMotor.',
  ogTitle: 'Thanh Toán',
  ogDescription: 'Hoàn tất đơn hàng của bạn tại AnhEmMotor.',
  ogImage: '/assets/image/index/index-banner-bg.webp',
  twitterTitle: 'Thanh Toán',
  twitterDescription: 'Hoàn tất đơn hàng của bạn tại AnhEmMotor.',
  twitterImage: '/assets/image/index/index-banner-bg.webp',
});

useHead({
  link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
});

const { cartItems, cartDetails, clearCart } = useCart();
const authStore = useAuthStore();
const orderStore = useOrderStore();

onMounted(() => {
  orderStore.clearOrder();
  orderStore.initShippingInfo(authStore.user);
});

watch(
  () => [orderStore.shippingInfo.wardCode, cartDetails.value],
  () => {
    if (orderStore.shippingInfo.wardCode) {
      orderStore.calculateShippingFee(cartDetails.value);
    }
  },
  { deep: true }
);

const handleCheckout = async () => {
  if (!orderStore.validateShippingInfo()) {
    const instance = useNuxtApp();
    instance.$toast.error('Vui long kiem tra lai thong tin nhan hang!');
    return;
  }
  try {
    const order = await orderStore.createOrder(cartDetails.value);
    if (order?.id) {
      clearCart();
      const instance = useNuxtApp();
      const paymentMethod = orderStore.shippingInfo.paymentMethod;
      if (paymentMethod?.toLowerCase() === 'cod') {
        instance.$toast.success('Dat hang thanh cong!');
        navigateTo(`/order-success?id=${order.id}`);
      } else {
        instance.$toast.info('Dang chuyen den trang thanh toan...');
        try {
          const url = await orderStore.getPaymentLink(order.id);
          if (!url) {
            throw new Error('Không nhận được link thanh toán.');
          }
          window.location.href = url;
        } catch (paymentError) {
          const message = extractApiErrorMessage(paymentError, 'Không thể mở cổng thanh toán.');
          instance.$toast.warning(`Đơn hàng đã được tạo nhưng chưa thể thanh toán: ${message}`);
          await navigateTo({
            path: '/payment-unavailable',
            query: {
              id: order.id,
              method: paymentMethod,
              reason: 'unavailable',
            },
          });
        }
      }
    }
  } catch {
    const instance = useNuxtApp();
    instance.$toast.error(orderStore.error || 'Co loi xay ra khi dat hang.');
  }
};
</script>

<template>
  <main class="min-h-screen bg-gray-50 py-12">
    <CommonFullLoading
      :show="orderStore.isLoading || orderStore.isRedirecting"
      text="Đang xử lý đơn hàng..."
    />
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ClientOnly>
        <div v-if="cartItems.length === 0 && !orderStore.isRedirecting" class="py-20 text-center">
          <div
            class="w-24 h-24 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center text-4xl mx-auto mb-6"
          >
            <Icon name="fa6-solid:cart-shopping" />
          </div>
          <h2 class="text-2xl font-black text-gray-900 mb-2">Giỏ hàng của bạn đang trống</h2>
          <p class="text-gray-500 mb-8">
            Vui lòng thêm sản phẩm vào giỏ hàng trước khi thanh toán.
          </p>
          <NuxtLink
            to="/products"
            class="inline-flex items-center px-8 py-4 bg-red-600 text-white font-black rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-red-600/20 uppercase text-sm tracking-widest"
          >
            Quay lại mua sắm
          </NuxtLink>
        </div>

        <div v-else class="flex flex-col lg:flex-row gap-8">
          <div class="flex-1 space-y-6">
            <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h1 class="text-2xl font-black text-gray-900 flex items-center gap-3">
                <Icon name="fa6-solid:truck-fast" class="text-red-600" />
                THÔNG TIN THANH TOÁN
              </h1>
            </div>

            <CheckoutShippingForm />

            <CheckoutPaymentMethod v-model="orderStore.selectedPaymentMethod" />
          </div>

          <CheckoutOrderSummary @place-order="handleCheckout" />
        </div>

        <template #fallback>
          <div class="flex flex-col lg:flex-row gap-8 animate-pulse">
            <div class="flex-1 space-y-6">
              <div class="h-20 bg-gray-200 rounded-2xl" />
              <div class="h-64 bg-gray-200 rounded-3xl" />
              <div class="h-48 bg-gray-200 rounded-3xl" />
            </div>
            <div class="lg:w-[460px]">
              <div class="h-[500px] bg-gray-200 rounded-3xl" />
            </div>
          </div>
        </template>
      </ClientOnly>
    </div>
  </main>
</template>

<style scoped>
@reference "../assets/main.css";
</style>
