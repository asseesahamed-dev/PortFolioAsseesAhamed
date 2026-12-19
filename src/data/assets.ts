import { AVAILABLE_ASSETS } from 'virtual:portfolio-assets';

/**
 * Returns the asset URL only if the file actually exists inside `public/assets/`.
 * Prevents 404 console errors for optional portrait, certificate, or project images
 * while automatically enabling them the moment the real file is placed on disk.
 */
export function resolveAsset(path?: string): string | undefined {
  if (!path) return undefined;
  return AVAILABLE_ASSETS.has(path) ? path : undefined;
}
