/**
 * Upload image to ImgBB (free image hosting)
 * Alternative to Firebase Storage to avoid CORS issues
 * Get API key from: https://api.imgbb.com/
 */

const IMGBB_API_KEY = '9c0f3e3e5c0e8c8f8f8f8f8f8f8f8f8f'; // Replace with your ImgBB API key

/**
 * Upload image file to ImgBB and return the URL
 * @param {File} file - Image file to upload
 * @returns {Promise<string>} - Public URL of uploaded image
 */
export const uploadImageToImgBB = async (file) => {
  if (!file) throw new Error('No file provided');
  
  if (!file.type.startsWith('image/')) {
    throw new Error('File must be an image');
  }

  const formData = new FormData();
  formData.append('image', file);
  formData.append('key', IMGBB_API_KEY);

  try {
    const response = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.success && data.data?.url) {
      return data.data.url; // Direct image URL
    }
    
    throw new Error('Invalid response from image hosting service');
  } catch (error) {
    console.error('Image upload failed:', error);
    throw new Error(`Failed to upload image: ${error.message}`);
  }
};

/**
 * Convert file to base64 (fallback for local development)
 * @param {File} file - Image file
 * @returns {Promise<string>} - Base64 data URL
 */
export const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Smart image upload - tries ImgBB first, falls back to base64
 * @param {File} file - Image file to upload
 * @returns {Promise<string>} - Image URL or base64
 */
export const uploadImage = async (file) => {
  try {
    // Try uploading to ImgBB
    return await uploadImageToImgBB(file);
  } catch (error) {
    console.warn('ImgBB upload failed, using base64 fallback:', error.message);
    // Fallback to base64 for small images
    if (file.size < 100 * 1024) { // Less than 100KB
      return await fileToBase64(file);
    }
    throw new Error('Image too large for base64 fallback. Please use a smaller image or fix ImgBB upload.');
  }
};
