import { admin } from '../config/firebase.js';

/**
 * Upload image to Firebase Storage via backend
 * This avoids CORS issues when uploading from frontend
 */
export const uploadImage = async (req, res, next) => {
  try {
    if (!req.body.image || !req.body.filename) {
      return res.status(400).json({ 
        success: false, 
        message: 'Image data and filename are required' 
      });
    }

    const { image, filename, folder = 'products', contentType = 'image/jpeg' } = req.body;

    const ALLOWED_FOLDERS = new Set(['products', 'blogs', 'categories', 'brands', 'prescriptions', 'general']);
    const safeFolder = String(folder || 'products').trim();
    if (!ALLOWED_FOLDERS.has(safeFolder)) {
      return res.status(400).json({ success: false, message: 'Invalid upload folder.' });
    }

    const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
    const safeContentType = String(contentType || 'image/jpeg').trim().toLowerCase();
    if (!ALLOWED_MIME_TYPES.has(safeContentType)) {
      return res.status(400).json({ success: false, message: 'Unsupported image content type. Allowed: JPEG, PNG, WebP, GIF.' });
    }

    // Check if Firebase Admin is initialized
    if (!admin) {
      return res.status(503).json({ 
        success: false, 
        message: 'Firebase Storage not configured' 
      });
    }

    // Convert base64 to buffer
    const base64Data = String(image).replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    if (!buffer.length || buffer.length > 5 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'Image must be non-empty and under 5 MB.' });
    }

    // Get storage bucket
    const bucket = admin.storage().bucket();
    
    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
    const path = `${safeFolder}/${timestamp}_${sanitizedFilename}`;

    // Create file reference
    const file = bucket.file(path);

    // Upload file
    await file.save(buffer, {
      metadata: {
        contentType: safeContentType,
        cacheControl: 'public, max-age=31536000',
      },
      public: true, // Make file publicly accessible
    });

    // Get public URL
    const publicUrl = `https://storage.googleapis.com/${bucket.name}/${path}`;

    res.status(200).json({
      success: true,
      message: 'Image uploaded successfully',
      url: publicUrl,
      path: path,
    });
  } catch (error) {
    console.error('Image upload error:', error);
    next(error);
  }
};
