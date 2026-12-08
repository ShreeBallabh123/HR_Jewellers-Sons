import React, { useState, useEffect } from 'react';
import {
  Image as ImageIcon,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  RotateCcw,
  Upload,
  CheckCircle2,
  MapPin,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { bannersApi, DEFAULT_BANNERS } from '../../api/banners.api';
import { useBanners } from '../../hooks/useBanners';
import { ImageUploadService } from '../../services/ImageUploadService';

const LINK_OPTIONS = [
  { value: '', label: 'No Link (Static)' },
  { value: 'collections', label: 'Collections Page' },
  { value: 'savings', label: '11+1 Gold Mine Savings' },
  { value: 'gold-reserve', label: 'Gold Reserve Plan' },
  { value: 'valuation', label: 'Old Gold Valuation' },
  { value: 'showrooms', label: 'Showrooms & Store Locator' },
  { value: 'offers', label: 'Offers Page' },
  { value: 'gold-coins', label: 'Gold Coins' },
  { value: 'about-us', label: 'About Us' }
];

const TAB_OPTIONS = [
  { value: '', label: 'Default' },
  { value: 'Collections', label: 'All Collections' },
  { value: 'Diamond', label: 'Diamond' },
  { value: 'Rings', label: 'Rings' },
  { value: 'Necklaces', label: 'Necklaces' },
  { value: 'Earrings', label: 'Earrings' },
  { value: 'Bangles', label: 'Bangles' },
  { value: 'Mangalsutra', label: 'Mangalsutra' }
];

const METAL_OPTIONS = [
  { value: 'all', label: 'All Metals' },
  { value: 'gold', label: 'Gold' },
  { value: 'diamond', label: 'Diamond' },
  { value: 'silver', label: 'Silver' },
  { value: 'platinum', label: 'Platinum' }
];

function BannerImageControl({ label, value, onChange, onReset, defaultUrl }) {
  const [uploadStatus, setUploadStatus] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadStatus('Uploading...');
    try {
      const res = await ImageUploadService.uploadImage(file);
      onChange(res.url);
      setUploadStatus('Uploaded!');
    } catch (err) {
      console.error('Banner upload failed:', err);
      setUploadStatus(err?.isQuotaError ? err.message : 'Upload failed (you can paste an image URL below).');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-700">{label}</span>
        {defaultUrl && value !== defaultUrl && (
          <button
            type="button"
            onClick={onReset}
            className="text-[10px] font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1 bg-amber-50 hover:bg-amber-100 px-2 py-1 rounded-md border border-solid border-amber-200 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" /> Reset Default
          </button>
        )}
      </div>

      {value ? (
        <div className="relative w-full aspect-[2400/778] max-h-44 rounded-xl overflow-hidden border border-solid border-zinc-200 bg-zinc-100">
          <img src={value} alt={label} className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className="w-full h-28 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 flex items-center justify-center text-zinc-400 text-xs">
          No banner image selected
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
        <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold cursor-pointer transition-colors">
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" disabled={uploading} />
        </label>
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste image URL (https://...)"
          className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200 bg-white text-zinc-800 focus:outline-none focus:border-[#C8A646]"
        />
      </div>
      {uploadStatus && (
        <p className={`text-[10px] font-semibold ${uploadStatus.includes('failed') ? 'text-amber-700' : 'text-emerald-700'}`}>
          {uploadStatus}
        </p>
      )}
    </div>
  );
}

function BannerMetaFields({ item, onChange, showLink = true, showTab = false, showMetal = false, showCta = false }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
      <div>
        <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">Alt / Title Text</label>
        <input
          type="text"
          value={item.alt || ''}
          onChange={(e) => onChange({ ...item, alt: e.target.value })}
          className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200 bg-white text-zinc-800"
          placeholder="Banner description"
        />
      </div>

      {showLink && (
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">Click Destination</label>
          <select
            value={item.link || ''}
            onChange={(e) => onChange({ ...item, link: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200 bg-white text-zinc-800"
          >
            {LINK_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )}

      {showTab && (
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">Collection Tab</label>
          <select
            value={item.tab || ''}
            onChange={(e) => onChange({ ...item, tab: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200 bg-white text-zinc-800"
          >
            {TAB_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )}

      {showMetal && (
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">Metal Filter</label>
          <select
            value={item.metal || 'all'}
            onChange={(e) => onChange({ ...item, metal: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200 bg-white text-zinc-800"
          >
            {METAL_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      )}

      {showCta && (
        <div>
          <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">Button Label</label>
          <input
            type="text"
            value={item.ctaText ?? 'View Offer'}
            onChange={(e) => onChange({ ...item, ctaText: e.target.value })}
            className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200 bg-white text-zinc-800"
            placeholder="View Offer"
          />
        </div>
      )}

      <div className="flex items-end pb-1">
        <label className="inline-flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={item.enabled !== false}
            onChange={(e) => onChange({ ...item, enabled: e.target.checked })}
            className="w-4 h-4 accent-[#C8A646]"
          />
          <span className="text-xs font-bold text-zinc-700">Visible on Website</span>
        </label>
      </div>
    </div>
  );
}

export default function AdminBanners({ setAdminNotification }) {
  const { banners } = useBanners();
  const [draft, setDraft] = useState(banners || DEFAULT_BANNERS);
  const [saving, setSaving] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    if (banners) {
      setDraft(banners);
    }
  }, [banners]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await bannersApi.saveBanners(draft);
      setAdminNotification?.({
        message: 'All user panel banners & showroom address updated live!',
        type: 'success'
      });
    } catch (err) {
      console.error('Failed to save banners:', err);
      setAdminNotification?.({
        message: 'Failed to save banners: ' + (err.message || 'Unknown error'),
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    if (!window.confirm('Reset all banners and showroom address to built-in defaults?')) return;
    setSaving(true);
    try {
      await bannersApi.saveBanners(DEFAULT_BANNERS);
      setDraft(DEFAULT_BANNERS);
      setAdminNotification?.({
        message: 'All banners reset to defaults.',
        type: 'success'
      });
    } catch (err) {
      setAdminNotification?.({
        message: 'Failed to reset banners: ' + (err.message || 'Unknown error'),
        type: 'error'
      });
    } finally {
      setSaving(false);
    }
  };

  const moveItem = (listKey, index, direction) => {
    const list = [...(draft[listKey] || [])];
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    setDraft((prev) => ({ ...prev, [listKey]: list }));
  };

  const updateListItem = (listKey, index, updated) => {
    setDraft((prev) => {
      const list = [...(prev[listKey] || [])];
      list[index] = updated;
      return { ...prev, [listKey]: list };
    });
  };

  const removeListItem = (listKey, index) => {
    setDraft((prev) => {
      const list = [...(prev[listKey] || [])];
      if (list.length <= 1) return prev;
      list.splice(index, 1);
      return { ...prev, [listKey]: list };
    });
  };

  const addSlide = (listKey, template) => {
    setDraft((prev) => ({
      ...prev,
      [listKey]: [...(prev[listKey] || []), { ...template, id: `${listKey}-${Date.now()}` }]
    }));
  };

  const sections = [
    { id: 'home', label: 'Home Page Banners' },
    { id: 'offers', label: 'Offers Page Banners' },
    { id: 'collections', label: 'Collections Carousel' },
    { id: 'schemes', label: 'Savings & Gold Reserve' }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto text-left">
      {/* Header */}
      <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-[#A88038] text-[10px] font-extrabold uppercase tracking-[0.2em] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Dynamic Storefront Media</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight">
            User Panel Banners &amp; Showroom Address
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Update any banner across Home, Offers, Collections, Savings &amp; Gold Reserve pages in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetAll}
            disabled={saving}
            className="px-4 py-2.5 rounded-xl border border-solid border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 cursor-pointer border-none shadow-sm disabled:opacity-60"
          >
            <Save className="w-4 h-4 text-[#E6C687]" />
            {saving ? 'Saving...' : 'Save & Publish Banners'}
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {sections.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => setActiveSection(sec.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border border-solid ${
              activeSection === sec.id
                ? 'bg-zinc-950 text-white border-zinc-950 shadow-xs'
                : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300'
            }`}
          >
            {sec.label}
          </button>
        ))}
      </div>

      {/* HOME PAGE BANNERS */}
      {activeSection === 'home' && (
        <div className="space-y-6">
          {/* Promo Carousel */}
          <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-solid border-zinc-100 pb-4">
              <div>
                <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Home Promo Carousel Slides</h2>
                <p className="text-xs text-zinc-500">Main rotating offer banners on the Home page.</p>
              </div>
              <button
                type="button"
                onClick={() => addSlide('homePromoBanners', {
                  img: DEFAULT_BANNERS.homePromoBanners[0].img,
                  alt: 'New Jewellery Offer Banner',
                  link: 'collections',
                  tab: 'Collections',
                  metal: 'all',
                  gender: 'all',
                  ctaText: 'View Offer',
                  enabled: true
                })}
                className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-solid border-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
              >
                <Plus className="w-3.5 h-3.5" /> Add Slide
              </button>
            </div>

            <div className="space-y-4">
              {(draft.homePromoBanners || []).map((slide, idx) => (
                <div key={slide.id || idx} className="p-4 rounded-xl border border-solid border-zinc-200 bg-zinc-50/50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-zinc-800">Slide #{idx + 1}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveItem('homePromoBanners', idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg bg-white border border-solid border-zinc-200 text-zinc-600 disabled:opacity-40 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem('homePromoBanners', idx, 1)}
                        disabled={idx === draft.homePromoBanners.length - 1}
                        className="p-1.5 rounded-lg bg-white border border-solid border-zinc-200 text-zinc-600 disabled:opacity-40 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {draft.homePromoBanners.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeListItem('homePromoBanners', idx)}
                          className="p-1.5 rounded-lg bg-red-50 border border-solid border-red-200 text-red-600 hover:bg-red-100 cursor-pointer"
                          title="Remove Slide"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <BannerImageControl
                    label={`Promo Slide ${idx + 1} Image`}
                    value={slide.img}
                    defaultUrl={DEFAULT_BANNERS.homePromoBanners[idx]?.img}
                    onChange={(url) => updateListItem('homePromoBanners', idx, { ...slide, img: url })}
                    onReset={() => updateListItem('homePromoBanners', idx, { ...slide, img: DEFAULT_BANNERS.homePromoBanners[idx]?.img || '' })}
                  />

                  <BannerMetaFields
                    item={slide}
                    onChange={(updated) => updateListItem('homePromoBanners', idx, updated)}
                    showLink
                    showTab
                    showMetal
                    showCta
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Home Plain Gold Offer Banner */}
          <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Home Mid-Page Offer Banner</h2>
            <BannerImageControl
              label="Plain Gold Jewellery Offer Banner"
              value={draft.homeOfferBanner?.img}
              defaultUrl={DEFAULT_BANNERS.homeOfferBanner.img}
              onChange={(url) => setDraft((prev) => ({ ...prev, homeOfferBanner: { ...prev.homeOfferBanner, img: url } }))}
              onReset={() => setDraft((prev) => ({ ...prev, homeOfferBanner: { ...prev.homeOfferBanner, img: DEFAULT_BANNERS.homeOfferBanner.img } }))}
            />
            <BannerMetaFields
              item={draft.homeOfferBanner || {}}
              onChange={(updated) => setDraft((prev) => ({ ...prev, homeOfferBanner: updated }))}
              showLink
              showTab
              showMetal
            />
          </div>

          {/* Home Showroom Locator Banner & Address */}
          <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#A88038]" />
              <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Showroom Locator Banner &amp; Address</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">Locator Heading Line 1</label>
                <input
                  type="text"
                  value={draft.homeShowroomBanner?.headingLine1 || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, homeShowroomBanner: { ...prev.homeShowroomBanner, headingLine1: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">Locator Heading Line 2</label>
                <input
                  type="text"
                  value={draft.homeShowroomBanner?.headingLine2 || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, homeShowroomBanner: { ...prev.homeShowroomBanner, headingLine2: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">Showroom Address (Shown on Home &amp; Footer)</label>
                <input
                  type="text"
                  value={draft.homeShowroomBanner?.addressLabel || ''}
                  onChange={(e) => setDraft((prev) => ({ ...prev, homeShowroomBanner: { ...prev.homeShowroomBanner, addressLabel: e.target.value } }))}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-solid border-zinc-200"
                  placeholder="4-D-37, Near Murti Circle, J.N.V. Colony, Bikaner, Rajasthan 334003"
                />
              </div>
            </div>

            <BannerImageControl
              label="Showroom Locator Banner Image"
              value={draft.homeShowroomBanner?.img}
              defaultUrl={DEFAULT_BANNERS.homeShowroomBanner.img}
              onChange={(url) => setDraft((prev) => ({ ...prev, homeShowroomBanner: { ...prev.homeShowroomBanner, img: url } }))}
              onReset={() => setDraft((prev) => ({ ...prev, homeShowroomBanner: { ...prev.homeShowroomBanner, img: DEFAULT_BANNERS.homeShowroomBanner.img } }))}
            />
            <BannerMetaFields
              item={draft.homeShowroomBanner || {}}
              onChange={(updated) => setDraft((prev) => ({ ...prev, homeShowroomBanner: updated }))}
              showLink
            />
          </div>
        </div>
      )}

      {/* OFFERS PAGE BANNERS */}
      {activeSection === 'offers' && (
        <div className="space-y-6">
          <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-5">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Offers Page Top Grid (2 Banners)</h2>
            {(draft.offersTopBanners || []).map((item, idx) => (
              <div key={item.id || idx} className="p-4 rounded-xl border border-solid border-zinc-200 bg-zinc-50/50 space-y-3">
                <BannerImageControl
                  label={`Offers Top Banner ${idx + 1}`}
                  value={item.img}
                  defaultUrl={DEFAULT_BANNERS.offersTopBanners[idx]?.img}
                  onChange={(url) => updateListItem('offersTopBanners', idx, { ...item, img: url })}
                  onReset={() => updateListItem('offersTopBanners', idx, { ...item, img: DEFAULT_BANNERS.offersTopBanners[idx]?.img || '' })}
                />
                <BannerMetaFields
                  item={item}
                  onChange={(updated) => updateListItem('offersTopBanners', idx, updated)}
                  showLink
                  showTab
                />
              </div>
            ))}
          </div>

          <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Offers 11+1 Savings Banner</h2>
            <BannerImageControl
              label="11+1 Savings Scheme Banner"
              value={draft.offersSavingsBanner?.img}
              defaultUrl={DEFAULT_BANNERS.offersSavingsBanner.img}
              onChange={(url) => setDraft((prev) => ({ ...prev, offersSavingsBanner: { ...prev.offersSavingsBanner, img: url } }))}
              onReset={() => setDraft((prev) => ({ ...prev, offersSavingsBanner: { ...prev.offersSavingsBanner, img: DEFAULT_BANNERS.offersSavingsBanner.img } }))}
            />
            <BannerMetaFields
              item={draft.offersSavingsBanner || {}}
              onChange={(updated) => setDraft((prev) => ({ ...prev, offersSavingsBanner: updated }))}
              showLink
            />
          </div>

          <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Offers Storefront Locator Banner</h2>
            <BannerImageControl
              label="Storefront Locator Banner"
              value={draft.offersShowroomBanner?.img}
              defaultUrl={DEFAULT_BANNERS.offersShowroomBanner.img}
              onChange={(url) => setDraft((prev) => ({ ...prev, offersShowroomBanner: { ...prev.offersShowroomBanner, img: url } }))}
              onReset={() => setDraft((prev) => ({ ...prev, offersShowroomBanner: { ...prev.offersShowroomBanner, img: DEFAULT_BANNERS.offersShowroomBanner.img } }))}
            />
            <BannerMetaFields
              item={draft.offersShowroomBanner || {}}
              onChange={(updated) => setDraft((prev) => ({ ...prev, offersShowroomBanner: updated }))}
              showLink
            />
          </div>
        </div>
      )}

      {/* COLLECTIONS CAROUSEL */}
      {activeSection === 'collections' && (
        <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-solid border-zinc-100 pb-4">
            <div>
              <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Collections Page Top Carousel</h2>
              <p className="text-xs text-zinc-500">Full-width rotating banners at the top of the Collections catalog.</p>
            </div>
            <button
              type="button"
              onClick={() => addSlide('collectionsBanners', {
                img: DEFAULT_BANNERS.collectionsBanners[0].img,
                alt: 'Collections Offer Banner',
                link: '',
                enabled: true
              })}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-solid border-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
            >
              <Plus className="w-3.5 h-3.5" /> Add Banner
            </button>
          </div>

          <div className="space-y-4">
            {(draft.collectionsBanners || []).map((item, idx) => (
              <div key={item.id || idx} className="p-4 rounded-xl border border-solid border-zinc-200 bg-zinc-50/50 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-zinc-800">Collections Banner #{idx + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveItem('collectionsBanners', idx, -1)}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg bg-white border border-solid border-zinc-200 text-zinc-600 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem('collectionsBanners', idx, 1)}
                      disabled={idx === draft.collectionsBanners.length - 1}
                      className="p-1.5 rounded-lg bg-white border border-solid border-zinc-200 text-zinc-600 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    {draft.collectionsBanners.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeListItem('collectionsBanners', idx)}
                        className="p-1.5 rounded-lg bg-red-50 border border-solid border-red-200 text-red-600 hover:bg-red-100 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <BannerImageControl
                  label={`Collections Banner ${idx + 1} Image`}
                  value={item.img}
                  defaultUrl={DEFAULT_BANNERS.collectionsBanners[idx]?.img}
                  onChange={(url) => updateListItem('collectionsBanners', idx, { ...item, img: url })}
                  onReset={() => updateListItem('collectionsBanners', idx, { ...item, img: DEFAULT_BANNERS.collectionsBanners[idx]?.img || '' })}
                />

                <BannerMetaFields
                  item={item}
                  onChange={(updated) => updateListItem('collectionsBanners', idx, updated)}
                  showLink
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SAVINGS & GOLD RESERVE */}
      {activeSection === 'schemes' && (
        <div className="space-y-6">
          <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">11+1 Gold Mine Savings Page Banner</h2>
            <BannerImageControl
              label="Savings Page Hero Banner (Desktop & Mobile)"
              value={draft.savingsBanner?.img}
              defaultUrl={DEFAULT_BANNERS.savingsBanner.img}
              onChange={(url) => setDraft((prev) => ({ ...prev, savingsBanner: { ...prev.savingsBanner, img: url } }))}
              onReset={() => setDraft((prev) => ({ ...prev, savingsBanner: { ...prev.savingsBanner, img: DEFAULT_BANNERS.savingsBanner.img } }))}
            />
            <BannerMetaFields
              item={draft.savingsBanner || {}}
              onChange={(updated) => setDraft((prev) => ({ ...prev, savingsBanner: updated }))}
              showLink={false}
            />
          </div>

          <div className="bg-white border border-solid border-zinc-200 rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="text-sm font-black text-zinc-900 uppercase tracking-wider">Gold Reserve Page Banner</h2>
            <BannerImageControl
              label="Gold Reserve Hero Banner (Desktop & Mobile)"
              value={draft.goldReserveBanner?.img}
              defaultUrl={DEFAULT_BANNERS.goldReserveBanner.img}
              onChange={(url) => setDraft((prev) => ({ ...prev, goldReserveBanner: { ...prev.goldReserveBanner, img: url } }))}
              onReset={() => setDraft((prev) => ({ ...prev, goldReserveBanner: { ...prev.goldReserveBanner, img: DEFAULT_BANNERS.goldReserveBanner.img } }))}
            />
            <BannerMetaFields
              item={draft.goldReserveBanner || {}}
              onChange={(updated) => setDraft((prev) => ({ ...prev, goldReserveBanner: updated }))}
              showLink={false}
            />
          </div>
        </div>
      )}
    </div>
  );
}
