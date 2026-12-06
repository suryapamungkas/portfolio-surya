'use client';

import { useSyncExternalStore } from 'react';

const URL_EVENT = 'sp-url-change';

function subscribeUrlSearch(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('popstate', callback);
  window.addEventListener(URL_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(URL_EVENT, callback);
  };
}

function getClientSearchSnapshot(): string {
  return typeof window === 'undefined' ? '' : window.location.search;
}

function getServerSearchSnapshot(): string {
  return '';
}

/**
 * Reads window.location.search via useSyncExternalStore so static pages stay 100% SSR-visible
 * without Suspense CSR bailout when JavaScript is disabled (M12 / S1).
 */
export function useUrlSearchString(): string {
  return useSyncExternalStore(subscribeUrlSearch, getClientSearchSnapshot, getServerSearchSnapshot);
}

/**
 * Updates a query parameter in place without scrolling or full route reload.
 */
export function replaceUrlQueryParam(key: string, value: string | null): void {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (!value) {
    url.searchParams.delete(key);
  } else {
    url.searchParams.set(key, value);
  }
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`);
  window.dispatchEvent(new Event(URL_EVENT));
}
