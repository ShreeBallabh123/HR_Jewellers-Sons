import { uploadApi } from '../api/upload.api';
import { compressImage } from '../utils/imageCompressor';
import {
  CloudinaryQuotaService,
  CloudinaryQuotaError,
  isCloudinaryLimitErrorMessage
} from './CloudinaryQuotaService';

export const ImageUploadService = {
  // Upload media (Image or Video) with automatic client-side compression & monthly limit guard
  async uploadImage(file, timeoutMs = 90000) {
    // 1. Check Cloudinary monthly limit BEFORE attempting upload
    await CloudinaryQuotaService.checkBeforeUpload();

    const cloudinaryCloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const cloudinaryPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    const isVideo = file.type?.startsWith('video/') || /\.(mp4|webm|mov|mkv|avi|m4v)$/i.test(file.name || '');
    const resourceType = isVideo ? 'video' : 'image';

    // Compress image before uploading (reduces 5MB-10MB photos to ~80KB-120KB)
    let uploadPayload = file;
    if (!isVideo) {
      try {
        uploadPayload = await compressImage(file, {
          maxWidth: 1280,
          maxHeight: 1280,
          quality: 0.82,
          outputType: 'image/webp'
        });
      } catch (compErr) {
        console.warn('Pre-upload image compression skipped:', compErr);
      }
    }

    if (cloudinaryCloudName && cloudinaryPreset) {
      try {
        const formData = new FormData();
        formData.append('file', uploadPayload);
        formData.append('upload_preset', cloudinaryPreset);

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/${resourceType}/upload`,
          {
            method: 'POST',
            body: formData,
            signal: controller.signal
          }
        );

        clearTimeout(timeoutId);

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          const errMsg = errData.error?.message || `Cloudinary ${resourceType} upload failed with status ${response.status}`;
          if (response.status === 401 || response.status === 402 || response.status === 420 || response.status === 429 || isCloudinaryLimitErrorMessage(errMsg)) {
            const status = await CloudinaryQuotaService.recordQuotaError(errMsg);
            throw new CloudinaryQuotaError(status.blockReason, status);
          }
          throw new Error(errMsg);
        }

        const data = await response.json();
        await CloudinaryQuotaService.recordUploadSuccess(uploadPayload.size || file.size || 0);

        return {
          name: file.name,
          url: data.secure_url || data.url,
          publicId: data.public_id,
          resourceType: data.resource_type || resourceType,
          isVideo
        };
      } catch (err) {
        if (err instanceof CloudinaryQuotaError || err?.isQuotaError) {
          throw err;
        }
        console.warn(`Cloudinary ${resourceType} upload failed, falling back to Firebase Storage:`, err);
      }
    }

    // Firebase storage fallback with timeout protection
    return await uploadApi.uploadFile(file, isVideo ? 'videos' : 'products');
  }
};
