import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '../services/firebase';
import { api } from './api';

const storage = getStorage(app);

/**
 * Compress image to fit within size limit
 * @param {File} file - Original image file
 * @param {number} maxSizeKB - Maximum size in KB (default 200KB)
 * @param {number} quality - JPEG quality 0-1 (default 0.8)
 * @returns {Promise<string>} - Compressed base64 image
 */
const compressImage = async (file, maxSizeKB = 200, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Calculate new dimensions to reduce file size
        const maxDimension = 1200; // Max width or height
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to base64 with compression
        let compressed = canvas.toDataURL('image/jpeg', quality);
        
        // If still too large, reduce quality further
        let currentQuality = quality;
        while (compressed.length > maxSizeKB * 1024 * 1.37 && currentQuality > 0.1) {
          currentQuality -= 0.1;
          compressed = canvas.toDataURL('image/jpeg', currentQuality);
        }
        
        resolve(compressed);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Upload image via backend API (avoids CORS issues)
 * Falls back to base64 if backend upload fails
 * @param {File} file - Image file to upload
 * @param {string} folder - Storage folder (e.g., 'products', 'categories')
 * @returns {Promise<string>} - Download URL of uploaded image or base64
 */
export const uploadImageToFirebase = async (file, folder = 'products') => {
  if (!file) throw new Error('No file provided');
  
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image (PNG, JPG, WEBP, etc.)');
  }

  try {
    // Try to upload via backend API (Firebase Storage)
    // Convert file to base64 first
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const response = await api.post('/upload/image', {
      image: base64,
      filename: file.name,
      folder: folder,
      contentType: file.type,
    });

    if (response.success && response.url) {
      return response.url;
    }

    throw new Error(response.message || 'Upload failed');
  } catch (error) {
    console.warn('Backend upload failed, using compressed base64 fallback:', error.message);
    
    // Fallback: Compress and use base64
    const maxSizeKB = 200;
    const fileSizeKB = file.size / 1024;
    
    if (fileSizeKB > maxSizeKB) {
      console.log(`Compressing image from ${Math.round(fileSizeKB)}KB to fit within ${maxSizeKB}KB...`);
      const compressed = await compressImage(file, maxSizeKB, 0.7);
      const compressedSizeKB = (compressed.length / 1024) / 1.37; // base64 is ~37% larger
      console.log(`Compressed to ~${Math.round(compressedSizeKB)}KB`);
      return compressed;
    }
    
    // For small images, convert to base64 directly
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
};

/**
 * Upload image with progress callback
 * @param {File} file - Image file to upload
 * @param {string} folder - Storage folder
 * @param {Function} onProgress - Progress callback (percentage)
 * @returns {Promise<string>} - Download URL
 */
export const uploadImageWithProgress = async (file, folder = 'products', onProgress) => {
  if (!file) throw new Error('No file provided');
  
  const { uploadBytesResumable, getDownloadURL: getURL } = await import('firebase/storage');
  
  const timestamp = Date.now();
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.]/g, '_');
  const filename = `${folder}/${timestamp}_${sanitizedName}`;
  
  const storageRef = ref(storage, filename);
  const uploadTask = uploadBytesResumable(storageRef, file, {
    contentType: file.type,
    cacheControl: 'public, max-age=31536000',
  });
  
  return new Promise((resolve, reject) => {
    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(Math.round(progress));
      },
      (error) => {
        console.error('Upload error:', error);
        reject(new Error(`Upload failed: ${error.message}`));
      },
      async () => {
        try {
          const downloadURL = await getURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        } catch (error) {
          reject(new Error(`Failed to get download URL: ${error.message}`));
        }
      }
    );
  });
};
