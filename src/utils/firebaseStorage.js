import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '../services/firebase';
import { api } from './api';

const storage = getStorage(app);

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

  // Convert file to base64 first (we'll use this as fallback)
  const base64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  try {
    // Try to upload via backend API (Firebase Storage)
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
    console.warn('Backend upload failed, using base64 fallback:', error.message);
    
    // Fallback: Use base64 for small images (less than 200KB)
    if (file.size < 200 * 1024) {
      console.log('Using base64 image (file size < 200KB)');
      return base64;
    }
    
    // For large images, we can't use base64 (MongoDB 16MB limit)
    throw new Error(`Image too large (${Math.round(file.size / 1024)}KB). Backend upload failed: ${error.message}. Please use an image smaller than 200KB or fix the backend upload endpoint.`);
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
