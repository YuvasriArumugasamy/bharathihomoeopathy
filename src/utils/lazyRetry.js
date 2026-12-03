import React from 'react';

const CHUNK_RELOAD_STORAGE_KEY = 'dhc_chunk_reload_at';
const CHUNK_RELOAD_COOLDOWN_MS = 10_000;

export const isChunkLoadError = (error) => {
  const message = String(error?.message || error || '').toLowerCase();
  const name = String(error?.name || '').toLowerCase();
  return (
    name === 'chunkloaderror' ||
    message.includes('failed to fetch dynamically imported module') ||
    message.includes('importing a module script failed') ||
    message.includes('error loading dynamically imported module') ||
    message.includes('loading chunk') ||
    message.includes('loading css chunk') ||
    message.includes('expected a javascript')
  );
};

export const reloadForFreshAssets = () => {
  try {
    const lastReloadAt = Number(sessionStorage.getItem(CHUNK_RELOAD_STORAGE_KEY) || 0);
    if (Date.now() - lastReloadAt < CHUNK_RELOAD_COOLDOWN_MS) {
      return false;
    }
    sessionStorage.setItem(CHUNK_RELOAD_STORAGE_KEY, String(Date.now()));
  } catch {
    // sessionStorage unavailable; still allow reload attempt
  }

  window.location.reload();
  return true;
};

export const lazyWithRetry = (importer, exportName) =>
  React.lazy(() =>
    importer()
      .then((module) => (exportName ? { default: module[exportName] } : module))
      .catch((error) => {
        if (isChunkLoadError(error) && reloadForFreshAssets()) {
          // Keep Suspense pending while the browser reloads fresh index.html + chunks.
          return new Promise(() => {});
        }
        throw error;
      })
  );
