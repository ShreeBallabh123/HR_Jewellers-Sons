import React, { createContext, useState, useEffect } from 'react';
import { bannersApi, DEFAULT_BANNERS } from '../api/banners.api';

export const BannersContext = createContext();

export function BannersProvider({ children }) {
  const [banners, setBanners] = useState(DEFAULT_BANNERS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = bannersApi.subscribeToBanners(
      (data) => {
        setBanners(data);
        setLoading(false);
      },
      (err) => {
        console.error('Banners subscription error:', err);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return (
    <BannersContext.Provider value={{ banners, loading }}>
      {children}
    </BannersContext.Provider>
  );
}
