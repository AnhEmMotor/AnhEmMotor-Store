import { ref } from 'vue';
import { toast } from 'vue3-toastify';
import { useQueryClient } from '@tanstack/vue-query';
import { useOrderStore } from '@/stores/order.store';
import { usePaginatedQuery } from '@/composables/usePaginatedQuery';
import { extractApiErrorMessage } from '@/utils/api-error';
import { validatePhone } from '@/utils/validator';

export function useMyOrders({ requireRegion = false } = {}) {
  const orderStore = useOrderStore();
  const queryClient = useQueryClient();

  useAsyncData('order-statuses', async () => {
    await orderStore.initStatuses();
    return true;
  });

  const isEditing = ref(false);
  const isCancelModalOpen = ref(false);
  const isSubmittingEdit = ref(false);
  const isSubmittingCancel = ref(false);
  const selectedOrder = ref(null);
  const orderIdToCancel = ref(null);
  const provinces = ref([]);

  const createEmptyErrors = () => ({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    ...(requireRegion ? { provinceId: '', wardCode: '' } : {}),
  });

  const editForm = ref({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    notes: '',
    ...(requireRegion ? { provinceId: null, wardCode: '' } : {}),
  });
  const editErrors = ref(createEmptyErrors());

  const validateEditForm = () => {
    let isValid = true;
    editErrors.value = createEmptyErrors();

    if (requireRegion) {
      if (!editForm.value.provinceId) {
        editErrors.value.provinceId = 'Vui lòng chọn Tỉnh/Thành phố.';
        isValid = false;
      }
      if (!editForm.value.wardCode) {
        editErrors.value.wardCode = 'Vui lòng chọn Phường/Xã.';
        isValid = false;
      }
    }

    if (!editForm.value.customerName?.trim()) {
      editErrors.value.customerName = 'Tên người nhận không được để trống.';
      isValid = false;
    }

    const phone = editForm.value.customerPhone?.trim();
    if (!phone) {
      editErrors.value.customerPhone = 'Số điện thoại không được để trống.';
      isValid = false;
    } else if (!validatePhone(phone)) {
      editErrors.value.customerPhone = 'Số điện thoại Việt Nam không hợp lệ.';
      isValid = false;
    }

    if (!editForm.value.customerAddress?.trim()) {
      editErrors.value.customerAddress = 'Địa chỉ giao hàng không được để trống.';
      isValid = false;
    }

    return isValid;
  };

  const openEditModal = (order) => {
    selectedOrder.value = order;
    editForm.value = {
      customerName: order.customer?.name || '',
      customerPhone: order.customer?.phone || '',
      customerAddress: order.customer?.address || '',
      notes: order.notes || '',
      ...(requireRegion
        ? {
            provinceId: order.customer?.provinceId || null,
            wardCode: order.customer?.wardCode || '',
          }
        : {}),
    };
    editErrors.value = createEmptyErrors();
    isEditing.value = true;
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder.value) return;

    if (!validateEditForm()) {
      toast.error('Vui lòng kiểm tra lại thông tin nhập liệu.');
      return;
    }

    isSubmittingEdit.value = true;
    try {
      const payload = {
        customerName: editForm.value.customerName,
        customerPhone: editForm.value.customerPhone,
        customerAddress: editForm.value.customerAddress,
        notes: editForm.value.notes,
        ...(requireRegion
          ? {
              provinceId: editForm.value.provinceId,
              wardCode: editForm.value.wardCode,
            }
          : {}),
      };

      await orderStore.updateOrderInfo(selectedOrder.value.id, payload);
      toast.success('Cập nhật thông tin đơn hàng thành công!');
      isEditing.value = false;
      await queryClient.invalidateQueries({ queryKey: ['my-orders'] });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Có lỗi xảy ra khi cập nhật đơn hàng.'));
    } finally {
      isSubmittingEdit.value = false;
    }
  };

  const handleEditProvinceChange = (provinceId) => {
    editForm.value.wardCode = '';
    editForm.value.provinceId = provinceId;
  };

  if (requireRegion) {
    onMounted(async () => {
      try {
        const data = await orderStore.fetchProvinces();
        provinces.value = data || [];
      } catch {}
    });
  }

  const filters = ref({});

  const {
    data: orders,
    isLoading,
    isInitialLoading,
    pagination,
  } = usePaginatedQuery({
    queryKey: ['my-orders'],
    queryFn: (params) => orderStore.getMyPurchases(params),
    itemsPerPage: 10,
    filters,
    dataKey: (res) => res.items || [],
  });

  const handleCancelOrder = (orderId) => {
    orderIdToCancel.value = orderId;
    isCancelModalOpen.value = true;
  };

  const confirmCancel = async () => {
    if (!orderIdToCancel.value) return;

    isSubmittingCancel.value = true;
    try {
      await orderStore.cancelOrder(orderIdToCancel.value);
      toast.success('Hủy đơn hàng thành công!');
      isCancelModalOpen.value = false;
      await queryClient.invalidateQueries({ queryKey: ['my-orders'] });
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Có lỗi xảy ra khi hủy đơn hàng.'));
    } finally {
      isSubmittingCancel.value = false;
      orderIdToCancel.value = null;
    }
  };

  const isCancellable = (statusId) => orderStore.cancellableStatuses.includes(statusId);

  const canEdit = (statusId) => {
    if (!statusId) return false;
    if (!orderStore.lockedStatuses) return true;
    const deliveryLocked = orderStore.lockedStatuses.deliveryInfo?.includes(statusId);
    const notesLocked = orderStore.lockedStatuses.notes?.includes(statusId);
    return !deliveryLocked || !notesLocked;
  };

  return {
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
  };
}
