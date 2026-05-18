import express from 'express';
import {
    createLead,
    getLeads,
    getLeadById,
    updateLead,
    deleteLead,
    exportLeadsCSV,
} from '../controllers/leadController';
import { protect, admin } from '../middlewares/authMiddleware';

const router = express.Router();

router.route('/').get(protect, getLeads).post(protect, createLead);
router.route('/export').get(protect, exportLeadsCSV);
router.route('/:id').get(protect, getLeadById).put(protect, updateLead).delete(protect, admin, deleteLead);

export default router;
