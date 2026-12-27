import express from 'express';
import { uploadImage } from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// Upload image endpoint - admin only
router.post('/image', protect, adminOnly, uploadImage);

export default router;
