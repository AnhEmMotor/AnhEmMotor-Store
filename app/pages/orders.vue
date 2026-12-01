<script setup>
import { toast } from 'vue3-toastify';
import OrderEmpty from '@/components/order/OrderEmpty.vue';
import OrderList from '@/components/order/OrderList.vue';
import OrderEditModal from '@/components/order/OrderEditModal.vue';
import OrderCancelModal from '@/components/order/OrderCancelModal.vue';
import { useMyOrders } from '@/composables/useMyOrders';
import { extractApiErrorMessage } from '@/utils/api-error';

useSeoMeta({
  title: 'Đơn hàng của tôi',
  description: 'Xem danh sách và trạng thái các đơn hàng bạn đã mua tại AnhEm Motor.',
});

const {
  orderStore,
  orders,
  isLoading,
  isInitialLoading,
  pagination,
  provinces,
  isEditing,
  isCancelModalOpen,
  isSubmittingEdit,
  isSubmittingCancel,
  selectedOrder,
  editForm,
  editErrors,
  openEditModal,
  handleUpdateOrder,
  handleEditProvinceChange,
  handleCancelOrder,
  confirmCancel,
  isCancellable,
  canEdit,
} = useMyOrders({ requireRegion: true });

const isOnlineUnpaid = (order) => {
  const method = String(order?.paymentMethod || '').toLowerCase();
  const statusId = String(order?.statusId || order?.status || '').toLowerCase();
  return (
    ['vnpay', 'payos'].includes(method) &&
    ['pending', 'waiting_deposit', 'waitingdeposit'].includes(statusId)
  );
};

const handleContinuePayment = async (order) => {
  try {
    const url = await orderStore.getPaymentLink(order.id);
    if (!url) {
      toast.warning('Đơn hàng này chưa có link thanh toán.');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  } catch (error) {
    toast.error(extractApiErrorMessage(error, 'Không thể lấy link thanh toán.'));
  }
};
</script>

<template>
  <div class="bg-gray-50 min-h-screen py-12">
    <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="mb-8">
        <h1 class="text-3xl font-black text-gray-900 mb-2">Đơn hàng của tôi</h1>
        <p class="text-gray-500">Quản lý và theo dõi trạng thái các đơn hàng của bạn.</p>
      </div>

      <div v-if="isInitialLoading" class="flex justify-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500" />
      </div>

      <div v-else-if="isLoading" class="flex justify-center py-10">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500" />
      </div>

      <template v-else>
        <OrderEmpty v-if="orders.length === 0" />

        <OrderList
          v-else
          :orders="orders"
          :pagination="pagination"
          :get-status-name="orderStore.getStatusName"
          :is-cancellable="isCancellable"
          :can-edit="canEdit"
          :can-continue-payment="isOnlineUnpaid"
          @edit="openEditModal"
          @cancel="handleCancelOrder"
          @continue-payment="handleContinuePayment"
        />
      </template>
    </div>

    <Teleport to="body">
      <OrderEditModal
        v-model:form="editForm"
        :is-open="isEditing"
        :order="selectedOrder"
        :errors="editErrors"
        :provinces="provinces"
        :is-submitting="isSubmittingEdit"
        :locked-delivery="
          orderStore.lockedStatuses?.deliveryInfo?.includes(
            selectedOrder?.statusId || selectedOrder?.status
          )
        "
        :locked-notes="
          orderStore.lockedStatuses?.notes?.includes(
            selectedOrder?.statusId || selectedOrder?.status
          )
        "
        @close="isEditing = false"
        @save="handleUpdateOrder"
        @change-province="handleEditProvinceChange"
      />

      <OrderCancelModal
        :is-open="isCancelModalOpen"
        :is-submitting="isSubmittingCancel"
        @close="isCancelModalOpen = false"
        @confirm="confirmCancel"
      />
    </Teleport>
  </div>
</template>

<style scoped>
.text-red-500 {
  color: #e31837;
}
.bg-red-500 {
  background-color: #e31837;
}
</style>
