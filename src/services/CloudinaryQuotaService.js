import { db, doc, getDoc, setDoc, onSnapshot } from '../firebase/firestore';

const USAGE_DOC = () => doc(db, 'system_configs', 'cloudinary_usage');

const WARNING_THRESHOLD_PERCENT = 80;
const BLOCK_THRESHOLD_PERCENT = 90;
// Conservative monthly local tracker limits for Free plan (used when server API keys aren't set)
const DEFAULT_MONTHLY_UPLOAD_COUNT_LIMIT = 1500;
const DEFAULT_MONTHLY_BYTES_LIMIT = 1500 * 1024 * 1024; // 1.5 GB/month

let lastServerCheckAt = 0;
let cachedStatus = null;

export class CloudinaryQuotaError extends Error {
  constructor(message, status = {}) {
    super(message);
    this.name = 'CloudinaryQuotaError';
    this.isQuotaError = true;
    this.quotaStatus = status;
  }
}

function getCurrentMonthKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function buildStatus(raw = {}) {
  const month = getCurrentMonthKey();
  const isSameMonth = raw.month === month;

  const uploadCount = isSameMonth ? Number(raw.uploadCount || 0) : 0;
  const uploadedBytes = isSameMonth ? Number(raw.uploadedBytes || 0) : 0;
  const serverUsedPercent = isSameMonth && typeof raw.serverUsedPercent === 'number' ? raw.serverUsedPercent : null;

  const countPercent = (uploadCount / DEFAULT_MONTHLY_UPLOAD_COUNT_LIMIT) * 100;
  const bytesPercent = (uploadedBytes / DEFAULT_MONTHLY_BYTES_LIMIT) * 100;
  const localPercent = Math.max(countPercent, bytesPercent);

  const usedPercent = serverUsedPercent !== null
    ? Math.max(serverUsedPercent, localPercent)
    : Number(localPercent.toFixed(1));

  const manualOrErrorBlocked = isSameMonth ? Boolean(raw.isBlocked) : false;
  const isBlocked = manualOrErrorBlocked || usedPercent >= BLOCK_THRESHOLD_PERCENT;
  const isWarning = !isBlocked && usedPercent >= WARNING_THRESHOLD_PERCENT;

  let blockReason = '';
  if (isBlocked) {
    blockReason =
      (isSameMonth && raw.blockReason) ||
      `Cloudinary monthly limit almost reached (${usedPercent.toFixed(1)}%). Uploads are paused to prevent account suspension.`;
  } else if (isWarning) {
    blockReason = `Warning: Cloudinary monthly usage is at ${usedPercent.toFixed(1)}%. Approaching monthly limit.`;
  }

  return {
    month,
    uploadCount,
    uploadedBytes,
    usedPercent: Number(usedPercent.toFixed(1)),
    creditsUsed: isSameMonth ? (raw.creditsUsed ?? null) : null,
    creditsLimit: isSameMonth ? (raw.creditsLimit ?? 25) : 25,
    plan: raw.plan || 'Free',
    source: serverUsedPercent !== null ? 'cloudinary_api' : 'firestore_tracker',
    isWarning,
    isBlocked,
    blockReason,
    lastCheckedAt: raw.lastCheckedAt || null
  };
}

function emitQuotaEvent(status) {
  cachedStatus = status;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('hrj:cloudinary-quota', { detail: status }));
  }
}

export function isCloudinaryLimitErrorMessage(msg = '') {
  const lower = String(msg).toLowerCase();
  return (
    lower.includes('disabled') ||
    lower.includes('quota') ||
    lower.includes('limit') ||
    lower.includes('credit') ||
    lower.includes('rate') ||
    lower.includes('too many requests') ||
    lower.includes('420') ||
    lower.includes('429') ||
    lower.includes('402')
  );
}

export const CloudinaryQuotaService = {
  async refreshFromServer(force = false) {
    const now = Date.now();
    if (!force && now - lastServerCheckAt < 60000 && cachedStatus) {
      return cachedStatus;
    }
    lastServerCheckAt = now;

    try {
      const snap = await getDoc(USAGE_DOC());
      let raw = snap.exists() ? snap.data() : {};

      if (typeof fetch === 'function') {
        try {
          const res = await fetch('/api/cloudinary-usage', { signal: AbortSignal.timeout(8000) });
          if (res.ok) {
            const apiData = await res.json();
            if (apiData?.configured) {
              const month = getCurrentMonthKey();
              raw = {
                ...raw,
                month,
                serverUsedPercent: apiData.usedPercent,
                creditsUsed: apiData.creditsUsed,
                creditsLimit: apiData.creditsLimit,
                plan: apiData.plan,
                isBlocked: apiData.isBlocked || (raw.month === month && raw.isBlocked),
                lastCheckedAt: new Date().toISOString()
              };
              await setDoc(USAGE_DOC(), raw, { merge: true }).catch(() => {});
            }
          }
        } catch {
          // Ignore serverless check error (e.g. local vite dev without vercel dev)
        }
      }

      const status = buildStatus(raw);
      emitQuotaEvent(status);
      return status;
    } catch (err) {
      console.warn('Cloudinary quota check skipped:', err);
      return cachedStatus || buildStatus({});
    }
  },

  async checkBeforeUpload() {
    const status = await this.refreshFromServer(false);
    if (status.isBlocked) {
      emitQuotaEvent(status);
      throw new CloudinaryQuotaError(status.blockReason, status);
    }
    if (status.isWarning) {
      emitQuotaEvent(status);
    }
    return status;
  },

  async recordUploadSuccess(bytes = 0) {
    try {
      const month = getCurrentMonthKey();
      const snap = await getDoc(USAGE_DOC());
      const prev = snap.exists() ? snap.data() : {};
      const isSameMonth = prev.month === month;

      const next = {
        ...prev,
        month,
        uploadCount: (isSameMonth ? Number(prev.uploadCount || 0) : 0) + 1,
        uploadedBytes: (isSameMonth ? Number(prev.uploadedBytes || 0) : 0) + Number(bytes || 0),
        lastUploadAt: new Date().toISOString()
      };
      await setDoc(USAGE_DOC(), next, { merge: true });
      const status = buildStatus(next);
      emitQuotaEvent(status);
      return status;
    } catch (err) {
      console.warn('Failed to record upload usage:', err);
    }
  },

  async recordQuotaError(errorMessage) {
    const month = getCurrentMonthKey();
    const blockReason = `Cloudinary monthly limit reached or account restricted (${errorMessage}). Upload stopped.`;
    try {
      await setDoc(
        USAGE_DOC(),
        {
          month,
          isBlocked: true,
          blockReason,
          lastErrorAt: new Date().toISOString()
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Failed to persist quota block state:', err);
    }
    const status = buildStatus({ month, isBlocked: true, blockReason });
    emitQuotaEvent(status);
    return status;
  },

  subscribe(onUpdate) {
    return onSnapshot(
      USAGE_DOC(),
      (snap) => {
        const status = buildStatus(snap.exists() ? snap.data() : {});
        cachedStatus = status;
        onUpdate(status);
      },
      (err) => {
        console.warn('Cloudinary usage subscription error:', err);
      }
    );
  }
};
