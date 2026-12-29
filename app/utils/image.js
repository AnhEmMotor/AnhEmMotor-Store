const PLACEHOLDER_PRODUCT_IMAGE = '/assets/image/placeholder-product.webp';
const MEDIA_VIEW_PREFIX = 'MediaFile/ViewImageWithResize';

const BRAND_LOGO_MAP = [
  ['honda', '/assets/image/index/brand/honda.webp'],
  ['yamaha', '/assets/image/index/brand/yamaha.webp'],
  ['suzuki', '/assets/image/index/brand/suzuki.webp'],
  ['kawasaki', '/assets/image/index/brand/kawasaki.webp'],
  [
    'vinfast',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/29/Logo_of_VinFast_%283D%29.svg/3840px-Logo_of_VinFast_%283D%29.svg.png',
  ],
  ['piaggio', 'https://inviva.vn/wp-content/uploads/2026/04/logo-piaggio-vector-06.png'],
  ['sym', 'https://icon2.cleanpng.com/20180506/irw/avsqu6kzz.webp'],
  [
    'ducati',
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Ducati_red_logo.svg/1920px-Ducati_red_logo.svg.png',
  ],
];

export const getImageUrl = (path) => {
  if (!path) return PLACEHOLDER_PRODUCT_IMAGE;

  let resolvedPath = path;
  if (typeof resolvedPath === 'string' && resolvedPath.includes(',')) {
    resolvedPath = resolvedPath.split(',')[0].trim();
  }

  if (
    resolvedPath.startsWith('http') ||
    resolvedPath.startsWith('data:') ||
    resolvedPath.startsWith('/assets/')
  ) {
    return resolvedPath;
  }

  const config = useRuntimeConfig();
  const baseURL = config.public.apiUrlForBrowserClient || '';
  const cleanPath = resolvedPath.startsWith('/') ? resolvedPath.substring(1) : resolvedPath;

  if (cleanPath.startsWith(MEDIA_VIEW_PREFIX)) {
    return `${baseURL}/${cleanPath}`;
  }

  return `${baseURL}/${MEDIA_VIEW_PREFIX}?storagePath=${encodeURIComponent(cleanPath)}`;
};

export const getBrandLogo = (brandName) => {
  if (!brandName) return PLACEHOLDER_PRODUCT_IMAGE;

  const name = brandName.toLowerCase();
  const matched = BRAND_LOGO_MAP.find(([key]) => name.includes(key));
  return matched ? matched[1] : PLACEHOLDER_PRODUCT_IMAGE;
};
