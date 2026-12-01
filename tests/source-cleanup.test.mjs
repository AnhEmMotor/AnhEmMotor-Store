import assert from 'node:assert/strict';
import test from 'node:test';
import { useAssetUrl } from '../app/composables/useAssetUrl.js';
import { layoutRepository } from '../app/core/infrastructure/repositories/layout.repository.js';

test('media URLs use the configured backend without duplicate slashes', (t) => {
  t.after(() => delete globalThis.useRuntimeConfig);
  globalThis.useRuntimeConfig = () => ({
    public: { apiUrlForBrowserClient: 'https://media.store.test/' },
  });

  assert.equal(
    useAssetUrl('products\\bike.webp'),
    'https://media.store.test/api/v1/MediaFile/view-image/products/bike.webp'
  );
  assert.equal(
    useAssetUrl('/api/v1/MediaFile/view-image/bike.webp'),
    'https://media.store.test/api/v1/MediaFile/view-image/bike.webp'
  );
  assert.equal(useAssetUrl('/assets/image/logo.webp'), '/assets/image/logo.webp');
  assert.equal(useAssetUrl('https://cdn.store.test/bike.webp'), 'https://cdn.store.test/bike.webp');
});

test('missing media configuration never sends the browser to localhost', (t) => {
  t.after(() => delete globalThis.useRuntimeConfig);
  globalThis.useRuntimeConfig = () => ({ public: {} });
  assert.equal(useAssetUrl('bike.webp'), '/api/v1/MediaFile/view-image/bike.webp');

  globalThis.useRuntimeConfig = () => {
    throw new Error('No Nuxt context');
  };
  assert.equal(useAssetUrl('bike.webp'), '/api/v1/MediaFile/view-image/bike.webp');
});

test('footer uses deployment contact settings and omits unconfigured social links', async (t) => {
  t.after(() => delete globalThis.useRuntimeConfig);
  globalThis.useRuntimeConfig = () => ({
    public: {
      contactPhone: '+84 987 654 321',
      contactEmail: 'support@store.test',
      contactAddress: 'Configured showroom address',
      youtubeUrl: 'https://youtube.com/@configured-store',
    },
  });

  const footer = await layoutRepository.getFooterData();
  assert.equal(footer.contact.phone, '+84 987 654 321');
  assert.equal(footer.contact.email, 'support@store.test');
  assert.equal(footer.contact.address, 'Configured showroom address');
  assert.deepEqual(footer.contact.socials, [
    { name: 'youtube', icon: 'fa6-brands:youtube', url: 'https://youtube.com/@configured-store' },
  ]);
});

test('sitemap uses only the configured internal API and existing compare route', async (t) => {
  t.after(() => {
    delete globalThis.defineEventHandler;
    delete globalThis.useRuntimeConfig;
    delete globalThis.$fetch;
  });
  globalThis.defineEventHandler = (handler) => handler;
  let apiUrl;
  const calls = [];
  globalThis.useRuntimeConfig = () => ({ internalApiUrlForServer: apiUrl });
  globalThis.$fetch = async (url) => {
    calls.push(url);
    return { productSlugs: ['sample-bike'] };
  };
  const { default: handler } = await import('../server/api/dynamic-sitemap.get.js');

  assert.deepEqual(await handler({}), []);
  assert.deepEqual(calls, []);

  apiUrl = 'https://internal.store.test';
  const entries = await handler({});
  assert.deepEqual(calls, ['https://internal.store.test/api/v1/Product/sitemap-slugs']);
  assert.deepEqual(
    entries.map((entry) => entry.loc),
    ['/product/sample-bike', '/bang-gia', '/compare']
  );
});
