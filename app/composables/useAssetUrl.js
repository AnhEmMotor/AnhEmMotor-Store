export const useAssetUrl = (path) => {
  if (!path) return '';
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('/assets/')
  )
    return path;

  let config;
  try {
    config = useRuntimeConfig();
  } catch {
    config = {};
  }

  const baseUrl = (config.public?.apiUrlForBrowserClient || '').replace(/\/+$/, '');
  let cleanPath = path.replace(/\\/g, '/');
  cleanPath = cleanPath.startsWith('/') ? cleanPath.substring(1) : cleanPath;

  if (cleanPath.startsWith('MediaFile/ViewImageWithResize')) {
    return `${baseUrl}/${cleanPath}`;
  }

  return `${baseUrl}/MediaFile/ViewImageWithResize?storagePath=${encodeURIComponent(cleanPath)}`;
};
