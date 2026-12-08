import { db, doc, getDoc, setDoc, onSnapshot } from '../firebase/firestore';

import bannerGold20 from '../assets/banner_gold_20.webp';
import bannerSavings11_1 from '../assets/banner_savings_11_1.webp';
import bannerOldGold from '../assets/banner_old_gold.webp';
import bannerDiamond50 from '../assets/Gemini_Generated_Image_11boa611boa611bo.png';
import offerSavingsBanner from '../assets/1778492620039-BS--MCPG--Offer---Desktop-Responsive----2400-x-778.webp';
import showroomManifestoBanner from '../assets/f604b099-b1cd-4941-b277-94d746277ae8.jpg';
import offerSavings11_1Banner from '../assets/Gemini_Generated_Image_rw2cj3rw2cj3rw2c.png';
import storefrontLocatorBanner from '../assets/Gemini_Generated_Image_abzyycabzyycabzy.png';
import collectionsBanner1 from '../assets/banner_1.png';
import collectionsBanner2 from '../assets/banner_2.webp';
import goldReserveBannerImg from '../assets/gold_reserve_banner.png';

const BANNERS_DOC = () => doc(db, 'system_configs', 'site_banners');

export const DEFAULT_BANNERS = {
  homePromoBanners: [
    {
      id: 'promo-1',
      img: bannerGold20,
      alt: 'Up to 20% OFF on Making Charges on Plain Gold Jewellery',
      link: 'collections',
      tab: 'Collections',
      metal: 'gold',
      gender: 'all',
      ctaText: 'View Offer',
      enabled: true
    },
    {
      id: 'promo-2',
      img: bannerSavings11_1,
      alt: 'Our Premier 11+1 Gold Saving Plan - Invest for 11 months, get 12th installment as a bonus',
      link: 'savings',
      tab: '',
      metal: 'all',
      gender: 'all',
      ctaText: 'View Offer',
      enabled: true
    },
    {
      id: 'promo-3',
      img: bannerOldGold,
      alt: 'Transform your old gold: Big Gold Upgrade Program',
      link: 'valuation',
      tab: '',
      metal: 'all',
      gender: 'all',
      ctaText: 'View Offer',
      enabled: true
    },
    {
      id: 'promo-4',
      img: bannerDiamond50,
      alt: 'Up to 50% OFF on Making Charges on Diamond Jewellery',
      link: 'collections',
      tab: 'Diamond',
      metal: 'all',
      gender: 'all',
      ctaText: 'View Offer',
      enabled: true
    }
  ],
  homeOfferBanner: {
    img: offerSavingsBanner,
    alt: 'Up to 20% OFF on Making Charges on Plain Gold Jewellery',
    link: 'collections',
    tab: 'Collections',
    metal: 'gold',
    enabled: true
  },
  homeShowroomBanner: {
    img: showroomManifestoBanner,
    alt: 'Visit Our Main Branch Bikaner Tilak Nagar Store Finder',
    link: 'showrooms',
    headingLine1: 'Drop into an HR Jewellers & Sons',
    headingLine2: 'store near you',
    addressLabel: '4-D-37, Near Murti Circle, J.N.V. Colony, Bikaner, Rajasthan 334003',
    enabled: true
  },
  offersTopBanners: [
    {
      id: 'offers-top-1',
      img: offerSavingsBanner,
      alt: 'Gold Mine 11+1 Monthly Installment Plan',
      link: 'savings',
      tab: '',
      enabled: true
    },
    {
      id: 'offers-top-2',
      img: bannerDiamond50,
      alt: 'Up to 50% Off on Making Charges on Diamond Jewellery',
      link: 'collections',
      tab: 'Diamond',
      enabled: true
    }
  ],
  offersSavingsBanner: {
    img: offerSavings11_1Banner,
    alt: 'Gold Mine 11+1 Monthly Installment Plan',
    link: 'savings',
    enabled: true
  },
  offersShowroomBanner: {
    img: storefrontLocatorBanner,
    alt: 'HR Jeweller & Sons Store Locator',
    link: 'showrooms',
    enabled: true
  },
  collectionsBanners: [
    {
      id: 'col-1',
      img: collectionsBanner1,
      alt: 'Offer Banner 1',
      link: '',
      enabled: true
    },
    {
      id: 'col-2',
      img: collectionsBanner2,
      alt: 'Offer Banner 2',
      link: '',
      enabled: true
    }
  ],
  savingsBanner: {
    img: bannerSavings11_1,
    alt: 'Gold Mine 11+1 Monthly Installment Plan',
    enabled: true
  },
  goldReserveBanner: {
    img: goldReserveBannerImg,
    alt: 'Gold Reserve 11+1 Monthly Installment Plan',
    enabled: true
  }
};

export function mergeBannersWithDefaults(data) {
  if (!data || typeof data !== 'object') return DEFAULT_BANNERS;
  return {
    homePromoBanners: Array.isArray(data.homePromoBanners) && data.homePromoBanners.length > 0
      ? data.homePromoBanners.map((b, i) => ({ ...(DEFAULT_BANNERS.homePromoBanners[i] || {}), ...b, img: b.img || DEFAULT_BANNERS.homePromoBanners[i]?.img || '' }))
      : DEFAULT_BANNERS.homePromoBanners,
    homeOfferBanner: {
      ...DEFAULT_BANNERS.homeOfferBanner,
      ...(data.homeOfferBanner || {}),
      img: data.homeOfferBanner?.img || DEFAULT_BANNERS.homeOfferBanner.img
    },
    homeShowroomBanner: {
      ...DEFAULT_BANNERS.homeShowroomBanner,
      ...(data.homeShowroomBanner || {}),
      img: data.homeShowroomBanner?.img || DEFAULT_BANNERS.homeShowroomBanner.img
    },
    offersTopBanners: Array.isArray(data.offersTopBanners) && data.offersTopBanners.length > 0
      ? data.offersTopBanners.map((b, i) => ({ ...(DEFAULT_BANNERS.offersTopBanners[i] || {}), ...b, img: b.img || DEFAULT_BANNERS.offersTopBanners[i]?.img || '' }))
      : DEFAULT_BANNERS.offersTopBanners,
    offersSavingsBanner: {
      ...DEFAULT_BANNERS.offersSavingsBanner,
      ...(data.offersSavingsBanner || {}),
      img: data.offersSavingsBanner?.img || DEFAULT_BANNERS.offersSavingsBanner.img
    },
    offersShowroomBanner: {
      ...DEFAULT_BANNERS.offersShowroomBanner,
      ...(data.offersShowroomBanner || {}),
      img: data.offersShowroomBanner?.img || DEFAULT_BANNERS.offersShowroomBanner.img
    },
    collectionsBanners: Array.isArray(data.collectionsBanners) && data.collectionsBanners.length > 0
      ? data.collectionsBanners.map((b, i) => ({ ...(DEFAULT_BANNERS.collectionsBanners[i] || {}), ...b, img: b.img || DEFAULT_BANNERS.collectionsBanners[i]?.img || '' }))
      : DEFAULT_BANNERS.collectionsBanners,
    savingsBanner: {
      ...DEFAULT_BANNERS.savingsBanner,
      ...(data.savingsBanner || {}),
      img: data.savingsBanner?.img || DEFAULT_BANNERS.savingsBanner.img
    },
    goldReserveBanner: {
      ...DEFAULT_BANNERS.goldReserveBanner,
      ...(data.goldReserveBanner || {}),
      img: data.goldReserveBanner?.img || DEFAULT_BANNERS.goldReserveBanner.img
    },
    lastUpdated: data.lastUpdated || null
  };
}

export const bannersApi = {
  async getBanners() {
    const docSnap = await getDoc(BANNERS_DOC());
    return mergeBannersWithDefaults(docSnap.exists() ? docSnap.data() : null);
  },

  subscribeToBanners(onUpdate, onError) {
    return onSnapshot(
      BANNERS_DOC(),
      (docSnap) => {
        onUpdate(mergeBannersWithDefaults(docSnap.exists() ? docSnap.data() : null));
      },
      onError
    );
  },

  async saveBanners(bannersData) {
    const payload = {
      ...bannersData,
      lastUpdated: new Date().toISOString()
    };
    await setDoc(BANNERS_DOC(), payload, { merge: true });
    return payload;
  }
};
