'use client';
import {useSyncExternalStore} from 'react';

const query = '(min-width: 1000px) and (max-width: 1050px)';
function subscribe(notify) {
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
}
export function useTabletRail() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}
