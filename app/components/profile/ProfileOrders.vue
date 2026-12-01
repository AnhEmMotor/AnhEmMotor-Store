<script setup>
import OrderEmpty from '@/components/order/OrderEmpty.vue';
import OrderList from '@/components/order/OrderList.vue';
import OrderEditModal from '@/components/order/OrderEditModal.vue';
import OrderCancelModal from '@/components/order/OrderCancelModal.vue';
import { useMyOrders } from '@/composables/useMyOrders';

const {
  orderStore,
  orders,
  isLoading,
  isInitialLoading,
  pagination,
  isEditing,
  isCancelModalOpen,
  isSubmittingEdit,
  isSubmittingCancel,
  selectedOrder,
  editForm,
  editErrors,
  openEditModal,
  handleUpdateOrder,
  handleCancelOrder,
  confirmCancel,
  isCancellable,
  canEdit,
} = useMyOrders({ requireRegion: false });
</script>

<template>
  <div class="bg-white rounded-lg shadow-sm border border-gray-100 p-6 animate-fadeIn">
    <div class="border-b border-gray-100 pb-4 mb-5">
      <h3 class="text-xl font-bold text-gray-900">Đơn hàng của tôi</h3>
      <p class="text-sm text-gray-500 mt-1">
        Xem lịch sử mua hàng và theo dõi trạng thái đơn hàng của bạn.
      </p>
    </div>

    <div v-if="isInitialLoading" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>

    <div v-else-if="isLoading" class="flex justify-center py-10">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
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
        @edit="openEditModal"
        @cancel="handleCancelOrder"
      />
    </template>

    <Teleport to="body">
      <OrderEditModal
        v-model:form="editForm"
        :is-open="isEditing"
        :order="selectedOrder"
        :errors="editErrors"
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
.animate-fadeIn {
  animation: fadeIn 0.5s ease-out forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
