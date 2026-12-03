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

    const { image, filename, folder = 'products' } = req.body;

    // Check if Firebase Admin is initialized
    if (!admin) {
      return res.status(503).json({ 
        success: false, 
        message: 'Firebase Storage not configured' 
      });
    }

    // Convert base64 to buffer
    const base64Data = image.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    // Get storage bucket
    const bucket = admin.storage().bucket();
    
    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedFilename = filename.replace(/[^a-zA-Z0-9.]/g, '_');
    const path = `${folder}/${timestamp}_${sanitizedFilename}`;

    // Create file reference
    const file = bucket.file(path);

    // Upload file
    await file.save(buffer, {
      metadata: {
        contentType: req.body.contentType || 'image/jpeg',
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
