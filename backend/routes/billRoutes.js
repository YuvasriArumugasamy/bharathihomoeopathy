import express from 'express';
import {
  createBill,
  getBills,
  cancelBill,
  markBillPaid,
  deleteBill
} from '../controllers/billController.js';
import { protect } from '../middleware/authMiddleware.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/', getBills);
router.post('/', createBill);
router.patch('/:id/cancel', cancelBill);
router.patch('/:id/pay', markBillPaid);
router.delete('/:id', deleteBill);

export default router;
