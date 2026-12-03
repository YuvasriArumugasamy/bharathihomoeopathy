import express from 'express';
import { uploadImage } from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Upload image endpoint - requires authentication
router.post('/image', protect, uploadImage);

export default router;
