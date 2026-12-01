import { computed } from 'vue';

export function useStoreContact() {
  const config = useRuntimeConfig();
  const contact = computed(() => ({
    phone: config.public.contactPhone || '',
    email: config.public.contactEmail || '',
    address: config.public.contactAddress || '',
    zaloUrl: config.public.zaloUrl || '',
    youtubeUrl: config.public.youtubeUrl || '',
  }));
  const phoneHref = computed(() => {
    const phone = contact.value.phone.replace(/[^\d+]/g, '');
    return phone ? `tel:${phone}` : '';
  });
  const mapUrl = computed(() =>
    contact.value.address
      ? `https://maps.google.com/maps?q=${encodeURIComponent(contact.value.address)}&output=embed`
      : ''
  );

  return { contact, phoneHref, mapUrl };
}
