import { useContext } from 'react';
import { BannersContext } from '../contexts/BannersContext';
import { DEFAULT_BANNERS } from '../api/banners.api';

export function useBanners() {
  const ctx = useContext(BannersContext);
  if (!ctx) {
    return { banners: DEFAULT_BANNERS, loading: false };
  }
  return ctx;
}
