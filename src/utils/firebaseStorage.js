import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { app } from '../services/firebase';
import { api } from './api';

const storage = getStorage(app);

/**
 * Upload image via backend API (avoids CORS issues)
 * @param {File} file - Image file to upload
 * @param {string} folder - Storage folder (e.g., 'products', 'categories')
 * @returns {Promise<string>} - Download URL of uploaded image
 */
export const uploadImageToFirebase = async (file, folder = 'products') => {
  if (!file) throw new Error('No file provided');
  
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image (PNG, JPG, WEBP, etc.)');
  }

  try {
    // Convert file to base64
    const base64 = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    // Upload via backend API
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
    console.error('Firebase storage upload failed:', error);
    throw new Error(`Failed to upload image: ${error.message}`);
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
