import { useContext } from 'react';
import { StoreContext } from '../context/storeContextDef';
import type { StoreContextValue } from '../context/storeContextDef';

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
